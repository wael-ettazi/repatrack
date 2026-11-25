<?php

namespace App\Models;

use App\Exceptions\RegleMetierException;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Ticket extends Model
{
    use HasFactory;

    public const STATUTS = ['RECU', 'DIAGNOSTIC', 'ATTENTE_PIECES', 'REPARATION', 'PRET', 'LIVRE', 'ANNULE'];

    public const PRIORITES = ['BASSE', 'NORMALE', 'HAUTE', 'URGENTE'];

    public const LIBELLES_STATUT = [
        'RECU' => 'Reçu',
        'DIAGNOSTIC' => 'Diagnostic',
        'ATTENTE_PIECES' => 'Attente pièces',
        'REPARATION' => 'Réparation',
        'PRET' => 'Prêt',
        'LIVRE' => 'Livré',
        'ANNULE' => 'Annulé',
    ];

    // Diagramme d'états-transitions : on avance d'une étape, ATTENTE_PIECES est facultative,
    // et on peut annuler tant que le ticket n'est pas livré (RG6).
    public const TRANSITIONS = [
        'RECU' => ['DIAGNOSTIC', 'ANNULE'],
        'DIAGNOSTIC' => ['ATTENTE_PIECES', 'REPARATION', 'ANNULE'],
        'ATTENTE_PIECES' => ['REPARATION', 'ANNULE'],
        'REPARATION' => ['PRET', 'ANNULE'],
        'PRET' => ['LIVRE', 'ANNULE'],
        'LIVRE' => [],
        'ANNULE' => [],
    ];

    protected $table = 'tickets';

    protected $fillable = [
        'appareil_id', 'technicien_id', 'probleme', 'statut', 'priorite',
        'date_creation', 'date_livraison', 'cout_estime', 'main_doeuvre', 'cout_final',
    ];

    protected function casts(): array
    {
        return [
            'date_creation' => 'datetime',
            'date_livraison' => 'datetime',
            'cout_estime' => 'decimal:2',
            'main_doeuvre' => 'decimal:2',
            'cout_final' => 'decimal:2',
        ];
    }

    // ---------- Relations ----------

    public function appareil(): BelongsTo
    {
        return $this->belongsTo(Appareil::class);
    }

    // 0..1 technicien
    public function technicien(): BelongsTo
    {
        return $this->belongsTo(Technicien::class);
    }

    // Lignes de pièces utilisées (table ticket_pieces)
    public function lignes(): HasMany
    {
        return $this->hasMany(TicketPiece::class);
    }

    // Relation n,n avec les pièces, avec la quantité et le prix figé dans la table pivot
    public function pieces(): BelongsToMany
    {
        return $this->belongsToMany(Piece::class, 'ticket_pieces')
            ->withPivot('quantite', 'prix_unitaire')
            ->withTimestamps();
    }

    public function historique(): HasMany
    {
        return $this->hasMany(HistoriqueStatut::class)->orderBy('id');
    }

    // ---------- Règles du workflow ----------

    // Un ticket livré ou annulé est terminé : on ne peut plus le modifier
    public function estTermine(): bool
    {
        return in_array($this->statut, ['LIVRE', 'ANNULE']);
    }

    public function transitionsPossibles(): array
    {
        return self::TRANSITIONS[$this->statut] ?? [];
    }

    // Enregistre une ligne d'historique (<<include>> du cas "Changer le statut")
    public function historiser(?string $ancien, string $nouveau): void
    {
        $this->historique()->create([
            'ancien_statut' => $ancien,
            'nouveau_statut' => $nouveau,
            'date_changement' => now(),
        ]);
    }

    // changerStatut() du diagramme de classes.
    // La modification du ticket et l'historique sont faits dans UNE transaction :
    // soit les deux sont enregistrés, soit aucun.
    public function changerStatut(string $nouveau): void
    {
        if (! in_array($nouveau, $this->transitionsPossibles())) {
            throw new RegleMetierException(sprintf(
                'Transition interdite : un ticket « %s » ne peut pas passer à « %s ».',
                self::LIBELLES_STATUT[$this->statut],
                self::LIBELLES_STATUT[$nouveau] ?? $nouveau,
            ));
        }

        // RG7 : pas de livraison sans coût final
        if ($nouveau === 'LIVRE' && $this->cout_final === null) {
            throw new RegleMetierException(
                "Impossible de livrer : renseignez d'abord le coût final du ticket (fiche du ticket)."
            );
        }

        DB::transaction(function () use ($nouveau) {
            $ancien = $this->statut;
            $this->statut = $nouveau;
            if ($nouveau === 'LIVRE') {
                $this->date_livraison = now();
            }
            $this->save();
            $this->historiser($ancien, $nouveau);
        });
    }

    // ---------- Pièces et stock ----------

    // Ajoute une pièce au ticket et diminue le stock (<<include>> "Mettre à jour le stock").
    // lockForUpdate() bloque la ligne de la pièce pendant la transaction :
    // deux techniciens ne peuvent pas prendre la dernière pièce en même temps.
    public function ajouterPiece(int $pieceId, int $quantite): Piece
    {
        if ($this->estTermine()) {
            throw new RegleMetierException("Ce ticket est terminé : impossible d'ajouter une pièce."); // RG9
        }

        return DB::transaction(function () use ($pieceId, $quantite) {
            $piece = Piece::lockForUpdate()->findOrFail($pieceId);

            // RG8 : stock suffisant
            if ($piece->stock < $quantite) {
                throw new RegleMetierException(sprintf(
                    'Stock insuffisant pour « %s » : %d disponible(s), %d demandé(s).',
                    $piece->nom, $piece->stock, $quantite,
                ));
            }

            // Si la pièce est déjà sur le ticket, on augmente la quantité de la ligne existante
            $ligne = $this->lignes()->where('piece_id', $piece->id)->first();
            if ($ligne) {
                $ligne->increment('quantite', $quantite);
            } else {
                $this->lignes()->create([
                    'piece_id' => $piece->id,
                    'quantite' => $quantite,
                    'prix_unitaire' => $piece->prix_unitaire, // prix figé au moment de l'ajout
                ]);
            }

            $piece->decrement('stock', $quantite);

            return $piece->fresh();
        });
    }

    // Retire une ligne du ticket et remet la quantité en stock (RG10)
    public function retirerLigne(TicketPiece $ligne): void
    {
        if ($this->estTermine()) {
            throw new RegleMetierException('Ce ticket est terminé : impossible de retirer une pièce.'); // RG9
        }

        DB::transaction(function () use ($ligne) {
            Piece::whereKey($ligne->piece_id)->increment('stock', $ligne->quantite);
            $ligne->delete();
        });
    }

    // Supprime le ticket : les pièces reviennent en stock (RG10),
    // puis la base supprime l'historique et les lignes en cascade (RG11).
    public function supprimer(): void
    {
        DB::transaction(function () {
            foreach ($this->lignes as $ligne) {
                Piece::whereKey($ligne->piece_id)->increment('stock', $ligne->quantite);
            }
            $this->delete();
        });
    }

    // ---------- Coût ----------

    // calculerCout() du diagramme de classes (RG13) :
    // coût total = somme(quantité x prix unitaire) + main-d'oeuvre
    public function calculerCout(): float
    {
        $totalPieces = $this->lignes->sum(fn (TicketPiece $l) => $l->sousTotal());

        return $totalPieces + (float) $this->main_doeuvre;
    }
}

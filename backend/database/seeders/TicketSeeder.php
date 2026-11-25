<?php

namespace Database\Seeders;

use App\Models\HistoriqueStatut;
use App\Models\Piece;
use App\Models\Ticket;
use Illuminate\Database\Seeder;

// Tickets de démonstration avec leur historique et leurs pièces.
// Les dates sont calculées à partir d'aujourd'hui, pour que le tableau de bord
// (chiffre d'affaires du mois, durée moyenne) affiche toujours des valeurs.
class TicketSeeder extends Seeder
{
    private const ORDRE = ['RECU', 'DIAGNOSTIC', 'ATTENTE_PIECES', 'REPARATION', 'PRET', 'LIVRE'];

    public function run(): void
    {
        // [appareil, technicien|null, problème, statut, priorité, jours avant aujourd'hui,
        //  coût estimé, main-d'oeuvre, coût final|null, [[pièce, quantité]]]
        $tickets = [
            [1, 1, 'Écran cassé après une chute', 'LIVRE', 'NORMALE', 9, 1000, 100, 1000, [[1, 1]]],
            [2, 1, 'Batterie qui se vide très vite', 'LIVRE', 'BASSE', 7, 350, 50, 350, [[7, 1]]],
            [3, 3, 'Ne charge plus', 'LIVRE', 'NORMALE', 5, 130, 70, 130, [[10, 1]]],
            [4, 1, 'Écran noir, téléphone allumé', 'PRET', 'HAUTE', 9, 650, 100, 650, [[2, 1]]],
            [5, 3, 'Batterie gonflée', 'PRET', 'URGENTE', 7, 280, 100, 280, [[8, 1]]],
            [6, 2, "Téléphone tombé dans l'eau", 'REPARATION', 'HAUTE', 6, 400, 400, null, []],
            [9, 1, 'Vitre arrière et écran fissurés', 'REPARATION', 'NORMALE', 5, 1250, 150, null, [[3, 1]]],
            [8, 2, 'Caméra arrière floue', 'ATTENTE_PIECES', 'NORMALE', 5, 420, 100, null, []],
            [10, 1, 'Écran tactile qui ne répond plus', 'ATTENTE_PIECES', 'HAUTE', 4, 480, 100, null, []],
            [7, 2, 'Bouton power bloqué', 'DIAGNOSTIC', 'BASSE', 3, 150, 150, null, []],
            [3, 3, 'Redémarrages intempestifs', 'DIAGNOSTIC', 'NORMALE', 2, 200, 200, null, []],
            [1, null, 'Haut-parleur sans son', 'RECU', 'NORMALE', 1, 120, 120, null, []],
            [4, null, 'Face ID ne fonctionne plus', 'RECU', 'HAUTE', 1, 300, 300, null, []],
            [2, null, 'Écran avec lignes vertes', 'RECU', 'URGENTE', 0, 700, 100, null, []],
            [5, 1, 'Réparation refusée par le client (trop cher)', 'ANNULE', 'BASSE', 14, 600, 0, null, []],
        ];

        $maintenant = now()->startOfMinute();

        foreach ($tickets as $i => [$appareil, $technicien, $probleme, $statut, $priorite, $jours, $estime, $mo, $final, $pieces]) {
            $numero = $i + 1;
            $creation = $maintenant->copy()->subDays($jours);
            // Ticket livré : livraison aujourd'hui, quelques heures avant (donc dans le mois courant)
            $livraison = $statut === 'LIVRE' ? $maintenant->copy()->subHours($numero) : null;

            $ticket = Ticket::create([
                'appareil_id' => $appareil,
                'technicien_id' => $technicien,
                'probleme' => $probleme,
                'statut' => $statut,
                'priorite' => $priorite,
                'date_creation' => $creation,
                'date_livraison' => $livraison,
                'cout_estime' => $estime,
                'main_doeuvre' => $mo,
                'cout_final' => $final,
            ]);

            // Historique : chemin de statuts parcouru (un ticket annulé s'arrête au diagnostic)
            $chemin = $statut === 'ANNULE'
                ? ['RECU', 'DIAGNOSTIC', 'ANNULE']
                : array_slice(self::ORDRE, 0, array_search($statut, self::ORDRE) + 1);

            $ancien = null;
            foreach ($chemin as $k => $nouveau) {
                $ecartJours = $k * min(2, $jours / count($chemin));
                HistoriqueStatut::create([
                    'ticket_id' => $ticket->id,
                    'ancien_statut' => $ancien,
                    'nouveau_statut' => $nouveau,
                    'date_changement' => $nouveau === 'LIVRE'
                        ? $livraison
                        : $creation->copy()->addMinutes((int) round($ecartJours * 24 * 60)),
                ]);
                $ancien = $nouveau;
            }

            // Pièces utilisées, au prix actuel de la pièce (le stock de départ tient déjà compte de ces pièces)
            foreach ($pieces as [$pieceId, $quantite]) {
                $ticket->lignes()->create([
                    'piece_id' => $pieceId,
                    'quantite' => $quantite,
                    'prix_unitaire' => Piece::find($pieceId)->prix_unitaire,
                ]);
            }
        }
    }
}

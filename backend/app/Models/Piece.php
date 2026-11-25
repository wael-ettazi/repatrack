<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Piece extends Model
{
    use HasFactory;

    protected $table = 'pieces';

    protected $fillable = ['nom', 'reference', 'stock', 'prix_unitaire', 'seuil_alerte'];

    protected function casts(): array
    {
        return [
            'stock' => 'integer',
            'prix_unitaire' => 'decimal:2',
            'seuil_alerte' => 'integer',
        ];
    }

    // Lignes "ticket_pieces" où cette pièce est utilisée
    public function lignes(): HasMany
    {
        return $this->hasMany(TicketPiece::class);
    }

    // Relation n,n avec les tickets, à travers la table ticket_pieces
    public function tickets(): BelongsToMany
    {
        return $this->belongsToMany(Ticket::class, 'ticket_pieces')
            ->withPivot('quantite', 'prix_unitaire')
            ->withTimestamps();
    }

    // Alerte de stock bas (<<extend>> du cas "Mettre à jour le stock")
    public function estStockBas(): bool
    {
        return $this->stock <= $this->seuil_alerte;
    }
}

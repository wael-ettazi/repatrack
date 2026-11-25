<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// Ligne de pièce utilisée sur un ticket (table d'association ticket_pieces)
class TicketPiece extends Model
{
    protected $table = 'ticket_pieces';

    protected $fillable = ['ticket_id', 'piece_id', 'quantite', 'prix_unitaire'];

    protected function casts(): array
    {
        return [
            'quantite' => 'integer',
            'prix_unitaire' => 'decimal:2',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function piece(): BelongsTo
    {
        return $this->belongsTo(Piece::class);
    }

    // Sous-total de la ligne = quantité x prix unitaire figé
    public function sousTotal(): float
    {
        return $this->quantite * (float) $this->prix_unitaire;
    }
}

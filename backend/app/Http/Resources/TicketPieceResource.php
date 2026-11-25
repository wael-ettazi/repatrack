<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

// Ligne de pièce d'un ticket
class TicketPieceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ticketId' => $this->ticket_id,
            'pieceId' => $this->piece_id,
            'quantite' => $this->quantite,
            'prixUnitaire' => (float) $this->prix_unitaire, // prix figé au moment de l'ajout
            'piece' => new PieceResource($this->whenLoaded('piece')),
        ];
    }
}

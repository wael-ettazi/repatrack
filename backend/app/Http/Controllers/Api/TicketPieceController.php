<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PieceResource;
use App\Models\Ticket;
use App\Models\TicketPiece;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

// Pièces utilisées sur un ticket (technicien assigné ou administrateur)
class TicketPieceController extends Controller
{
    // POST /api/tickets/{ticket}/pieces
    // Retourne la pièce avec son nouveau stock : React affiche l'alerte de stock bas si besoin.
    public function store(Request $request, Ticket $ticket): PieceResource
    {
        Gate::authorize('intervenir', $ticket);

        $request->validate([
            'pieceId' => 'required|integer|exists:pieces,id',
            'quantite' => 'required|integer|min:1',
        ], [], ['pieceId' => 'pièce', 'quantite' => 'quantité']);

        $piece = $ticket->ajouterPiece((int) $request->pieceId, (int) $request->quantite);

        return new PieceResource($piece);
    }

    // DELETE /api/ticket-pieces/{ticketPiece}
    public function destroy(TicketPiece $ticketPiece): Response
    {
        $ticket = $ticketPiece->ticket;
        Gate::authorize('intervenir', $ticket);

        $ticket->retirerLigne($ticketPiece);

        return response()->noContent();
    }
}

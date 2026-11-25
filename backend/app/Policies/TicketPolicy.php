<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\Utilisateur;
use Illuminate\Auth\Access\Response;

// Policy des tickets (RG12) : un technicien n'accède qu'aux tickets qui lui sont assignés.
// L'administrateur a tous les droits grâce à Gate::before (voir AppServiceProvider).
class TicketPolicy
{
    // Voir le ticket (détail, fiche imprimable)
    public function view(Utilisateur $utilisateur, Ticket $ticket): Response
    {
        return $this->estAssigne($utilisateur, $ticket);
    }

    // Travailler sur le ticket : changer le statut, ajouter / retirer une pièce, coût final
    public function intervenir(Utilisateur $utilisateur, Ticket $ticket): Response
    {
        return $this->estAssigne($utilisateur, $ticket);
    }

    private function estAssigne(Utilisateur $utilisateur, Ticket $ticket): Response
    {
        return $ticket->technicien_id !== null && $ticket->technicien_id === $utilisateur->technicien_id
            ? Response::allow()
            : Response::deny('Ce ticket ne vous est pas assigné.');
    }
}

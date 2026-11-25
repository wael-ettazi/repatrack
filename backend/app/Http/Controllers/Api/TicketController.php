<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\RegleMetierException;
use App\Http\Controllers\Controller;
use App\Http\Requests\TicketRequest;
use App\Http\Resources\TicketResource;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class TicketController extends Controller
{
    // Relations chargées avec chaque ticket (évite le problème des requêtes N+1)
    private const RELATIONS = ['appareil.client', 'technicien'];

    // GET /api/tickets
    // RG12 : le technicien ne reçoit que les tickets qui lui sont assignés.
    // Le filtrage, le tri et la pagination restent faits dans React (petit jeu de données).
    public function index(Request $request): AnonymousResourceCollection
    {
        $utilisateur = $request->user();

        $tickets = Ticket::with(self::RELATIONS)
            ->when(! $utilisateur->estAdmin(), function ($requete) use ($utilisateur) {
                $requete->where('technicien_id', $utilisateur->technicien_id);
            })
            ->orderByDesc('id')
            ->get();

        return TicketResource::collection($tickets);
    }

    // GET /api/tickets/{ticket} : ticket complet avec pièces et historique
    public function show(Ticket $ticket): TicketResource
    {
        Gate::authorize('view', $ticket); // TicketPolicy@view

        return new TicketResource($this->complet($ticket));
    }

    // POST /api/tickets (administrateur)
    public function store(TicketRequest $request): TicketResource
    {
        // Le ticket et sa première ligne d'historique sont créés ensemble
        $ticket = DB::transaction(function () use ($request) {
            $ticket = Ticket::create($request->donnees() + [
                'statut' => 'RECU',             // RG5
                'date_creation' => now(),
            ]);
            $ticket->historiser(null, 'RECU');

            return $ticket;
        });

        return new TicketResource($ticket->load(self::RELATIONS));
    }

    // PUT /api/tickets/{ticket} (administrateur)
    public function update(TicketRequest $request, Ticket $ticket): TicketResource
    {
        $this->verifierNonTermine($ticket);
        $ticket->update($request->donnees());

        return new TicketResource($ticket->load(self::RELATIONS));
    }

    // DELETE /api/tickets/{ticket} (administrateur)
    public function destroy(Ticket $ticket): Response
    {
        $ticket->supprimer(); // RG10 et RG11

        return response()->noContent();
    }

    // PATCH /api/tickets/{ticket}/assigner (administrateur)
    public function assigner(Request $request, Ticket $ticket): TicketResource
    {
        $request->validate(['technicienId' => 'nullable|integer|exists:techniciens,id']);
        $this->verifierNonTermine($ticket);

        $ticket->update(['technicien_id' => $request->technicienId ?: null]);

        return new TicketResource($ticket->load(self::RELATIONS));
    }

    // PATCH /api/tickets/{ticket}/statut (technicien assigné ou administrateur)
    public function changerStatut(Request $request, Ticket $ticket): TicketResource
    {
        Gate::authorize('intervenir', $ticket);
        $request->validate(['statut' => ['required', Rule::in(Ticket::STATUTS)]]);

        $ticket->changerStatut($request->statut); // RG6, RG7 + historique

        return new TicketResource($ticket->load(self::RELATIONS));
    }

    // PATCH /api/tickets/{ticket}/cout-final (technicien assigné ou administrateur)
    public function definirCoutFinal(Request $request, Ticket $ticket): TicketResource
    {
        Gate::authorize('intervenir', $ticket);
        $request->validate(['coutFinal' => 'required|numeric|min:0'], [], ['coutFinal' => 'coût final']);
        $this->verifierNonTermine($ticket);

        $ticket->update(['cout_final' => $request->coutFinal]);

        return new TicketResource($ticket->load(self::RELATIONS));
    }

    private function complet(Ticket $ticket): Ticket
    {
        return $ticket->load([...self::RELATIONS, 'lignes.piece', 'historique']);
    }

    private function verifierNonTermine(Ticket $ticket): void
    {
        if ($ticket->estTermine()) {
            throw new RegleMetierException('Ce ticket est terminé (livré ou annulé) : il ne peut plus être modifié.');
        }
    }
}

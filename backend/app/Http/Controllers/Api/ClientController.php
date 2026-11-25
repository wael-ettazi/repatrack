<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\RegleMetierException;
use App\Http\Controllers\Controller;
use App\Http\Requests\ClientRequest;
use App\Http\Resources\ClientResource;
use App\Models\Client;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

// Contrôleur de ressource API (php artisan make:controller Api/ClientController --api)
class ClientController extends Controller
{
    // GET /api/clients
    public function index(): AnonymousResourceCollection
    {
        $clients = Client::withCount('appareils')->orderBy('nom')->get();

        return ClientResource::collection($clients);
    }

    // POST /api/clients
    public function store(ClientRequest $request): ClientResource
    {
        $client = Client::create($request->donnees());

        return new ClientResource($client);
    }

    // GET /api/clients/{client}
    public function show(Client $client): ClientResource
    {
        return new ClientResource($client->loadCount('appareils'));
    }

    // PUT /api/clients/{client}
    public function update(ClientRequest $request, Client $client): ClientResource
    {
        $client->update($request->donnees());

        return new ClientResource($client);
    }

    // DELETE /api/clients/{client}
    public function destroy(Client $client): Response
    {
        // RG1 : un client qui possède des appareils ne peut pas être supprimé
        $nb = $client->appareils()->count();
        if ($nb > 0) {
            throw new RegleMetierException(
                "Suppression impossible : ce client possède {$nb} appareil(s). Supprimez d'abord ses appareils."
            );
        }

        $client->delete();

        return response()->noContent();
    }
}

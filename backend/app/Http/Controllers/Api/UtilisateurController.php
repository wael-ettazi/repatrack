<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\RegleMetierException;
use App\Http\Controllers\Controller;
use App\Http\Requests\UtilisateurRequest;
use App\Http\Resources\UtilisateurResource;
use App\Models\Utilisateur;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class UtilisateurController extends Controller
{
    // GET /api/utilisateurs : chaque compte avec son technicien lié (null pour l'administrateur)
    public function index(): AnonymousResourceCollection
    {
        return UtilisateurResource::collection(Utilisateur::with('technicien')->orderBy('nom')->get());
    }

    public function store(UtilisateurRequest $request): UtilisateurResource
    {
        $utilisateur = Utilisateur::create($request->donnees());

        return new UtilisateurResource($utilisateur->load('technicien'));
    }

    public function show(Utilisateur $utilisateur): UtilisateurResource
    {
        return new UtilisateurResource($utilisateur->load('technicien'));
    }

    public function update(UtilisateurRequest $request, Utilisateur $utilisateur): UtilisateurResource
    {
        $utilisateur->update($request->donnees());

        return new UtilisateurResource($utilisateur->load('technicien'));
    }

    public function destroy(Request $request, Utilisateur $utilisateur): Response
    {
        // Sécurité : l'administrateur ne peut pas supprimer son propre compte
        if ($utilisateur->id === $request->user()->id) {
            throw new RegleMetierException('Vous ne pouvez pas supprimer votre propre compte.');
        }

        $utilisateur->tokens()->delete(); // ses jetons de connexion ne sont plus valables
        $utilisateur->delete();

        return response()->noContent();
    }
}

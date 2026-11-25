<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UtilisateurResource;
use App\Models\Utilisateur;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

// Authentification de l'application React (SPA) avec Laravel Sanctum :
// à la connexion, l'API crée un jeton que React envoie ensuite dans l'en-tête
// "Authorization: Bearer <jeton>" de chaque requête.
class AuthController extends Controller
{
    // POST /api/login
    public function login(LoginRequest $request): JsonResponse
    {
        $utilisateur = Utilisateur::where('email', trim($request->email))->first();

        // Hash::check compare le mot de passe saisi avec le hachage enregistré en base
        if (! $utilisateur || ! Hash::check($request->motDePasse, $utilisateur->mot_de_passe)) {
            return response()->json(['message' => 'Email ou mot de passe incorrect.'], 401);
        }

        $jeton = $utilisateur->createToken('repatrack')->plainTextToken;

        return response()->json([
            'token' => $jeton,
            'utilisateur' => new UtilisateurResource($utilisateur),
        ]);
    }

    // GET /api/moi : l'utilisateur connecté
    public function moi(Request $request): UtilisateurResource
    {
        return new UtilisateurResource($request->user());
    }

    // POST /api/logout : le jeton utilisé est supprimé, il ne fonctionnera plus
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnexion réussie.']);
    }
}

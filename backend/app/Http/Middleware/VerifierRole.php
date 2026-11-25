<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// Middleware "role" : laisse passer la requête seulement si l'utilisateur connecté
// possède un des rôles demandés. Exemple dans routes/api.php : ->middleware('role:ADMIN')
class VerifierRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $utilisateur = $request->user();

        if (! $utilisateur || ! in_array($utilisateur->role, $roles)) {
            return response()->json(['message' => "Accès refusé : action réservée à l'administrateur."], 403);
        }

        return $next($request);
    }
}

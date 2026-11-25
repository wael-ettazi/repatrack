<?php

use App\Http\Middleware\VerifierRole;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Depuis Laravel 11 il n'y a plus de Kernel.php : les alias de middleware se déclarent ici
        $middleware->alias([
            'role' => VerifierRole::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Toutes les erreurs de l'API sont renvoyées en JSON, avec un message en français

        // 401 : jeton absent, invalide ou expiré
        $exceptions->render(function (AuthenticationException $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json(['message' => 'Non connecté ou session expirée : veuillez vous connecter.'], 401);
            }
        });

        // 403 : refus d'une policy (ex. ticket d'un collègue)
        $exceptions->render(function (AccessDeniedHttpException $e, Request $request) {
            if ($request->is('api/*')) {
                $precedente = $e->getPrevious();
                $message = $precedente instanceof AuthorizationException ? $precedente->getMessage() : 'Accès refusé.';

                return response()->json(['message' => $message], 403);
            }
        });

        // 404 : élément introuvable (liaison de modèle de route)
        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json(['message' => 'Élément introuvable.'], 404);
            }
        });

        // Filet de sécurité : la base refuse une suppression à cause d'une clé étrangère (RESTRICT)
        $exceptions->render(function (QueryException $e, Request $request) {
            if ($request->is('api/*') && ($e->errorInfo[0] ?? null) === '23000') {
                return response()->json([
                    'message' => 'Opération impossible : cet élément est utilisé par d\'autres données.',
                ], 422);
            }
        });
    })->create();

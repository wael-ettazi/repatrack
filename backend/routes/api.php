<?php

use App\Http\Controllers\Api\AppareilController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\PieceController;
use App\Http\Controllers\Api\StatistiqueController;
use App\Http\Controllers\Api\TechnicienController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\TicketPieceController;
use App\Http\Controllers\Api\UtilisateurController;
use Illuminate\Support\Facades\Route;

// Toutes ces routes ont le préfixe /api (ex. POST http://localhost:8000/api/login)
// Liste complète : php artisan route:list --path=api

// ---------- Route publique ----------
// 5 tentatives par minute au maximum (protection contre la recherche du mot de passe)
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// ---------- Routes protégées : il faut un jeton Sanctum valide ----------
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/moi', [AuthController::class, 'moi']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Accessibles aux deux rôles. Pour un technicien, la TicketPolicy limite l'accès
    // aux tickets qui lui sont assignés (RG12).
    Route::get('/tickets', [TicketController::class, 'index']);
    Route::get('/tickets/{ticket}', [TicketController::class, 'show']);
    Route::patch('/tickets/{ticket}/statut', [TicketController::class, 'changerStatut']);
    Route::patch('/tickets/{ticket}/cout-final', [TicketController::class, 'definirCoutFinal']);
    Route::post('/tickets/{ticket}/pieces', [TicketPieceController::class, 'store']);
    Route::delete('/ticket-pieces/{ticketPiece}', [TicketPieceController::class, 'destroy']);
    Route::get('/pieces', [PieceController::class, 'index']);
    Route::get('/techniciens', [TechnicienController::class, 'index']);

    // Réservées à l'administrateur (middleware "role", voir app/Http/Middleware/VerifierRole.php)
    Route::middleware('role:ADMIN')->group(function () {
        Route::apiResource('clients', ClientController::class);
        Route::apiResource('appareils', AppareilController::class);
        Route::apiResource('pieces', PieceController::class)->except('index');
        Route::apiResource('techniciens', TechnicienController::class)->except('index');
        Route::apiResource('utilisateurs', UtilisateurController::class);

        Route::post('/tickets', [TicketController::class, 'store']);
        Route::put('/tickets/{ticket}', [TicketController::class, 'update']);
        Route::delete('/tickets/{ticket}', [TicketController::class, 'destroy']);
        Route::patch('/tickets/{ticket}/assigner', [TicketController::class, 'assigner']);

        Route::get('/statistiques', StatistiqueController::class);
    });
});

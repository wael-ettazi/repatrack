<?php

use Illuminate\Support\Facades\Route;

// Le backend ne sert que l'API : l'interface est l'application React (dossier racine du projet)
Route::get('/', function () {
    return response()->json([
        'application' => 'RépaTrack API',
        'documentation' => 'Voir backend/README.md et php artisan route:list --path=api',
    ]);
});

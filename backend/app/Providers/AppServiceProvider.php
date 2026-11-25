<?php

namespace App\Providers;

use App\Models\Utilisateur;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // L'administrateur a tous les droits : Gate::before est vérifié avant chaque policy.
        // Retourner null laisse la policy décider (cas du technicien).
        Gate::before(function (Utilisateur $utilisateur) {
            return $utilisateur->estAdmin() ? true : null;
        });

        // Les ressources JSON sont renvoyées telles quelles, sans l'enveloppe { "data": ... },
        // pour garder le même format que l'ancienne API json-server.
        JsonResource::withoutWrapping();
    }
}

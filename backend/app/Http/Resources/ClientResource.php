<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

// Une "ressource" transforme un modèle en JSON : colonnes snake_case -> clés camelCase
// attendues par l'application React.
class ClientResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'telephone' => $this->telephone,
            'email' => $this->email ?? '',
            'notes' => $this->notes ?? '',
            // Présent seulement si la requête a utilisé withCount('appareils')
            'nbAppareils' => $this->whenCounted('appareils'),
        ];
    }
}

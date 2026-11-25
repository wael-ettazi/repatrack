<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

// Le mot de passe n'apparaît jamais dans cette ressource
class UtilisateurResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'email' => $this->email,
            'role' => $this->role,
            'technicienId' => $this->technicien_id,
            'technicien' => $this->whenLoaded('technicien', fn () => $this->technicien ? new TechnicienResource($this->technicien) : null),
        ];
    }
}

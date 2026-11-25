<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AppareilResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'clientId' => $this->client_id,
            'type' => $this->type,
            'marque' => $this->marque,
            'modele' => $this->modele,
            'numeroSerie' => $this->numero_serie ?? '',
            // Le client n'est ajouté que s'il a été chargé avec with('client')
            'client' => new ClientResource($this->whenLoaded('client')),
        ];
    }
}

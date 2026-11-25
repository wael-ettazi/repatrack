<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PieceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nom' => $this->nom,
            'reference' => $this->reference,
            'stock' => $this->stock,
            'prixUnitaire' => (float) $this->prix_unitaire,
            'seuilAlerte' => $this->seuil_alerte,
        ];
    }
}

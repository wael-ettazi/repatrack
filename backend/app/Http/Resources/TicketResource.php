<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'appareilId' => $this->appareil_id,
            'technicienId' => $this->technicien_id,
            'probleme' => $this->probleme,
            'statut' => $this->statut,
            'priorite' => $this->priorite,
            'dateCreation' => $this->date_creation?->format('Y-m-d\TH:i:s'),
            'dateLivraison' => $this->date_livraison?->format('Y-m-d\TH:i:s'),
            'coutEstime' => (float) $this->cout_estime,
            'mainDoeuvre' => (float) $this->main_doeuvre,
            'coutFinal' => $this->cout_final === null ? null : (float) $this->cout_final,

            // Relations, ajoutées seulement si elles ont été chargées (with)
            'appareil' => new AppareilResource($this->whenLoaded('appareil')),
            // Le client est atteint par l'appareil (il n'y a pas de client_id sur le ticket)
            'client' => $this->whenLoaded('appareil', fn () => new ClientResource($this->appareil->client)),
            'technicien' => $this->whenLoaded('technicien', fn () => $this->technicien ? new TechnicienResource($this->technicien) : null),
            'lignes' => TicketPieceResource::collection($this->whenLoaded('lignes')),
            'historique' => HistoriqueStatutResource::collection($this->whenLoaded('historique')),
            'coutTotal' => $this->whenLoaded('lignes', fn () => $this->calculerCout()),
        ];
    }
}

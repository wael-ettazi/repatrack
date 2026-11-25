<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

// Une ligne d'historique = un changement de statut d'un ticket
class HistoriqueStatut extends Model
{
    protected $table = 'historique_statuts';

    // La table n'a pas de colonnes created_at / updated_at : la date est "date_changement"
    public $timestamps = false;

    protected $fillable = ['ticket_id', 'ancien_statut', 'nouveau_statut', 'date_changement'];

    protected function casts(): array
    {
        return [
            'date_changement' => 'datetime',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }
}

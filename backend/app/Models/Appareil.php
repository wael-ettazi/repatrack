<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Appareil extends Model
{
    use HasFactory;

    protected $table = 'appareils';

    protected $fillable = ['client_id', 'type', 'marque', 'modele', 'numero_serie'];

    // Un appareil appartient à exactement 1 client
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    // Un appareil peut avoir 0..n tickets (plusieurs réparations dans le temps)
    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class);
    }
}

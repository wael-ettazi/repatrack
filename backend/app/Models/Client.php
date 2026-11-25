<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Client extends Model
{
    use HasFactory;

    protected $table = 'clients';

    protected $fillable = ['nom', 'telephone', 'email', 'notes'];

    // Un client possède 0..n appareils
    public function appareils(): HasMany
    {
        return $this->hasMany(Appareil::class);
    }

    // Les tickets du client, en passant par ses appareils
    public function tickets(): HasManyThrough
    {
        return $this->hasManyThrough(Ticket::class, Appareil::class);
    }
}

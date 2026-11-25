<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Technicien extends Model
{
    use HasFactory;

    protected $table = 'techniciens';

    protected $fillable = ['nom', 'specialite'];

    // Un technicien est assigné à 0..n tickets
    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class);
    }

    // Un technicien possède 0..1 compte de connexion
    public function utilisateur(): HasOne
    {
        return $this->hasOne(Utilisateur::class);
    }
}

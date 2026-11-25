<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

// Compte de connexion. Hérite de Authenticatable pour fonctionner avec Auth,
// et utilise HasApiTokens (Sanctum) pour recevoir un jeton à la connexion.
class Utilisateur extends Authenticatable
{
    use HasApiTokens, HasFactory;

    public const ADMIN = 'ADMIN';
    public const TECHNICIEN = 'TECHNICIEN';

    protected $table = 'utilisateurs';

    protected $fillable = ['nom', 'email', 'mot_de_passe', 'role', 'technicien_id'];

    // Le mot de passe n'est jamais renvoyé dans les réponses JSON
    protected $hidden = ['mot_de_passe'];

    protected function casts(): array
    {
        return [
            // "hashed" : le mot de passe est haché automatiquement (bcrypt) avant l'enregistrement
            'mot_de_passe' => 'hashed',
        ];
    }

    // La colonne du mot de passe ne s'appelle pas "password" : on l'indique à Laravel
    public function getAuthPasswordName(): string
    {
        return 'mot_de_passe';
    }

    // Pas de colonne "remember_token" (l'API utilise des jetons Sanctum)
    public function getRememberTokenName(): string
    {
        return '';
    }

    public function technicien(): BelongsTo
    {
        return $this->belongsTo(Technicien::class);
    }

    public function estAdmin(): bool
    {
        return $this->role === self::ADMIN;
    }
}

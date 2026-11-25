<?php

namespace Database\Seeders;

use App\Models\Utilisateur;
use Illuminate\Database\Seeder;

// Comptes de démonstration. Les mots de passe sont hachés automatiquement
// grâce au cast "hashed" du modèle Utilisateur.
class UtilisateurSeeder extends Seeder
{
    public function run(): void
    {
        Utilisateur::create([
            'nom' => 'Administrateur',
            'email' => 'admin@repatrack.ma',
            'mot_de_passe' => 'admin123',
            'role' => Utilisateur::ADMIN,
            'technicien_id' => null,
        ]);

        Utilisateur::create([
            'nom' => 'Youssef Mansouri',
            'email' => 'youssef@repatrack.ma',
            'mot_de_passe' => 'tech123',
            'role' => Utilisateur::TECHNICIEN,
            'technicien_id' => 1,
        ]);
    }
}

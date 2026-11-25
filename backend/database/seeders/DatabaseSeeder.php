<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

// Données de démonstration (les mêmes que l'ancien db.json).
// Remise à zéro complète : php artisan migrate:fresh --seed
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // L'ordre compte : une table est remplie après les tables qu'elle référence
        $this->call([
            TechnicienSeeder::class,
            UtilisateurSeeder::class,
            ClientSeeder::class,
            AppareilSeeder::class,
            PieceSeeder::class,
            TicketSeeder::class,
        ]);
    }
}

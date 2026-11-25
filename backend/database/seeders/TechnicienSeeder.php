<?php

namespace Database\Seeders;

use App\Models\Technicien;
use Illuminate\Database\Seeder;

class TechnicienSeeder extends Seeder
{
    public function run(): void
    {
        $techniciens = [
            ['Youssef Mansouri', 'Écrans et vitres'],
            ['Karim Ouazzani', 'Cartes mères et micro-soudure'],
            ['Salma Idrissi', 'Batteries et connecteurs'],
        ];

        foreach ($techniciens as [$nom, $specialite]) {
            Technicien::create(['nom' => $nom, 'specialite' => $specialite]);
        }
    }
}

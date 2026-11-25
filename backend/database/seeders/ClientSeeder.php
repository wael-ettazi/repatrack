<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ClientSeeder extends Seeder
{
    public function run(): void
    {
        $clients = [
            ['Amine El Idrissi', '0661234501', 'amine.elidrissi@gmail.com', 'Client fidèle'],
            ['Fatima Zahra Bennani', '0662345602', 'fz.bennani@gmail.com', ''],
            ['Youssef Alaoui', '0663456703', 'y.alaoui@hotmail.com', 'Préfère être appelé après 17h'],
            ['Khadija Tazi', '0664567804', 'khadija.tazi@gmail.com', ''],
            ['Omar Benjelloun', '0665678905', 'omar.benj@yahoo.fr', 'Revendeur, remise possible'],
            ['Salma Chraibi', '0666789006', 'salma.chraibi@gmail.com', ''],
            ['Mehdi Lahlou', '0667890107', 'mehdi.lahlou@gmail.com', ''],
            ['Imane Berrada', '0668901208', 'imane.berrada@gmail.com', 'Étudiante'],
        ];

        // Insertion avec le Query Builder (DB::table()->insert())
        foreach ($clients as [$nom, $telephone, $email, $notes]) {
            DB::table('clients')->insert([
                'nom' => $nom,
                'telephone' => $telephone,
                'email' => $email,
                'notes' => $notes,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}

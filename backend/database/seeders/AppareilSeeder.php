<?php

namespace Database\Seeders;

use App\Models\Appareil;
use Illuminate\Database\Seeder;

class AppareilSeeder extends Seeder
{
    public function run(): void
    {
        // [client_id, type, marque, modèle, numéro de série]
        $appareils = [
            [1, 'Smartphone', 'Apple', 'iPhone 12', 'F17Z8K2LQ1'],
            [1, 'Smartphone', 'Samsung', 'Galaxy A52', 'R58N30ABCDE'],
            [2, 'Smartphone', 'Xiaomi', 'Redmi Note 11', 'XM11N0045678'],
            [3, 'Smartphone', 'Apple', 'iPhone 11', 'DX3H7P9QK2'],
            [4, 'Smartphone', 'Huawei', 'P30 Lite', 'HW30L7788990'],
            [5, 'Smartphone', 'Samsung', 'Galaxy S21', 'R5CR20FGHIJ'],
            [5, 'Tablette', 'Apple', 'iPad 9', 'DMPX4Q1RL3'],
            [6, 'Smartphone', 'Oppo', 'Reno 6', 'OP6R0099123'],
            [7, 'Smartphone', 'Apple', 'iPhone 13', 'G6V2M8TNW4'],
            [8, 'Smartphone', 'Xiaomi', 'Poco X3', 'PX3N0067890'],
        ];

        foreach ($appareils as [$clientId, $type, $marque, $modele, $serie]) {
            Appareil::create([
                'client_id' => $clientId,
                'type' => $type,
                'marque' => $marque,
                'modele' => $modele,
                'numero_serie' => $serie,
            ]);
        }
    }
}

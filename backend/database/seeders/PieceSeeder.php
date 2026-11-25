<?php

namespace Database\Seeders;

use App\Models\Piece;
use Illuminate\Database\Seeder;

class PieceSeeder extends Seeder
{
    public function run(): void
    {
        // [nom, référence, stock, prix unitaire, seuil d'alerte]
        $pieces = [
            ['Écran iPhone 12 OLED', 'ECR-IP12', 6, 900, 3],
            ['Écran iPhone 11 LCD', 'ECR-IP11', 2, 550, 3],
            ['Écran iPhone 13 OLED', 'ECR-IP13', 4, 1100, 2],
            ['Écran Samsung A52', 'ECR-SA52', 5, 650, 3],
            ['Écran Redmi Note 11', 'ECR-RN11', 1, 380, 2],
            ['Batterie iPhone 11', 'BAT-IP11', 12, 250, 4],
            ['Batterie Samsung S21', 'BAT-SS21', 7, 300, 3],
            ['Batterie Huawei P30 Lite', 'BAT-HP30', 3, 180, 3],
            ['Batterie Poco X3', 'BAT-PX3', 8, 200, 3],
            ['Connecteur de charge USB-C', 'CON-USBC', 20, 60, 5],
            ['Connecteur Lightning', 'CON-LIGHT', 15, 70, 5],
            ['Caméra arrière Reno 6', 'CAM-OR6', 0, 320, 2],
        ];

        foreach ($pieces as [$nom, $reference, $stock, $prix, $seuil]) {
            Piece::create([
                'nom' => $nom,
                'reference' => $reference,
                'stock' => $stock,
                'prix_unitaire' => $prix,
                'seuil_alerte' => $seuil,
            ]);
        }
    }
}

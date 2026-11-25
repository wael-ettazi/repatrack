<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class PieceFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nom' => 'Pièce '.fake()->word(),
            'reference' => strtoupper(fake()->unique()->bothify('REF-####')),
            'stock' => 10,
            'prix_unitaire' => 100,
            'seuil_alerte' => 2,
        ];
    }
}

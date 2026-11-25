<?php

namespace Database\Factories;

use App\Models\Client;
use Illuminate\Database\Eloquent\Factories\Factory;

class AppareilFactory extends Factory
{
    public function definition(): array
    {
        return [
            'client_id' => Client::factory(),
            'type' => 'Smartphone',
            'marque' => fake()->randomElement(['Apple', 'Samsung', 'Xiaomi']),
            'modele' => 'Modèle '.fake()->numberBetween(1, 20),
            'numero_serie' => strtoupper(fake()->bothify('??########')),
        ];
    }
}

<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class TechnicienFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nom' => fake()->name(),
            'specialite' => fake()->randomElement(['Écrans et vitres', 'Batteries', 'Cartes mères']),
        ];
    }
}

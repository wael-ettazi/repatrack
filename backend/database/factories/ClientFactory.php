<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ClientFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nom' => fake()->name(),
            'telephone' => '06'.fake()->numerify('########'),
            'email' => fake()->unique()->safeEmail(),
            'notes' => '',
        ];
    }
}

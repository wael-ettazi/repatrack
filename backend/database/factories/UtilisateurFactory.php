<?php

namespace Database\Factories;

use App\Models\Technicien;
use App\Models\Utilisateur;
use Illuminate\Database\Eloquent\Factories\Factory;

class UtilisateurFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nom' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'mot_de_passe' => 'secret123',
            'role' => Utilisateur::ADMIN,
            'technicien_id' => null,
        ];
    }

    // Utilisateur::factory()->technicien()->create() : compte relié à un nouveau technicien
    public function technicien(): static
    {
        return $this->state(fn () => [
            'role' => Utilisateur::TECHNICIEN,
            'technicien_id' => Technicien::factory(),
        ]);
    }
}

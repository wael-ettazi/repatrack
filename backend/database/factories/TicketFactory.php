<?php

namespace Database\Factories;

use App\Models\Appareil;
use Illuminate\Database\Eloquent\Factories\Factory;

class TicketFactory extends Factory
{
    public function definition(): array
    {
        return [
            'appareil_id' => Appareil::factory(),
            'technicien_id' => null,
            'probleme' => fake()->sentence(),
            'statut' => 'RECU',
            'priorite' => 'NORMALE',
            'date_creation' => now(),
            'date_livraison' => null,
            'cout_estime' => 300,
            'main_doeuvre' => 100,
            'cout_final' => null,
        ];
    }
}

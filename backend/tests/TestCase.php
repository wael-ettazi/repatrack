<?php

namespace Tests;

use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Sanctum\Sanctum;

abstract class TestCase extends BaseTestCase
{
    // Connecte un administrateur pour le test (jeton Sanctum simulé)
    protected function commeAdmin(): Utilisateur
    {
        $admin = Utilisateur::factory()->create();
        Sanctum::actingAs($admin);

        return $admin;
    }

    // Connecte un technicien (avec sa fiche technicien) pour le test
    protected function commeTechnicien(): Utilisateur
    {
        $technicien = Utilisateur::factory()->technicien()->create();
        Sanctum::actingAs($technicien);

        return $technicien;
    }
}

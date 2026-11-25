<?php

namespace Tests\Feature;

use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

// Cas d'utilisation "S'authentifier"
class AuthentificationTest extends TestCase
{
    use RefreshDatabase; // base de test vide et recréée pour chaque test

    public function test_ct1_mauvais_mot_de_passe_refuse(): void
    {
        Utilisateur::factory()->create(['email' => 'admin@test.ma', 'mot_de_passe' => 'admin123']);

        $this->postJson('/api/login', ['email' => 'admin@test.ma', 'motDePasse' => 'faux'])
            ->assertStatus(401)
            ->assertJson(['message' => 'Email ou mot de passe incorrect.']);
    }

    public function test_connexion_renvoie_un_jeton_sans_le_mot_de_passe(): void
    {
        Utilisateur::factory()->create(['email' => 'admin@test.ma', 'mot_de_passe' => 'admin123']);

        $this->postJson('/api/login', ['email' => 'admin@test.ma', 'motDePasse' => 'admin123'])
            ->assertOk()
            ->assertJsonStructure(['token', 'utilisateur' => ['id', 'nom', 'email', 'role', 'technicienId']])
            ->assertJsonMissingPath('utilisateur.motDePasse')
            ->assertJsonMissingPath('utilisateur.mot_de_passe');
    }

    public function test_le_mot_de_passe_est_hache_en_base(): void
    {
        $utilisateur = Utilisateur::factory()->create(['mot_de_passe' => 'admin123']);

        $this->assertNotEquals('admin123', $utilisateur->getRawOriginal('mot_de_passe'));
        $this->assertTrue(Hash::check('admin123', $utilisateur->mot_de_passe));
    }

    public function test_route_protegee_sans_jeton_refusee(): void
    {
        $this->getJson('/api/tickets')->assertStatus(401);
    }

    public function test_deconnexion_supprime_le_jeton(): void
    {
        Utilisateur::factory()->create(['email' => 'admin@test.ma', 'mot_de_passe' => 'admin123']);
        $jeton = $this->postJson('/api/login', ['email' => 'admin@test.ma', 'motDePasse' => 'admin123'])->json('token');

        $this->withToken($jeton)->postJson('/api/logout')->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }
}

<?php

namespace Tests\Feature;

use App\Models\Appareil;
use App\Models\Client;
use App\Models\Piece;
use App\Models\Technicien;
use App\Models\Ticket;
use App\Models\Utilisateur;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Règles de gestion RG1 à RG4 et validation des formulaires
class ReglesSuppressionTest extends TestCase
{
    use RefreshDatabase;

    public function test_ct6_rg1_client_avec_appareils_non_supprimable(): void
    {
        $this->commeAdmin();
        $client = Client::factory()->create();
        Appareil::factory()->count(2)->create(['client_id' => $client->id]);

        $this->deleteJson("/api/clients/{$client->id}")
            ->assertStatus(422)
            ->assertJson(['message' => "Suppression impossible : ce client possède 2 appareil(s). Supprimez d'abord ses appareils."]);
        $this->assertDatabaseHas('clients', ['id' => $client->id]);
    }

    public function test_client_sans_appareil_supprimable(): void
    {
        $this->commeAdmin();
        $client = Client::factory()->create();

        $this->deleteJson("/api/clients/{$client->id}")->assertNoContent();
        $this->assertDatabaseMissing('clients', ['id' => $client->id]);
    }

    public function test_rg2_appareil_avec_tickets_non_supprimable(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create();

        $this->deleteJson("/api/appareils/{$ticket->appareil_id}")->assertStatus(422);
    }

    public function test_rg3_technicien_lie_a_un_compte_non_supprimable(): void
    {
        $this->commeAdmin();
        $compte = Utilisateur::factory()->technicien()->create();

        $this->deleteJson("/api/techniciens/{$compte->technicien_id}")
            ->assertStatus(422)
            ->assertJson(['message' => 'Suppression impossible : ce technicien est lié à un compte utilisateur.']);
    }

    public function test_rg3_technicien_assigne_non_supprimable(): void
    {
        $this->commeAdmin();
        $technicien = Technicien::factory()->create();
        Ticket::factory()->create(['technicien_id' => $technicien->id]);

        $this->deleteJson("/api/techniciens/{$technicien->id}")->assertStatus(422);
    }

    public function test_rg4_piece_utilisee_non_supprimable(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create();
        $piece = Piece::factory()->create();
        $ticket->ajouterPiece($piece->id, 1);

        $this->deleteJson("/api/pieces/{$piece->id}")->assertStatus(422);
    }

    public function test_ct7_formulaire_client_invalide(): void
    {
        $this->commeAdmin();

        $this->postJson('/api/clients', ['nom' => '', 'telephone' => '12345', 'email' => 'pas-un-email'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['nom', 'telephone', 'email']);
    }

    public function test_email_utilisateur_unique(): void
    {
        $this->commeAdmin();
        Utilisateur::factory()->create(['email' => 'deja@repatrack.ma']);

        $this->postJson('/api/utilisateurs', [
            'nom' => 'Autre', 'email' => 'deja@repatrack.ma', 'motDePasse' => 'secret123', 'role' => 'ADMIN',
        ])->assertStatus(422)->assertJsonValidationErrors(['email']);
    }
}

<?php

namespace Tests\Feature;

use App\Models\Appareil;
use App\Models\Ticket;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Cycle de vie d'un ticket (RG5, RG6, RG7) et historique des statuts
class WorkflowTicketTest extends TestCase
{
    use RefreshDatabase;

    public function test_rg5_un_nouveau_ticket_commence_au_statut_recu_avec_historique(): void
    {
        $this->commeAdmin();
        $appareil = Appareil::factory()->create();

        $reponse = $this->postJson('/api/tickets', [
            'appareilId' => $appareil->id, 'technicienId' => null, 'probleme' => 'Écran cassé',
            'priorite' => 'NORMALE', 'coutEstime' => 500, 'mainDoeuvre' => 100,
        ])->assertCreated()->assertJson(['statut' => 'RECU']);

        $this->assertDatabaseHas('historique_statuts', [
            'ticket_id' => $reponse->json('id'), 'ancien_statut' => null, 'nouveau_statut' => 'RECU',
        ]);
    }

    public function test_ct10_ct13_changement_de_statut_autorise_et_historise(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create();

        $this->patchJson("/api/tickets/{$ticket->id}/statut", ['statut' => 'DIAGNOSTIC'])
            ->assertOk()->assertJson(['statut' => 'DIAGNOSTIC']);

        $this->assertDatabaseHas('historique_statuts', [
            'ticket_id' => $ticket->id, 'ancien_statut' => 'RECU', 'nouveau_statut' => 'DIAGNOSTIC',
        ]);
    }

    public function test_ct14_rg6_transition_interdite(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create();

        $this->patchJson("/api/tickets/{$ticket->id}/statut", ['statut' => 'PRET'])
            ->assertStatus(422)
            ->assertJson(['message' => 'Transition interdite : un ticket « Reçu » ne peut pas passer à « Prêt ».']);
        $this->assertEquals('RECU', $ticket->fresh()->statut);
        $this->assertDatabaseCount('historique_statuts', 0);
    }

    public function test_ct8_rg7_livraison_refusee_sans_cout_final(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create(['statut' => 'PRET', 'cout_final' => null]);

        $this->patchJson("/api/tickets/{$ticket->id}/statut", ['statut' => 'LIVRE'])->assertStatus(422);
        $this->assertEquals('PRET', $ticket->fresh()->statut);
    }

    public function test_ct9_livraison_avec_cout_final(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create(['statut' => 'PRET']);

        $this->patchJson("/api/tickets/{$ticket->id}/cout-final", ['coutFinal' => 450])->assertOk();
        $this->patchJson("/api/tickets/{$ticket->id}/statut", ['statut' => 'LIVRE'])->assertOk();

        $ticket->refresh();
        $this->assertEquals('LIVRE', $ticket->statut);
        $this->assertNotNull($ticket->date_livraison);
    }

    public function test_ticket_termine_non_modifiable(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create(['statut' => 'ANNULE']);

        $this->patchJson("/api/tickets/{$ticket->id}/assigner", ['technicienId' => null])->assertStatus(422);
    }
}

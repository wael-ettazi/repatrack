<?php

namespace Tests\Feature;

use App\Models\Technicien;
use App\Models\Ticket;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Séparation des rôles (RG12, middleware "role" et TicketPolicy)
class DroitsAccesTest extends TestCase
{
    use RefreshDatabase;

    public function test_ct3_le_technicien_ne_recoit_que_ses_tickets(): void
    {
        $moi = $this->commeTechnicien();
        $collegue = Technicien::factory()->create();
        Ticket::factory()->count(2)->create(['technicien_id' => $moi->technicien_id]);
        Ticket::factory()->count(3)->create(['technicien_id' => $collegue->id]);
        Ticket::factory()->create(['technicien_id' => null]);

        $reponse = $this->getJson('/api/tickets')->assertOk();

        $this->assertCount(2, $reponse->json());
        $this->assertEquals([$moi->technicien_id], array_unique(array_column($reponse->json(), 'technicienId')));
    }

    public function test_ct4_le_technicien_ne_gere_pas_les_clients(): void
    {
        $this->commeTechnicien();

        $this->getJson('/api/clients')->assertForbidden();
    }

    public function test_ct5_le_technicien_ne_voit_pas_le_ticket_d_un_collegue(): void
    {
        $this->commeTechnicien();
        $ticket = Ticket::factory()->create(['technicien_id' => Technicien::factory()]);

        $this->getJson("/api/tickets/{$ticket->id}")
            ->assertForbidden()
            ->assertJson(['message' => 'Ce ticket ne vous est pas assigné.']);
    }

    public function test_le_technicien_ne_change_pas_le_statut_d_un_ticket_d_un_collegue(): void
    {
        $this->commeTechnicien();
        $ticket = Ticket::factory()->create(['technicien_id' => Technicien::factory()]);

        $this->patchJson("/api/tickets/{$ticket->id}/statut", ['statut' => 'DIAGNOSTIC'])->assertForbidden();
        $this->assertEquals('RECU', $ticket->fresh()->statut);
    }

    public function test_le_technicien_travaille_sur_son_ticket(): void
    {
        $moi = $this->commeTechnicien();
        $ticket = Ticket::factory()->create(['technicien_id' => $moi->technicien_id]);

        $this->patchJson("/api/tickets/{$ticket->id}/statut", ['statut' => 'DIAGNOSTIC'])->assertOk();
    }

    public function test_le_technicien_ne_supprime_pas_de_ticket(): void
    {
        $moi = $this->commeTechnicien();
        $ticket = Ticket::factory()->create(['technicien_id' => $moi->technicien_id]);

        $this->deleteJson("/api/tickets/{$ticket->id}")->assertForbidden();
        $this->assertDatabaseHas('tickets', ['id' => $ticket->id]);
    }
}

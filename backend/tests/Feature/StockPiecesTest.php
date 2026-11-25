<?php

namespace Tests\Feature;

use App\Models\Piece;
use App\Models\Ticket;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

// Pièces utilisées et stock (RG8, RG9, RG10, RG11, RG13)
class StockPiecesTest extends TestCase
{
    use RefreshDatabase;

    public function test_ct11_rg8_stock_insuffisant(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create();
        $piece = Piece::factory()->create(['nom' => 'Écran test', 'stock' => 1]);

        $this->postJson("/api/tickets/{$ticket->id}/pieces", ['pieceId' => $piece->id, 'quantite' => 3])
            ->assertStatus(422)
            ->assertJson(['message' => 'Stock insuffisant pour « Écran test » : 1 disponible(s), 3 demandé(s).']);
        $this->assertEquals(1, $piece->fresh()->stock);
        $this->assertDatabaseCount('ticket_pieces', 0);
    }

    public function test_ct12_ajout_de_la_derniere_piece(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create();
        $piece = Piece::factory()->create(['stock' => 1, 'seuil_alerte' => 2]);

        // L'API renvoie la pièce avec son nouveau stock (React affiche l'alerte de stock bas)
        $this->postJson("/api/tickets/{$ticket->id}/pieces", ['pieceId' => $piece->id, 'quantite' => 1])
            ->assertOk()
            ->assertJson(['id' => $piece->id, 'stock' => 0, 'seuilAlerte' => 2]);
    }

    public function test_meme_piece_ajoutee_deux_fois_augmente_la_ligne(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create();
        $piece = Piece::factory()->create(['stock' => 10]);

        $this->postJson("/api/tickets/{$ticket->id}/pieces", ['pieceId' => $piece->id, 'quantite' => 2]);
        $this->postJson("/api/tickets/{$ticket->id}/pieces", ['pieceId' => $piece->id, 'quantite' => 3]);

        $this->assertDatabaseCount('ticket_pieces', 1);
        $this->assertDatabaseHas('ticket_pieces', ['ticket_id' => $ticket->id, 'piece_id' => $piece->id, 'quantite' => 5]);
        $this->assertEquals(5, $piece->fresh()->stock);
    }

    public function test_rg9_pas_de_piece_sur_un_ticket_termine(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create(['statut' => 'LIVRE', 'cout_final' => 100]);
        $piece = Piece::factory()->create();

        $this->postJson("/api/tickets/{$ticket->id}/pieces", ['pieceId' => $piece->id, 'quantite' => 1])
            ->assertStatus(422);
    }

    public function test_rg10_retirer_une_piece_remet_le_stock(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create();
        $piece = Piece::factory()->create(['stock' => 5]);
        $ticket->ajouterPiece($piece->id, 2);
        $ligne = $ticket->lignes()->first();

        $this->deleteJson("/api/ticket-pieces/{$ligne->id}")->assertNoContent();

        $this->assertEquals(5, $piece->fresh()->stock);
    }

    public function test_rg10_rg11_supprimer_un_ticket_remet_le_stock_et_supprime_ses_lignes(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create();
        $piece = Piece::factory()->create(['stock' => 5]);
        $ticket->ajouterPiece($piece->id, 2);
        $ticket->historiser(null, 'RECU');

        $this->deleteJson("/api/tickets/{$ticket->id}")->assertNoContent();

        $this->assertEquals(5, $piece->fresh()->stock);
        $this->assertDatabaseCount('ticket_pieces', 0);
        $this->assertDatabaseCount('historique_statuts', 0);
    }

    public function test_rg13_cout_total_avec_prix_fige(): void
    {
        $this->commeAdmin();
        $ticket = Ticket::factory()->create(['main_doeuvre' => 100]);
        $piece = Piece::factory()->create(['prix_unitaire' => 900, 'stock' => 5]);
        $ticket->ajouterPiece($piece->id, 1);

        // Le prix de la pièce change après l'ajout : le ticket garde l'ancien prix
        $piece->update(['prix_unitaire' => 1200]);

        $this->getJson("/api/tickets/{$ticket->id}")
            ->assertOk()
            ->assertJsonPath('coutTotal', 1000)       // 1 x 900 + 100
            ->assertJsonPath('lignes.0.prixUnitaire', 900);
    }
}

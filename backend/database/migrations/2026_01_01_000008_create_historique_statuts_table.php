<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Table "historique_statuts" : une ligne par changement de statut d'un ticket.
// Composition : l'historique n'existe pas sans son ticket.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('historique_statuts', function (Blueprint $table) {
            $table->id();

            // RG11 : supprimer un ticket supprime son historique (cascade)
            $table->foreignId('ticket_id')
                ->constrained('tickets')
                ->onUpdate('cascade')
                ->onDelete('cascade');

            $statuts = ['RECU', 'DIAGNOSTIC', 'ATTENTE_PIECES', 'REPARATION', 'PRET', 'LIVRE', 'ANNULE'];
            $table->enum('ancien_statut', $statuts)->nullable();  // null à la création du ticket
            $table->enum('nouveau_statut', $statuts);
            $table->dateTime('date_changement');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('historique_statuts');
    }
};

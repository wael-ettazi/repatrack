<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Table "ticket_pieces" : association "Utiliser" entre un ticket et les pièces (n,n),
// avec la quantité utilisée et le prix unitaire figé au moment de l'ajout.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ticket_pieces', function (Blueprint $table) {
            $table->id();

            // RG11 : supprimer un ticket supprime ses lignes de pièces (cascade)
            $table->foreignId('ticket_id')
                ->constrained('tickets')
                ->onUpdate('cascade')
                ->onDelete('cascade');

            // RG4 : une pièce utilisée dans un ticket ne peut pas être supprimée (restrict)
            $table->foreignId('piece_id')
                ->constrained('pieces')
                ->onUpdate('cascade')
                ->onDelete('restrict');

            $table->unsignedInteger('quantite');
            $table->decimal('prix_unitaire', 10, 2);              // prix copié au moment de l'ajout
            $table->timestamps();

            // Une pièce n'apparaît qu'une fois par ticket : on augmente la quantité de la ligne
            $table->unique(['ticket_id', 'piece_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ticket_pieces');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Table "tickets" : une réparation, du dépôt de l'appareil jusqu'à sa livraison.
// Le client n'est pas stocké ici : on le retrouve par l'appareil (pas de redondance).
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();

            // RG2 : un appareil lié à des tickets ne peut pas être supprimé (restrict)
            $table->foreignId('appareil_id')
                ->constrained('appareils')
                ->onUpdate('cascade')
                ->onDelete('restrict');

            // Technicien facultatif (0..1) : un nouveau ticket n'est pas encore assigné.
            // RG3 : un technicien assigné à des tickets ne peut pas être supprimé (restrict).
            $table->foreignId('technicien_id')->nullable()
                ->constrained('techniciens')
                ->onUpdate('cascade')
                ->onDelete('restrict');

            $table->text('probleme');
            $table->enum('statut', ['RECU', 'DIAGNOSTIC', 'ATTENTE_PIECES', 'REPARATION', 'PRET', 'LIVRE', 'ANNULE'])
                ->default('RECU');                               // RG5
            $table->enum('priorite', ['BASSE', 'NORMALE', 'HAUTE', 'URGENTE'])->default('NORMALE');
            $table->dateTime('date_creation');
            $table->dateTime('date_livraison')->nullable();
            $table->decimal('cout_estime', 10, 2)->default(0);
            $table->decimal('main_doeuvre', 10, 2)->default(0);
            $table->decimal('cout_final', 10, 2)->nullable();    // RG7 : obligatoire pour livrer
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Table "appareils" : chaque appareil appartient à un client
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appareils', function (Blueprint $table) {
            $table->id();

            // RG1 : un client qui possède des appareils ne peut pas être supprimé (restrict)
            $table->foreignId('client_id')
                ->constrained('clients')
                ->onUpdate('cascade')
                ->onDelete('restrict');

            $table->enum('type', ['Smartphone', 'Tablette', 'Autre']);
            $table->string('marque', 50);
            $table->string('modele', 100);
            $table->string('numero_serie', 50);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appareils');
    }
};

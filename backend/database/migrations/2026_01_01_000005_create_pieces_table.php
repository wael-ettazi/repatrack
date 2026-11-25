<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Table "pieces" : le stock des pièces détachées
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pieces', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 150);
            $table->string('reference', 50)->unique();
            $table->unsignedInteger('stock')->default(0);       // jamais négatif
            $table->decimal('prix_unitaire', 10, 2);
            $table->unsignedInteger('seuil_alerte')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pieces');
    }
};

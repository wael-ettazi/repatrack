<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Table "utilisateurs" : les comptes de connexion (administrateur ou technicien)
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('utilisateurs', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 100);
            $table->string('email', 150)->unique();          // identifiant de connexion, unique
            $table->string('mot_de_passe');                   // haché avec bcrypt, jamais en clair
            $table->enum('role', ['ADMIN', 'TECHNICIEN']);

            // Compte d'un technicien : lien vers sa fiche (null pour l'administrateur).
            // RG3 : un technicien lié à un compte ne peut pas être supprimé (restrict).
            $table->foreignId('technicien_id')->nullable()->unique()
                ->constrained('techniciens')
                ->onUpdate('cascade')
                ->onDelete('restrict');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('utilisateurs');
    }
};

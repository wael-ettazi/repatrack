<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

// Validation d'un client (création et modification)
class ClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // le droit d'accès est vérifié par le middleware role:ADMIN
    }

    public function rules(): array
    {
        return [
            'nom' => 'required|string|max:100',
            'telephone' => ['required', 'regex:/^0[5-7][0-9]{8}$/'], // numéro marocain
            'email' => 'required|email|max:150',
            'notes' => 'nullable|string|max:1000',
        ];
    }

    public function messages(): array
    {
        return [
            'telephone.regex' => 'Le téléphone doit contenir 10 chiffres et commencer par 05, 06 ou 07.',
        ];
    }

    // Données prêtes pour Client::create() : clés de l'API -> colonnes de la table
    public function donnees(): array
    {
        return [
            'nom' => trim($this->nom),
            'telephone' => trim($this->telephone),
            'email' => trim($this->email),
            'notes' => $this->notes ?? '',
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AppareilRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'clientId' => 'required|integer|exists:clients,id',
            'type' => 'required|in:Smartphone,Tablette,Autre',
            'marque' => 'required|string|max:50',
            'modele' => 'required|string|max:100',
            'numeroSerie' => 'required|string|max:50',
        ];
    }

    public function attributes(): array
    {
        return ['clientId' => 'client', 'numeroSerie' => 'numéro de série'];
    }

    public function donnees(): array
    {
        return [
            'client_id' => $this->clientId,
            'type' => $this->type,
            'marque' => trim($this->marque),
            'modele' => trim($this->modele),
            'numero_serie' => trim($this->numeroSerie),
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PieceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // En modification, la référence de la pièce elle-même n'est pas un doublon
        $piece = $this->route('piece');

        return [
            'nom' => 'required|string|max:150',
            'reference' => ['required', 'string', 'max:50', Rule::unique('pieces', 'reference')->ignore($piece)],
            'stock' => 'required|integer|min:0',
            'prixUnitaire' => 'required|numeric|min:0',
            'seuilAlerte' => 'required|integer|min:0',
        ];
    }

    public function attributes(): array
    {
        return ['prixUnitaire' => 'prix unitaire', 'seuilAlerte' => "seuil d'alerte"];
    }

    public function donnees(): array
    {
        return [
            'nom' => trim($this->nom),
            'reference' => trim($this->reference),
            'stock' => $this->stock,
            'prix_unitaire' => $this->prixUnitaire,
            'seuil_alerte' => $this->seuilAlerte,
        ];
    }
}

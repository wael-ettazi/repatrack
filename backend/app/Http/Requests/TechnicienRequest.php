<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TechnicienRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nom' => 'required|string|max:100',
            'specialite' => 'required|string|max:150',
        ];
    }

    public function donnees(): array
    {
        return [
            'nom' => trim($this->nom),
            'specialite' => trim($this->specialite),
        ];
    }
}

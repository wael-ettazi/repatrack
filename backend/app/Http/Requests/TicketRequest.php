<?php

namespace App\Http\Requests;

use App\Models\Ticket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// Validation d'un ticket (création et modification par l'administrateur)
class TicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'appareilId' => 'required|integer|exists:appareils,id',
            'technicienId' => 'nullable|integer|exists:techniciens,id', // facultatif (0..1)
            'probleme' => 'required|string|max:2000',
            'priorite' => ['required', Rule::in(Ticket::PRIORITES)],
            'coutEstime' => 'required|numeric|min:0',
            'mainDoeuvre' => 'required|numeric|min:0',
        ];
    }

    public function attributes(): array
    {
        return [
            'appareilId' => 'appareil',
            'technicienId' => 'technicien',
            'probleme' => 'description du problème',
            'priorite' => 'priorité',
            'coutEstime' => 'coût estimé',
            'mainDoeuvre' => "main-d'oeuvre",
        ];
    }

    public function donnees(): array
    {
        return [
            'appareil_id' => $this->appareilId,
            'technicien_id' => $this->technicienId ?: null,
            'probleme' => trim($this->probleme),
            'priorite' => $this->priorite,
            'cout_estime' => $this->coutEstime,
            'main_doeuvre' => $this->mainDoeuvre,
        ];
    }
}

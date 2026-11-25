<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UtilisateurRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $utilisateur = $this->route('utilisateur'); // null en création
        $creation = $utilisateur === null;

        return [
            'nom' => 'required|string|max:100',
            // L'email est unique (sauf pour le compte que l'on modifie)
            'email' => ['required', 'email', 'max:150', Rule::unique('utilisateurs', 'email')->ignore($utilisateur)],
            // Obligatoire à la création ; en modification, vide = on garde l'ancien mot de passe
            'motDePasse' => [$creation ? 'required' : 'nullable', 'string', 'min:6'],
            'role' => 'required|in:ADMIN,TECHNICIEN',
            // Un compte technicien doit être relié à un technicien qui n'a pas déjà un compte
            'technicienId' => [
                'nullable', 'required_if:role,TECHNICIEN', 'integer', 'exists:techniciens,id',
                Rule::unique('utilisateurs', 'technicien_id')->ignore($utilisateur),
            ],
        ];
    }

    public function attributes(): array
    {
        return ['motDePasse' => 'mot de passe', 'technicienId' => 'technicien lié'];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'Cet email est déjà utilisé par un autre compte.',
            'technicienId.required_if' => 'Un compte technicien doit être relié à un technicien.',
            'technicienId.unique' => 'Ce technicien possède déjà un compte.',
        ];
    }

    public function donnees(): array
    {
        $donnees = [
            'nom' => trim($this->nom),
            'email' => trim($this->email),
            'role' => $this->role,
            'technicien_id' => $this->role === 'TECHNICIEN' ? $this->technicienId : null,
        ];

        // Le mot de passe est haché par le cast "hashed" du modèle Utilisateur
        if ($this->filled('motDePasse')) {
            $donnees['mot_de_passe'] = $this->motDePasse;
        }

        return $donnees;
    }
}

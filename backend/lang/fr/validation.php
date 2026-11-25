<?php

// Messages de validation en français (seulement les règles utilisées dans RépaTrack).
// :attribute est remplacé par le nom du champ (voir la méthode attributes() des FormRequest).
return [
    'required' => 'Le champ :attribute est obligatoire.',
    'required_if' => 'Le champ :attribute est obligatoire quand :other vaut :value.',
    'string' => 'Le champ :attribute doit être un texte.',
    'email' => "Le champ :attribute doit être une adresse email valide.",
    'integer' => 'Le champ :attribute doit être un nombre entier.',
    'numeric' => 'Le champ :attribute doit être un nombre.',
    'in' => 'La valeur du champ :attribute est invalide.',
    'exists' => "La valeur du champ :attribute n'existe pas.",
    'unique' => 'Cette valeur du champ :attribute est déjà utilisée.',
    'regex' => "Le format du champ :attribute est invalide.",
    'min' => [
        'numeric' => 'Le champ :attribute doit être supérieur ou égal à :min.',
        'string' => 'Le champ :attribute doit contenir au moins :min caractères.',
    ],
    'max' => [
        'numeric' => 'Le champ :attribute ne doit pas dépasser :max.',
        'string' => 'Le champ :attribute ne doit pas dépasser :max caractères.',
    ],

    'attributes' => [
        'nom' => 'nom',
        'telephone' => 'téléphone',
        'email' => 'email',
        'specialite' => 'spécialité',
        'reference' => 'référence',
        'statut' => 'statut',
        'role' => 'rôle',
    ],
];

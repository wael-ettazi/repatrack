<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Http\JsonResponse;

// Exception levée quand une règle de gestion (RG1 à RG13) n'est pas respectée.
// Laravel appelle automatiquement render() : l'API répond 422 avec le message en français.
class RegleMetierException extends Exception
{
    public function render(): JsonResponse
    {
        return response()->json(['message' => $this->getMessage()], 422);
    }
}

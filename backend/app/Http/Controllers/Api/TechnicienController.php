<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\RegleMetierException;
use App\Http\Controllers\Controller;
use App\Http\Requests\TechnicienRequest;
use App\Http\Resources\TechnicienResource;
use App\Models\Technicien;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class TechnicienController extends Controller
{
    // GET /api/techniciens (les deux rôles)
    public function index(): AnonymousResourceCollection
    {
        return TechnicienResource::collection(Technicien::orderBy('nom')->get());
    }

    public function store(TechnicienRequest $request): TechnicienResource
    {
        return new TechnicienResource(Technicien::create($request->donnees()));
    }

    public function show(Technicien $technicien): TechnicienResource
    {
        return new TechnicienResource($technicien);
    }

    public function update(TechnicienRequest $request, Technicien $technicien): TechnicienResource
    {
        $technicien->update($request->donnees());

        return new TechnicienResource($technicien);
    }

    public function destroy(Technicien $technicien): Response
    {
        // RG3 : un technicien assigné à des tickets ou lié à un compte ne peut pas être supprimé
        $nb = $technicien->tickets()->count();
        if ($nb > 0) {
            throw new RegleMetierException("Suppression impossible : ce technicien est assigné à {$nb} ticket(s).");
        }
        if ($technicien->utilisateur()->exists()) {
            throw new RegleMetierException('Suppression impossible : ce technicien est lié à un compte utilisateur.');
        }

        $technicien->delete();

        return response()->noContent();
    }
}

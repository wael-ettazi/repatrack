<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\RegleMetierException;
use App\Http\Controllers\Controller;
use App\Http\Requests\AppareilRequest;
use App\Http\Resources\AppareilResource;
use App\Models\Appareil;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class AppareilController extends Controller
{
    // GET /api/appareils : chaque appareil avec son client (chargement anticipé with)
    public function index(): AnonymousResourceCollection
    {
        $appareils = Appareil::with('client')->orderByDesc('id')->get();

        return AppareilResource::collection($appareils);
    }

    public function store(AppareilRequest $request): AppareilResource
    {
        $appareil = Appareil::create($request->donnees());

        return new AppareilResource($appareil->load('client'));
    }

    public function show(Appareil $appareil): AppareilResource
    {
        return new AppareilResource($appareil->load('client'));
    }

    public function update(AppareilRequest $request, Appareil $appareil): AppareilResource
    {
        $appareil->update($request->donnees());

        return new AppareilResource($appareil->load('client'));
    }

    public function destroy(Appareil $appareil): Response
    {
        // RG2 : un appareil lié à des tickets ne peut pas être supprimé
        $nb = $appareil->tickets()->count();
        if ($nb > 0) {
            throw new RegleMetierException("Suppression impossible : cet appareil est lié à {$nb} ticket(s).");
        }

        $appareil->delete();

        return response()->noContent();
    }
}

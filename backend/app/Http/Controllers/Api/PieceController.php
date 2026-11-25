<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\RegleMetierException;
use App\Http\Controllers\Controller;
use App\Http\Requests\PieceRequest;
use App\Http\Resources\PieceResource;
use App\Models\Piece;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class PieceController extends Controller
{
    // GET /api/pieces (les deux rôles : le technicien choisit les pièces de ses tickets)
    public function index(): AnonymousResourceCollection
    {
        return PieceResource::collection(Piece::orderBy('nom')->get());
    }

    public function store(PieceRequest $request): PieceResource
    {
        return new PieceResource(Piece::create($request->donnees()));
    }

    public function show(Piece $piece): PieceResource
    {
        return new PieceResource($piece);
    }

    public function update(PieceRequest $request, Piece $piece): PieceResource
    {
        $piece->update($request->donnees());

        return new PieceResource($piece);
    }

    public function destroy(Piece $piece): Response
    {
        // RG4 : une pièce utilisée dans un ticket ne peut pas être supprimée
        if ($piece->lignes()->exists()) {
            throw new RegleMetierException('Suppression impossible : cette pièce est utilisée dans des tickets.');
        }

        $piece->delete();

        return response()->noContent();
    }
}

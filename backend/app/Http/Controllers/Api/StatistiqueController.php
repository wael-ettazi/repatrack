<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PieceResource;
use App\Models\Piece;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

// GET /api/statistiques : indicateurs du tableau de bord (administrateur).
// Les calculs sont faits par la base de données (count, sum, group by) au lieu de React.
class StatistiqueController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $termines = ['LIVRE', 'ANNULE'];

        // Nombre de tickets par statut : SELECT statut, COUNT(*) ... GROUP BY statut
        $comptes = Ticket::select('statut', DB::raw('COUNT(*) as total'))
            ->groupBy('statut')
            ->pluck('total', 'statut');

        $parStatut = collect(Ticket::STATUTS)->map(fn ($statut) => [
            'statut' => $statut,
            'total' => (int) ($comptes[$statut] ?? 0),
        ]);

        // Charge de travail : tickets en cours par technicien (jointure externe pour "Non assigné")
        $parTechnicien = DB::table('tickets')
            ->leftJoin('techniciens', 'techniciens.id', '=', 'tickets.technicien_id')
            ->whereNotIn('tickets.statut', $termines)
            ->select(DB::raw("COALESCE(techniciens.nom, 'Non assigné') as nom"), DB::raw('COUNT(*) as total'))
            ->groupBy('techniciens.nom')
            ->get()
            ->map(fn ($ligne) => ['nom' => $ligne->nom, 'total' => (int) $ligne->total]);

        // Chiffre d'affaires du mois : somme des coûts finaux des tickets livrés ce mois-ci
        $livresCeMois = Ticket::where('statut', 'LIVRE')
            ->whereYear('date_livraison', now()->year)
            ->whereMonth('date_livraison', now()->month);

        // Durée moyenne de réparation (création -> livraison), en jours
        $livres = Ticket::where('statut', 'LIVRE')->whereNotNull('date_livraison')->get();
        $dureeMoyenne = $livres->isEmpty()
            ? null
            : $livres->avg(fn (Ticket $t) => $t->date_creation->diffInSeconds($t->date_livraison) / 86400);

        // Pièces en stock bas : stock <= seuil d'alerte (comparaison de deux colonnes)
        $piecesStockBas = Piece::whereColumn('stock', '<=', 'seuil_alerte')->orderBy('nom')->get();

        return response()->json([
            'totalTickets' => Ticket::count(),
            'enCours' => Ticket::whereNotIn('statut', $termines)->count(),
            'parStatut' => $parStatut,
            'parTechnicien' => $parTechnicien,
            'revenuMois' => (float) (clone $livresCeMois)->sum('cout_final'),
            'nbLivresCeMois' => (clone $livresCeMois)->count(),
            'dureeMoyenne' => $dureeMoyenne,
            'piecesStockBas' => PieceResource::collection($piecesStockBas),
        ]);
    }
}

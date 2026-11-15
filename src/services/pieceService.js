import api from "./api";

export async function listerPieces() {
  const r = await api.get("/pieces", { params: { _sort: "nom", _order: "asc" } });
  return r.data;
}

export async function creerPiece(piece) {
  const r = await api.post("/pieces", piece);
  return r.data;
}

export async function modifierPiece(id, piece) {
  const r = await api.put(`/pieces/${id}`, { ...piece, id });
  return r.data;
}

// Une pièce utilisée dans un ticket ne peut pas être supprimée (on garde l'historique des coûts)
export async function supprimerPiece(id) {
  const lignes = await api.get("/ticketPieces", { params: { pieceId: id } });
  if (lignes.data.length > 0) {
    throw new Error("Suppression impossible : cette pièce est utilisée dans des tickets.");
  }
  await api.delete(`/pieces/${id}`);
}

// Alerte de stock bas (<<extend>> du cas d'utilisation "Mettre à jour le stock")
export function estStockBas(piece) {
  return Number(piece.stock) <= Number(piece.seuilAlerte);
}

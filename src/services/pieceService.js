import api from "./api";

export async function listerPieces() {
  const r = await api.get("/pieces");
  return r.data;
}

export async function creerPiece(piece) {
  const r = await api.post("/pieces", piece);
  return r.data;
}

export async function modifierPiece(id, piece) {
  const r = await api.put(`/pieces/${id}`, piece);
  return r.data;
}

// RG4 (pièce utilisée dans un ticket non supprimable) : vérifiée par l'API
export async function supprimerPiece(id) {
  await api.delete(`/pieces/${id}`);
}

// Alerte de stock bas (<<extend>> du cas d'utilisation "Mettre à jour le stock")
export function estStockBas(piece) {
  return Number(piece.stock) <= Number(piece.seuilAlerte);
}

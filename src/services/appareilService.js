import api from "./api";

// Chaque appareil est retourné avec son client (_expand=client)
export async function listerAppareils() {
  const r = await api.get("/appareils", { params: { _expand: "client", _sort: "id", _order: "desc" } });
  return r.data;
}

export async function creerAppareil(appareil) {
  const r = await api.post("/appareils", appareil);
  return r.data;
}

export async function modifierAppareil(id, appareil) {
  const r = await api.put(`/appareils/${id}`, { ...appareil, id });
  return r.data;
}

// Règle métier : un appareil lié à des tickets ne peut pas être supprimé
export async function supprimerAppareil(id) {
  const tickets = await api.get("/tickets", { params: { appareilId: id } });
  if (tickets.data.length > 0) {
    throw new Error(`Suppression impossible : cet appareil est lié à ${tickets.data.length} ticket(s).`);
  }
  await api.delete(`/appareils/${id}`);
}

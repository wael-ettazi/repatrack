import api from "./api";

// Chaque appareil est retourné avec son client
export async function listerAppareils() {
  const r = await api.get("/appareils");
  return r.data;
}

export async function creerAppareil(appareil) {
  const r = await api.post("/appareils", appareil);
  return r.data;
}

export async function modifierAppareil(id, appareil) {
  const r = await api.put(`/appareils/${id}`, appareil);
  return r.data;
}

// RG2 (appareil lié à des tickets non supprimable) : vérifiée par l'API
export async function supprimerAppareil(id) {
  await api.delete(`/appareils/${id}`);
}

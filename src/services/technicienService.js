import api from "./api";

export async function listerTechniciens() {
  const r = await api.get("/techniciens");
  return r.data;
}

export async function creerTechnicien(technicien) {
  const r = await api.post("/techniciens", technicien);
  return r.data;
}

export async function modifierTechnicien(id, technicien) {
  const r = await api.put(`/techniciens/${id}`, technicien);
  return r.data;
}

// RG3 (technicien assigné ou lié à un compte non supprimable) : vérifiée par l'API
export async function supprimerTechnicien(id) {
  await api.delete(`/techniciens/${id}`);
}

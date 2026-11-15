import api from "./api";

export async function listerTechniciens() {
  const r = await api.get("/techniciens", { params: { _sort: "nom", _order: "asc" } });
  return r.data;
}

export async function creerTechnicien(technicien) {
  const r = await api.post("/techniciens", technicien);
  return r.data;
}

export async function modifierTechnicien(id, technicien) {
  const r = await api.put(`/techniciens/${id}`, { ...technicien, id });
  return r.data;
}

// Un technicien assigné à des tickets ou lié à un compte utilisateur ne peut pas être supprimé
export async function supprimerTechnicien(id) {
  const [tickets, utilisateurs] = await Promise.all([
    api.get("/tickets", { params: { technicienId: id } }),
    api.get("/utilisateurs", { params: { technicienId: id } }),
  ]);
  if (tickets.data.length > 0) {
    throw new Error(`Suppression impossible : ce technicien est assigné à ${tickets.data.length} ticket(s).`);
  }
  if (utilisateurs.data.length > 0) {
    throw new Error("Suppression impossible : ce technicien est lié à un compte utilisateur.");
  }
  await api.delete(`/techniciens/${id}`);
}

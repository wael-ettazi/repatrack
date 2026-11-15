import api from "./api";

// Attention : json-server plante avec _expand quand la clé étrangère vaut null
// (l'administrateur n'a pas de technicien). On charge donc les techniciens à part
// et on fait la jointure ici.
export async function listerUtilisateurs() {
  const [utilisateurs, techniciens] = await Promise.all([
    api.get("/utilisateurs", { params: { _sort: "nom", _order: "asc" } }),
    api.get("/techniciens"),
  ]);
  return utilisateurs.data.map((u) => ({
    ...u,
    technicien: techniciens.data.find((t) => t.id === u.technicienId) || null,
  }));
}

// L'email doit être unique
async function verifierEmailUnique(email, idExclu) {
  const r = await api.get("/utilisateurs");
  const existe = r.data.some((u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.id !== idExclu);
  if (existe) throw new Error("Cet email est déjà utilisé par un autre compte.");
}

export async function creerUtilisateur(utilisateur) {
  await verifierEmailUnique(utilisateur.email);
  const r = await api.post("/utilisateurs", utilisateur);
  return r.data;
}

export async function modifierUtilisateur(id, utilisateur) {
  await verifierEmailUnique(utilisateur.email, id);
  const r = await api.put(`/utilisateurs/${id}`, { ...utilisateur, id });
  return r.data;
}

export async function supprimerUtilisateur(id) {
  await api.delete(`/utilisateurs/${id}`);
}

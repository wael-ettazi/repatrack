import api from "./api";

// Chaque compte est retourné avec son technicien lié (null pour l'administrateur).
// Le mot de passe n'est jamais renvoyé par l'API.
export async function listerUtilisateurs() {
  const r = await api.get("/utilisateurs");
  return r.data;
}

// L'unicité de l'email est vérifiée par l'API (règle "unique" de Laravel)
export async function creerUtilisateur(utilisateur) {
  const r = await api.post("/utilisateurs", utilisateur);
  return r.data;
}

// En modification, un mot de passe vide signifie "garder l'ancien"
export async function modifierUtilisateur(id, utilisateur) {
  const r = await api.put(`/utilisateurs/${id}`, utilisateur);
  return r.data;
}

export async function supprimerUtilisateur(id) {
  await api.delete(`/utilisateurs/${id}`);
}

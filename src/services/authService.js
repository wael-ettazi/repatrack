import api from "./api";

// Vérifie l'email et le mot de passe dans la collection "utilisateurs".
// Le mot de passe n'est jamais envoyé dans l'URL : on cherche par email puis on compare ici.
export async function connecter(email, motDePasse) {
  const reponse = await api.get("/utilisateurs", { params: { email: email.trim() } });
  const utilisateur = reponse.data.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!utilisateur || utilisateur.motDePasse !== motDePasse) {
    throw new Error("Email ou mot de passe incorrect.");
  }
  // On ne garde pas le mot de passe dans la session
  return {
    id: utilisateur.id,
    nom: utilisateur.nom,
    email: utilisateur.email,
    role: utilisateur.role,
    technicienId: utilisateur.technicienId,
  };
}

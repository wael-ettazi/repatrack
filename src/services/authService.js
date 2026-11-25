import api from "./api";

// Connexion : l'API Laravel vérifie l'email et le mot de passe (haché en base)
// et renvoie un jeton Sanctum + les informations de l'utilisateur.
export async function connecter(email, motDePasse) {
  const r = await api.post("/login", { email: email.trim(), motDePasse });
  // La session contient le jeton (envoyé ensuite dans chaque requête) mais jamais le mot de passe
  return { ...r.data.utilisateur, token: r.data.token };
}

// Déconnexion : le jeton est supprimé côté serveur, il ne pourra plus être utilisé
export async function deconnecter() {
  await api.post("/logout");
}

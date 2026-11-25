import { createContext, useContext, useState } from "react";
import { connecter, deconnecter } from "../services/authService";
import { CLE_SESSION } from "../services/api";

// Contexte d'authentification : l'utilisateur connecté et son jeton Sanctum sont conservés
// dans localStorage pour que la session survive à un rafraîchissement de la page.
const AuthContext = createContext(null);

function lireSession() {
  try {
    return JSON.parse(localStorage.getItem(CLE_SESSION));
  } catch (e) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [utilisateur, setUtilisateur] = useState(lireSession);

  async function login(email, motDePasse) {
    const session = await connecter(email, motDePasse);
    localStorage.setItem(CLE_SESSION, JSON.stringify(session));
    setUtilisateur(session);
  }

  async function logout() {
    try {
      await deconnecter(); // le jeton est supprimé côté serveur
    } catch (e) {
      // Jeton déjà expiré ou serveur injoignable : on déconnecte quand même côté navigateur
    }
    localStorage.removeItem(CLE_SESSION);
    setUtilisateur(null);
  }

  const valeur = {
    utilisateur,
    estAdmin: !!utilisateur && utilisateur.role === "ADMIN",
    login,
    logout,
  };

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

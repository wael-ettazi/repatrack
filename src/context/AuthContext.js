import { createContext, useContext, useState } from "react";
import { connecter } from "../services/authService";

// Contexte d'authentification : l'utilisateur connecté est conservé dans localStorage
// pour que la session survive à un rafraîchissement de la page.
const CLE_SESSION = "repatrack_session";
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

  function logout() {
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

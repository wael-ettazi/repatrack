import axios from "axios";

// Instance axios unique : toutes les requêtes vers l'API Laravel passent par ici.
// L'URL vient du fichier .env (variable REACT_APP_LARAVEL_API_URL).
export const CLE_SESSION = "repatrack_session";

const api = axios.create({
  baseURL: process.env.REACT_APP_LARAVEL_API_URL || "http://localhost:8000/api",
  headers: { Accept: "application/json" }, // Laravel répond toujours en JSON (y compris les erreurs)
});

function lireSession() {
  try {
    return JSON.parse(localStorage.getItem(CLE_SESSION));
  } catch (e) {
    return null;
  }
}

// Avant chaque requête : on ajoute le jeton Sanctum reçu à la connexion
api.interceptors.request.use((config) => {
  const session = lireSession();
  if (session && session.token) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

// Après chaque réponse : si l'API répond 401 (jeton expiré ou supprimé),
// on efface la session et on renvoie vers la page de connexion.
api.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    const surLogin = erreur.config && erreur.config.url === "/login";
    if (erreur.response && erreur.response.status === 401 && !surLogin && lireSession()) {
      localStorage.removeItem(CLE_SESSION);
      window.location.assign("/login");
    }
    return Promise.reject(erreur);
  },
);

export default api;

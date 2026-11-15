import axios from "axios";

// Instance axios unique : toutes les requêtes vers json-server passent par ici.
// L'URL vient du fichier .env (variable REACT_APP_API_URL).
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:3001",
});

export default api;

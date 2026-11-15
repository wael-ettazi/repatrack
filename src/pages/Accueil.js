import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Dashboard from "./Dashboard";

// Page d'accueil : le tableau de bord pour l'administrateur,
// la liste de ses tickets pour un technicien.
export default function Accueil() {
  const { estAdmin } = useAuth();
  if (!estAdmin) return <Navigate to="/tickets" replace />;
  return <Dashboard />;
}

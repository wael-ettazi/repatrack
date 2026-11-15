import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Garde 1 : il faut être connecté, sinon redirection vers /login
export function RouteProtegee() {
  const { utilisateur } = useAuth();
  const location = useLocation();
  if (!utilisateur) {
    return <Navigate to="/login" replace state={{ depuis: location.pathname }} />;
  }
  return <Outlet />;
}

// Garde 2 : il faut avoir un des rôles autorisés (ex. roles={["ADMIN"]})
export function RouteRole({ roles }) {
  const { utilisateur } = useAuth();
  if (!roles.includes(utilisateur.role)) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}

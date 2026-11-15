import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Menu de navigation : les liens "admin" ne sont affichés qu'à l'administrateur
export default function Sidebar() {
  const { utilisateur, estAdmin, logout } = useAuth();

  const liens = [
    { to: "/", icone: "📊", label: "Tableau de bord", fin: true, admin: true },
    { to: "/tickets", icone: "🎫", label: estAdmin ? "Tickets" : "Mes tickets" },
    { to: "/kanban", icone: "🗂️", label: "Kanban" },
    { to: "/clients", icone: "👥", label: "Clients", admin: true },
    { to: "/appareils", icone: "📱", label: "Appareils", admin: true },
    { to: "/pieces", icone: "📦", label: "Stock des pièces", admin: true },
    { to: "/techniciens", icone: "🔧", label: "Techniciens", admin: true },
    { to: "/utilisateurs", icone: "🔑", label: "Utilisateurs", admin: true },
  ].filter((l) => !l.admin || estAdmin);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="sidebar-logo-icone">🛠️</span> RépaTrack
      </div>
      <nav className="sidebar-nav">
        {liens.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.fin}
            className={({ isActive }) => "sidebar-lien" + (isActive ? " actif" : "")}
          >
            <span className="sidebar-icone">{l.icone}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-utilisateur">
        <div className="sidebar-nom">{utilisateur.nom}</div>
        <div className="sidebar-role">{estAdmin ? "Administrateur" : "Technicien"}</div>
        <button className="btn btn-petit btn-fantome" onClick={logout}>
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}

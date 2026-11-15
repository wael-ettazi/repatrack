import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

// Mise en page commune : menu à gauche, contenu de la page à droite (Outlet)
export default function Layout() {
  return (
    <div className="layout">
      <Sidebar />
      <main className="contenu">
        <Outlet />
      </main>
    </div>
  );
}

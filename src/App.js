import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { RouteProtegee, RouteRole } from "./components/RouteProtegee";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Accueil from "./pages/Accueil";
import Clients from "./pages/Clients";
import Appareils from "./pages/Appareils";
import Pieces from "./pages/Pieces";
import Techniciens from "./pages/Techniciens";
import Utilisateurs from "./pages/Utilisateurs";
import ListeTickets from "./pages/tickets/ListeTickets";
import FormTicket from "./pages/tickets/FormTicket";
import DetailTicket from "./pages/tickets/DetailTicket";
import FicheTicket from "./pages/tickets/FicheTicket";
import Kanban from "./pages/tickets/Kanban";

// Définition des routes de l'application.
//  - /login est publique
//  - RouteProtegee : il faut être connecté
//  - RouteRole : réservé à l'administrateur
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<RouteProtegee />}>
          <Route element={<Layout />}>
            {/* Accessible aux deux rôles (le technicien ne voit que ses tickets) */}
            <Route path="/" element={<Accueil />} />
            <Route path="/tickets" element={<ListeTickets />} />
            <Route path="/tickets/:id" element={<DetailTicket />} />
            <Route path="/tickets/:id/imprimer" element={<FicheTicket />} />
            <Route path="/kanban" element={<Kanban />} />

            {/* Réservé à l'administrateur */}
            <Route element={<RouteRole roles={["ADMIN"]} />}>
              <Route path="/tickets/nouveau" element={<FormTicket />} />
              <Route path="/tickets/:id/modifier" element={<FormTicket />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/appareils" element={<Appareils />} />
              <Route path="/pieces" element={<Pieces />} />
              <Route path="/techniciens" element={<Techniciens />} />
              <Route path="/utilisateurs" element={<Utilisateurs />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

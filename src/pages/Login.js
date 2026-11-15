import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Champ from "../components/Champ";
import Alerte from "../components/Alerte";
import { emailValide, obligatoire, nettoyerErreurs } from "../utils/validation";
import { messageErreur } from "../utils/erreurs";

// Page de connexion (cas d'utilisation "S'authentifier")
export default function Login() {
  const { utilisateur, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreurs, setErreurs] = useState({});
  const [erreurGlobale, setErreurGlobale] = useState("");
  const [envoi, setEnvoi] = useState(false);

  // Déjà connecté : pas besoin de revoir le formulaire
  if (utilisateur) return <Navigate to="/" replace />;

  async function soumettre(e) {
    e.preventDefault();
    const err = nettoyerErreurs({
      email: emailValide(email),
      motDePasse: obligatoire(motDePasse, "Le mot de passe"),
    });
    setErreurs(err);
    setErreurGlobale("");
    if (Object.keys(err).length > 0) return;

    setEnvoi(true);
    try {
      await login(email, motDePasse);
      navigate((location.state && location.state.depuis) || "/", { replace: true });
    } catch (ex) {
      setErreurGlobale(messageErreur(ex));
      setEnvoi(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-carte">
        <div className="login-logo">🛠️</div>
        <h1>RépaTrack</h1>
        <p className="login-sous-titre">Gestion de l'atelier de réparation</p>

        <form className="formulaire" onSubmit={soumettre} noValidate>
          <Alerte type="erreur">{erreurGlobale}</Alerte>
          <Champ libelle="Email" erreur={erreurs.email}>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@repatrack.ma" />
          </Champ>
          <Champ libelle="Mot de passe" erreur={erreurs.motDePasse}>
            <input type="password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
          </Champ>
          <button className="btn btn-grand" type="submit" disabled={envoi}>
            {envoi ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <div className="login-aide">
          <strong>Comptes de démonstration</strong>
          <div>Admin : admin@repatrack.ma / admin123</div>
          <div>Technicien : youssef@repatrack.ma / tech123</div>
        </div>
      </div>
    </div>
  );
}

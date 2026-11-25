import { useState } from "react";
import useFetch from "../hooks/useFetch";
import { useAuth } from "../context/AuthContext";
import { listerUtilisateurs, creerUtilisateur, modifierUtilisateur, supprimerUtilisateur } from "../services/utilisateurService";
import { listerTechniciens } from "../services/technicienService";
import Modal from "../components/Modal";
import Confirmation from "../components/Confirmation";
import Champ from "../components/Champ";
import Alerte from "../components/Alerte";
import { Chargement, Erreur, Vide } from "../components/Etats";
import { obligatoire, emailValide, nettoyerErreurs } from "../utils/validation";
import { messageErreur } from "../utils/erreurs";

const UTILISATEUR_VIDE = { nom: "", email: "", motDePasse: "", role: "TECHNICIEN", technicienId: "" };

// Gérer les utilisateurs (comptes de connexion) - administrateur
export default function Utilisateurs() {
  const { utilisateur: connecte } = useAuth();
  const { donnees: utilisateurs, chargement, erreur, recharger } = useFetch(listerUtilisateurs);
  const { donnees: techniciens } = useFetch(listerTechniciens);
  const [message, setMessage] = useState(null);
  const [formulaire, setFormulaire] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);

  async function confirmerSuppression() {
    try {
      if (aSupprimer.id === connecte.id) throw new Error("Vous ne pouvez pas supprimer votre propre compte.");
      await supprimerUtilisateur(aSupprimer.id);
      setMessage({ type: "succes", texte: "Utilisateur supprimé." });
      recharger();
    } catch (e) {
      setMessage({ type: "erreur", texte: messageErreur(e) });
    }
    setASupprimer(null);
  }

  function apresEnregistrement(texte) {
    setFormulaire(null);
    setMessage({ type: "succes", texte });
    recharger();
  }

  return (
    <div>
      <div className="entete-page">
        <h1>Utilisateurs</h1>
        <button className="btn" onClick={() => setFormulaire({ ...UTILISATEUR_VIDE })}>
          + Nouvel utilisateur
        </button>
      </div>

      <Alerte type={message && message.type} onFermer={() => setMessage(null)}>
        {message && message.texte}
      </Alerte>

      {chargement && <Chargement />}
      {erreur && <Erreur message={erreur} onReessayer={recharger} />}
      {utilisateurs && utilisateurs.length === 0 && <Vide message="Aucun utilisateur." />}
      {utilisateurs && utilisateurs.length > 0 && (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Technicien lié</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {utilisateurs.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.nom}</strong>
                  </td>
                  <td>{u.email}</td>
                  <td>
                    <span className={"badge " + (u.role === "ADMIN" ? "badge-diagnostic" : "badge-pret")}>
                      {u.role === "ADMIN" ? "Administrateur" : "Technicien"}
                    </span>
                  </td>
                  <td>{u.technicien ? u.technicien.nom : "-"}</td>
                  <td className="actions-ligne">
                    <button className="btn btn-petit btn-secondaire" onClick={() => setFormulaire({ ...u, technicien: undefined, motDePasse: "", technicienId: u.technicienId || "" })}>
                      Modifier
                    </button>
                    <button className="btn btn-petit btn-danger" onClick={() => setASupprimer(u)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formulaire && (
        <FormulaireUtilisateur
          utilisateur={formulaire}
          techniciens={techniciens || []}
          onFermer={() => setFormulaire(null)}
          onEnregistre={apresEnregistrement}
        />
      )}

      {aSupprimer && (
        <Confirmation
          message={`Voulez-vous vraiment supprimer le compte « ${aSupprimer.nom} » ?`}
          onConfirmer={confirmerSuppression}
          onAnnuler={() => setASupprimer(null)}
        />
      )}
    </div>
  );
}

function FormulaireUtilisateur({ utilisateur, techniciens, onFermer, onEnregistre }) {
  const [valeurs, setValeurs] = useState(utilisateur);
  const [erreurs, setErreurs] = useState({});
  const [erreurGlobale, setErreurGlobale] = useState("");
  const modification = !!utilisateur.id;

  const changer = (champ) => (e) => setValeurs({ ...valeurs, [champ]: e.target.value });

  async function soumettre(e) {
    e.preventDefault();
    const err = nettoyerErreurs({
      nom: obligatoire(valeurs.nom, "Le nom"),
      email: emailValide(valeurs.email),
      // Le mot de passe est obligatoire à la création ; en modification, vide = on garde l'ancien
      motDePasse:
        (!modification && obligatoire(valeurs.motDePasse, "Le mot de passe")) ||
        (valeurs.motDePasse && valeurs.motDePasse.length < 6 ? "Le mot de passe doit contenir au moins 6 caractères." : ""),
      technicienId: valeurs.role === "TECHNICIEN" ? obligatoire(valeurs.technicienId, "Le technicien lié") : "",
    });
    setErreurs(err);
    if (Object.keys(err).length > 0) return;

    const donnees = {
      nom: valeurs.nom.trim(),
      email: valeurs.email.trim(),
      motDePasse: valeurs.motDePasse,
      role: valeurs.role,
      technicienId: valeurs.role === "TECHNICIEN" ? Number(valeurs.technicienId) : null,
    };
    try {
      if (modification) await modifierUtilisateur(utilisateur.id, donnees);
      else await creerUtilisateur(donnees);
      onEnregistre(modification ? "Utilisateur modifié." : "Utilisateur ajouté.");
    } catch (ex) {
      setErreurGlobale(messageErreur(ex));
    }
  }

  return (
    <Modal titre={modification ? "Modifier l'utilisateur" : "Nouvel utilisateur"} onFermer={onFermer}>
      <form className="formulaire" onSubmit={soumettre} noValidate>
        <Alerte type="erreur">{erreurGlobale}</Alerte>
        <Champ libelle="Nom *" erreur={erreurs.nom}>
          <input value={valeurs.nom} onChange={changer("nom")} />
        </Champ>
        <Champ libelle="Email *" erreur={erreurs.email}>
          <input type="email" value={valeurs.email} onChange={changer("email")} />
        </Champ>
        <Champ libelle={modification ? "Nouveau mot de passe (vide = inchangé)" : "Mot de passe *"} erreur={erreurs.motDePasse}>
          <input type="password" autoComplete="new-password" value={valeurs.motDePasse} onChange={changer("motDePasse")} />
        </Champ>
        <Champ libelle="Rôle">
          <select value={valeurs.role} onChange={changer("role")}>
            <option value="TECHNICIEN">Technicien</option>
            <option value="ADMIN">Administrateur</option>
          </select>
        </Champ>
        {valeurs.role === "TECHNICIEN" && (
          <Champ libelle="Technicien lié *" erreur={erreurs.technicienId}>
            <select value={valeurs.technicienId} onChange={changer("technicienId")}>
              <option value="">-- Choisir un technicien --</option>
              {techniciens.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nom}
                </option>
              ))}
            </select>
          </Champ>
        )}
        <div className="modal-pied">
          <button type="button" className="btn btn-secondaire" onClick={onFermer}>
            Annuler
          </button>
          <button type="submit" className="btn">
            Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  );
}

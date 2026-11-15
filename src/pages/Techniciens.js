import { useState } from "react";
import useFetch from "../hooks/useFetch";
import { listerTechniciens, creerTechnicien, modifierTechnicien, supprimerTechnicien } from "../services/technicienService";
import { listerTickets } from "../services/ticketService";
import { estTermine } from "../utils/statuts";
import Modal from "../components/Modal";
import Confirmation from "../components/Confirmation";
import Champ from "../components/Champ";
import Alerte from "../components/Alerte";
import { Chargement, Erreur, Vide } from "../components/Etats";
import { obligatoire, nettoyerErreurs } from "../utils/validation";
import { messageErreur } from "../utils/erreurs";

// Gérer les techniciens (administrateur)
export default function Techniciens() {
  const { donnees: techniciens, chargement, erreur, recharger } = useFetch(listerTechniciens);
  const { donnees: tickets } = useFetch(listerTickets);
  const [message, setMessage] = useState(null);
  const [formulaire, setFormulaire] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);

  // Nombre de tickets en cours pour un technicien
  const ticketsEnCours = (id) => (tickets ? tickets.filter((t) => t.technicienId === id && !estTermine(t.statut)).length : 0);

  async function confirmerSuppression() {
    try {
      await supprimerTechnicien(aSupprimer.id);
      setMessage({ type: "succes", texte: "Technicien supprimé." });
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
        <h1>Techniciens</h1>
        <button className="btn" onClick={() => setFormulaire({ nom: "", specialite: "" })}>
          + Nouveau technicien
        </button>
      </div>

      <Alerte type={message && message.type} onFermer={() => setMessage(null)}>
        {message && message.texte}
      </Alerte>

      {chargement && <Chargement />}
      {erreur && <Erreur message={erreur} onReessayer={recharger} />}
      {techniciens && techniciens.length === 0 && <Vide message="Aucun technicien enregistré." />}
      {techniciens && techniciens.length > 0 && (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Spécialité</th>
                <th>Tickets en cours</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {techniciens.map((t) => (
                <tr key={t.id}>
                  <td>
                    <strong>{t.nom}</strong>
                  </td>
                  <td>{t.specialite}</td>
                  <td>{ticketsEnCours(t.id)}</td>
                  <td className="actions-ligne">
                    <button className="btn btn-petit btn-secondaire" onClick={() => setFormulaire({ ...t })}>
                      Modifier
                    </button>
                    <button className="btn btn-petit btn-danger" onClick={() => setASupprimer(t)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formulaire && <FormulaireTechnicien technicien={formulaire} onFermer={() => setFormulaire(null)} onEnregistre={apresEnregistrement} />}

      {aSupprimer && (
        <Confirmation
          message={`Voulez-vous vraiment supprimer le technicien « ${aSupprimer.nom} » ?`}
          onConfirmer={confirmerSuppression}
          onAnnuler={() => setASupprimer(null)}
        />
      )}
    </div>
  );
}

function FormulaireTechnicien({ technicien, onFermer, onEnregistre }) {
  const [valeurs, setValeurs] = useState(technicien);
  const [erreurs, setErreurs] = useState({});
  const [erreurGlobale, setErreurGlobale] = useState("");
  const modification = !!technicien.id;

  const changer = (champ) => (e) => setValeurs({ ...valeurs, [champ]: e.target.value });

  async function soumettre(e) {
    e.preventDefault();
    const err = nettoyerErreurs({
      nom: obligatoire(valeurs.nom, "Le nom"),
      specialite: obligatoire(valeurs.specialite, "La spécialité"),
    });
    setErreurs(err);
    if (Object.keys(err).length > 0) return;

    const donnees = { nom: valeurs.nom.trim(), specialite: valeurs.specialite.trim() };
    try {
      if (modification) await modifierTechnicien(technicien.id, donnees);
      else await creerTechnicien(donnees);
      onEnregistre(modification ? "Technicien modifié." : "Technicien ajouté.");
    } catch (ex) {
      setErreurGlobale(messageErreur(ex));
    }
  }

  return (
    <Modal titre={modification ? "Modifier le technicien" : "Nouveau technicien"} onFermer={onFermer}>
      <form className="formulaire" onSubmit={soumettre} noValidate>
        <Alerte type="erreur">{erreurGlobale}</Alerte>
        <Champ libelle="Nom complet *" erreur={erreurs.nom}>
          <input value={valeurs.nom} onChange={changer("nom")} />
        </Champ>
        <Champ libelle="Spécialité *" erreur={erreurs.specialite}>
          <input value={valeurs.specialite} onChange={changer("specialite")} placeholder="Écrans, batteries..." />
        </Champ>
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

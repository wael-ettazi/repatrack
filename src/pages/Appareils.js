import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";
import { listerAppareils, creerAppareil, modifierAppareil, supprimerAppareil } from "../services/appareilService";
import { listerClients } from "../services/clientService";
import Modal from "../components/Modal";
import Confirmation from "../components/Confirmation";
import Champ from "../components/Champ";
import Alerte from "../components/Alerte";
import { Chargement, Erreur, Vide } from "../components/Etats";
import { obligatoire, nettoyerErreurs } from "../utils/validation";
import { messageErreur } from "../utils/erreurs";

const APPAREIL_VIDE = { clientId: "", type: "Smartphone", marque: "", modele: "", numeroSerie: "" };
const TYPES = ["Smartphone", "Tablette", "Autre"];

// Gérer les appareils : chaque appareil appartient à un client
export default function Appareils() {
  const { donnees: appareils, chargement, erreur, recharger } = useFetch(listerAppareils);
  const { donnees: clients } = useFetch(listerClients);
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState(null);
  const [formulaire, setFormulaire] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);

  const filtres = useMemo(() => {
    if (!appareils) return [];
    const q = recherche.trim().toLowerCase();
    return appareils.filter((a) =>
      [a.marque, a.modele, a.numeroSerie, a.client ? a.client.nom : ""].some((v) => v.toLowerCase().includes(q)),
    );
  }, [appareils, recherche]);

  async function confirmerSuppression() {
    try {
      await supprimerAppareil(aSupprimer.id);
      setMessage({ type: "succes", texte: "Appareil supprimé." });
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
        <h1>Appareils</h1>
        <button className="btn" onClick={() => setFormulaire({ ...APPAREIL_VIDE })}>
          + Nouvel appareil
        </button>
      </div>

      <Alerte type={message && message.type} onFermer={() => setMessage(null)}>
        {message && message.texte}
      </Alerte>

      <div className="barre-outils">
        <input
          type="search"
          placeholder="Rechercher (marque, modèle, n° de série, client)..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
      </div>

      {chargement && <Chargement />}
      {erreur && <Erreur message={erreur} onReessayer={recharger} />}
      {appareils && filtres.length === 0 && <Vide message="Aucun appareil trouvé." />}
      {appareils && filtres.length > 0 && (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Appareil</th>
                <th>Type</th>
                <th>N° de série</th>
                <th>Client</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtres.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>
                      {a.marque} {a.modele}
                    </strong>
                  </td>
                  <td>{a.type}</td>
                  <td>{a.numeroSerie}</td>
                  <td>{a.client ? a.client.nom : "-"}</td>
                  <td className="actions-ligne">
                    <Link className="btn btn-petit" to={`/tickets/nouveau?appareilId=${a.id}`}>
                      Créer un ticket
                    </Link>
                    <button className="btn btn-petit btn-secondaire" onClick={() => setFormulaire({ ...a, client: undefined })}>
                      Modifier
                    </button>
                    <button className="btn btn-petit btn-danger" onClick={() => setASupprimer(a)}>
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
        <FormulaireAppareil
          appareil={formulaire}
          clients={clients || []}
          onFermer={() => setFormulaire(null)}
          onEnregistre={apresEnregistrement}
        />
      )}

      {aSupprimer && (
        <Confirmation
          message={`Voulez-vous vraiment supprimer l'appareil « ${aSupprimer.marque} ${aSupprimer.modele} » ?`}
          onConfirmer={confirmerSuppression}
          onAnnuler={() => setASupprimer(null)}
        />
      )}
    </div>
  );
}

function FormulaireAppareil({ appareil, clients, onFermer, onEnregistre }) {
  const [valeurs, setValeurs] = useState(appareil);
  const [erreurs, setErreurs] = useState({});
  const [erreurGlobale, setErreurGlobale] = useState("");
  const modification = !!appareil.id;

  const changer = (champ) => (e) => setValeurs({ ...valeurs, [champ]: e.target.value });

  async function soumettre(e) {
    e.preventDefault();
    const err = nettoyerErreurs({
      clientId: obligatoire(valeurs.clientId, "Le client"),
      marque: obligatoire(valeurs.marque, "La marque"),
      modele: obligatoire(valeurs.modele, "Le modèle"),
      numeroSerie: obligatoire(valeurs.numeroSerie, "Le numéro de série"),
    });
    setErreurs(err);
    if (Object.keys(err).length > 0) return;

    const donnees = {
      clientId: Number(valeurs.clientId),
      type: valeurs.type,
      marque: valeurs.marque.trim(),
      modele: valeurs.modele.trim(),
      numeroSerie: valeurs.numeroSerie.trim(),
    };
    try {
      if (modification) await modifierAppareil(appareil.id, donnees);
      else await creerAppareil(donnees);
      onEnregistre(modification ? "Appareil modifié." : "Appareil ajouté.");
    } catch (ex) {
      setErreurGlobale(messageErreur(ex));
    }
  }

  return (
    <Modal titre={modification ? "Modifier l'appareil" : "Nouvel appareil"} onFermer={onFermer}>
      <form className="formulaire" onSubmit={soumettre} noValidate>
        <Alerte type="erreur">{erreurGlobale}</Alerte>
        <Champ libelle="Client *" erreur={erreurs.clientId}>
          <select value={valeurs.clientId} onChange={changer("clientId")}>
            <option value="">-- Choisir un client --</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nom}
              </option>
            ))}
          </select>
        </Champ>
        <Champ libelle="Type">
          <select value={valeurs.type} onChange={changer("type")}>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Champ>
        <div className="grille-formulaire">
          <Champ libelle="Marque *" erreur={erreurs.marque}>
            <input value={valeurs.marque} onChange={changer("marque")} placeholder="Samsung" />
          </Champ>
          <Champ libelle="Modèle *" erreur={erreurs.modele}>
            <input value={valeurs.modele} onChange={changer("modele")} placeholder="Galaxy A52" />
          </Champ>
        </div>
        <Champ libelle="Numéro de série *" erreur={erreurs.numeroSerie}>
          <input value={valeurs.numeroSerie} onChange={changer("numeroSerie")} />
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

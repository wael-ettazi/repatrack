import { useState, useMemo } from "react";
import useFetch from "../hooks/useFetch";
import { listerClients, creerClient, modifierClient, supprimerClient } from "../services/clientService";
import { listerAppareils } from "../services/appareilService";
import Modal from "../components/Modal";
import Confirmation from "../components/Confirmation";
import Champ from "../components/Champ";
import Alerte from "../components/Alerte";
import { Chargement, Erreur, Vide } from "../components/Etats";
import { obligatoire, emailValide, telephoneValide, nettoyerErreurs } from "../utils/validation";
import { messageErreur } from "../utils/erreurs";

const CLIENT_VIDE = { nom: "", telephone: "", email: "", notes: "" };

// Gérer les clients : liste + recherche + ajout / modification / suppression
export default function Clients() {
  const { donnees: clients, chargement, erreur, recharger } = useFetch(listerClients);
  const { donnees: appareils, recharger: rechargerAppareils } = useFetch(listerAppareils);
  const [recherche, setRecherche] = useState("");
  const [message, setMessage] = useState(null); // { type, texte }
  const [formulaire, setFormulaire] = useState(null); // client en cours d'édition
  const [aSupprimer, setASupprimer] = useState(null);

  const clientsFiltres = useMemo(() => {
    if (!clients) return [];
    const q = recherche.trim().toLowerCase();
    return clients.filter((c) => [c.nom, c.telephone, c.email].some((v) => v.toLowerCase().includes(q)));
  }, [clients, recherche]);

  function nbAppareils(clientId) {
    return appareils ? appareils.filter((a) => a.clientId === clientId).length : 0;
  }

  async function confirmerSuppression() {
    try {
      await supprimerClient(aSupprimer.id);
      setMessage({ type: "succes", texte: "Client supprimé." });
      recharger();
    } catch (e) {
      setMessage({ type: "erreur", texte: messageErreur(e) });
    }
    setASupprimer(null);
  }

  async function apresEnregistrement(texte) {
    setFormulaire(null);
    setMessage({ type: "succes", texte });
    recharger();
    rechargerAppareils();
  }

  return (
    <div>
      <div className="entete-page">
        <h1>Clients</h1>
        <button className="btn" onClick={() => setFormulaire({ ...CLIENT_VIDE })}>
          + Nouveau client
        </button>
      </div>

      <Alerte type={message && message.type} onFermer={() => setMessage(null)}>
        {message && message.texte}
      </Alerte>

      <div className="barre-outils">
        <input
          type="search"
          placeholder="Rechercher (nom, téléphone, email)..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
      </div>

      {chargement && <Chargement />}
      {erreur && <Erreur message={erreur} onReessayer={recharger} />}
      {clients && clientsFiltres.length === 0 && <Vide message="Aucun client trouvé." />}
      {clients && clientsFiltres.length > 0 && (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Téléphone</th>
                <th>Email</th>
                <th>Appareils</th>
                <th>Notes</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {clientsFiltres.map((c) => (
                <tr key={c.id}>
                  <td>
                    <strong>{c.nom}</strong>
                  </td>
                  <td>{c.telephone}</td>
                  <td>{c.email}</td>
                  <td>{nbAppareils(c.id)}</td>
                  <td className="texte-doux">{c.notes || "-"}</td>
                  <td className="actions-ligne">
                    <button className="btn btn-petit btn-secondaire" onClick={() => setFormulaire({ ...c })}>
                      Modifier
                    </button>
                    <button className="btn btn-petit btn-danger" onClick={() => setASupprimer(c)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formulaire && <FormulaireClient client={formulaire} onFermer={() => setFormulaire(null)} onEnregistre={apresEnregistrement} />}

      {aSupprimer && (
        <Confirmation
          message={`Voulez-vous vraiment supprimer le client « ${aSupprimer.nom} » ? Cette action est définitive.`}
          onConfirmer={confirmerSuppression}
          onAnnuler={() => setASupprimer(null)}
        />
      )}
    </div>
  );
}

function FormulaireClient({ client, onFermer, onEnregistre }) {
  const [valeurs, setValeurs] = useState(client);
  const [erreurs, setErreurs] = useState({});
  const [erreurGlobale, setErreurGlobale] = useState("");
  const modification = !!client.id;

  const changer = (champ) => (e) => setValeurs({ ...valeurs, [champ]: e.target.value });

  async function soumettre(e) {
    e.preventDefault();
    const err = nettoyerErreurs({
      nom: obligatoire(valeurs.nom, "Le nom"),
      telephone: telephoneValide(valeurs.telephone),
      email: emailValide(valeurs.email),
    });
    setErreurs(err);
    if (Object.keys(err).length > 0) return;

    const donnees = {
      nom: valeurs.nom.trim(),
      telephone: valeurs.telephone.trim(),
      email: valeurs.email.trim(),
      notes: valeurs.notes.trim(),
    };
    try {
      if (modification) await modifierClient(client.id, donnees);
      else await creerClient(donnees);
      onEnregistre(modification ? "Client modifié." : "Client ajouté.");
    } catch (ex) {
      setErreurGlobale(messageErreur(ex));
    }
  }

  return (
    <Modal titre={modification ? "Modifier le client" : "Nouveau client"} onFermer={onFermer}>
      <form className="formulaire" onSubmit={soumettre} noValidate>
        <Alerte type="erreur">{erreurGlobale}</Alerte>
        <Champ libelle="Nom complet *" erreur={erreurs.nom}>
          <input value={valeurs.nom} onChange={changer("nom")} />
        </Champ>
        <Champ libelle="Téléphone *" erreur={erreurs.telephone}>
          <input value={valeurs.telephone} onChange={changer("telephone")} placeholder="0612345678" />
        </Champ>
        <Champ libelle="Email *" erreur={erreurs.email}>
          <input type="email" value={valeurs.email} onChange={changer("email")} />
        </Champ>
        <Champ libelle="Notes">
          <textarea rows="3" value={valeurs.notes} onChange={changer("notes")} />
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

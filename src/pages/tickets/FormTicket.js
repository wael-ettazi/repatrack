import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { obtenirTicket, creerTicket, modifierTicket } from "../../services/ticketService";
import { listerAppareils } from "../../services/appareilService";
import { listerTechniciens } from "../../services/technicienService";
import { PRIORITES, LIBELLES_PRIORITE, estTermine } from "../../utils/statuts";
import { obligatoire, nombrePositif, nettoyerErreurs } from "../../utils/validation";
import { messageErreur } from "../../utils/erreurs";
import Champ from "../../components/Champ";
import Alerte from "../../components/Alerte";
import { Chargement, Erreur } from "../../components/Etats";

// Formulaire de création / modification d'un ticket (administrateur)
export default function FormTicket() {
  const { id } = useParams(); // présent seulement en modification
  const [parametres] = useSearchParams();
  const navigate = useNavigate();
  const modification = !!id;

  const { donnees: appareils, erreur: erreurAppareils } = useFetch(listerAppareils);
  const { donnees: techniciens } = useFetch(listerTechniciens);
  const { donnees: ticket, erreur: erreurTicket } = useFetch(() => (modification ? obtenirTicket(id) : Promise.resolve(null)), [id]);

  const [valeurs, setValeurs] = useState({
    appareilId: parametres.get("appareilId") || "",
    technicienId: "",
    probleme: "",
    priorite: "NORMALE",
    coutEstime: "0",
    mainDoeuvre: "0",
  });
  const [erreurs, setErreurs] = useState({});
  const [erreurGlobale, setErreurGlobale] = useState("");
  const [envoi, setEnvoi] = useState(false);

  // En modification : remplir le formulaire avec le ticket chargé
  useEffect(() => {
    if (ticket) {
      setValeurs({
        appareilId: String(ticket.appareilId),
        technicienId: ticket.technicienId ? String(ticket.technicienId) : "",
        probleme: ticket.probleme,
        priorite: ticket.priorite,
        coutEstime: String(ticket.coutEstime),
        mainDoeuvre: String(ticket.mainDoeuvre),
      });
    }
  }, [ticket]);

  const changer = (champ) => (e) => setValeurs({ ...valeurs, [champ]: e.target.value });

  async function soumettre(e) {
    e.preventDefault();
    const err = nettoyerErreurs({
      appareilId: obligatoire(valeurs.appareilId, "L'appareil"),
      probleme: obligatoire(valeurs.probleme, "La description du problème"),
      coutEstime: nombrePositif(valeurs.coutEstime, "Le coût estimé"),
      mainDoeuvre: nombrePositif(valeurs.mainDoeuvre, "La main d'oeuvre"),
    });
    setErreurs(err);
    if (Object.keys(err).length > 0) return;

    setEnvoi(true);
    try {
      const enregistre = modification ? await modifierTicket(id, valeurs) : await creerTicket(valeurs);
      navigate(`/tickets/${enregistre.id}`);
    } catch (ex) {
      setErreurGlobale(messageErreur(ex));
      setEnvoi(false);
    }
  }

  if (erreurAppareils || erreurTicket) return <Erreur message={erreurAppareils || erreurTicket} />;
  if (!appareils || !techniciens || (modification && !ticket)) return <Chargement />;
  if (modification && estTermine(ticket.statut)) {
    return <Alerte type="avertissement">Ce ticket est terminé : il ne peut plus être modifié.</Alerte>;
  }

  return (
    <div>
      <div className="entete-page">
        <h1>{modification ? `Modifier le ticket #${id}` : "Nouveau ticket"}</h1>
      </div>

      <div className="carte carte-formulaire">
        <form className="formulaire" onSubmit={soumettre} noValidate>
          <Alerte type="erreur">{erreurGlobale}</Alerte>

          <Champ libelle="Appareil (et client) *" erreur={erreurs.appareilId}>
            <select value={valeurs.appareilId} onChange={changer("appareilId")}>
              <option value="">-- Choisir un appareil --</option>
              {appareils.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.client ? a.client.nom : "?"} — {a.marque} {a.modele}
                </option>
              ))}
            </select>
          </Champ>

          <Champ libelle="Description du problème *" erreur={erreurs.probleme}>
            <textarea rows="3" value={valeurs.probleme} onChange={changer("probleme")} />
          </Champ>

          <div className="grille-formulaire">
            <Champ libelle="Priorité">
              <select value={valeurs.priorite} onChange={changer("priorite")}>
                {PRIORITES.map((p) => (
                  <option key={p} value={p}>
                    {LIBELLES_PRIORITE[p]}
                  </option>
                ))}
              </select>
            </Champ>
            <Champ libelle="Technicien (facultatif)">
              <select value={valeurs.technicienId} onChange={changer("technicienId")}>
                <option value="">Non assigné</option>
                {techniciens.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nom}
                  </option>
                ))}
              </select>
            </Champ>
          </div>

          <div className="grille-formulaire">
            <Champ libelle="Coût estimé (DH) *" erreur={erreurs.coutEstime}>
              <input type="number" min="0" step="0.01" value={valeurs.coutEstime} onChange={changer("coutEstime")} />
            </Champ>
            <Champ libelle="Main d'oeuvre (DH) *" erreur={erreurs.mainDoeuvre}>
              <input type="number" min="0" step="0.01" value={valeurs.mainDoeuvre} onChange={changer("mainDoeuvre")} />
            </Champ>
          </div>

          <div className="actions-formulaire">
            <Link className="btn btn-secondaire" to={modification ? `/tickets/${id}` : "/tickets"}>
              Annuler
            </Link>
            <button className="btn" type="submit" disabled={envoi}>
              {envoi ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import {
  obtenirTicket,
  supprimerTicket,
  assignerTicket,
  changerStatut,
  definirCoutFinal,
  ajouterPiece,
  retirerPiece,
  calculerCout,
} from "../../services/ticketService";
import { listerPieces, estStockBas } from "../../services/pieceService";
import { listerTechniciens } from "../../services/technicienService";
import { STATUTS, LIBELLES_STATUT, transitionsPossibles, estTermine } from "../../utils/statuts";
import { formaterDateHeure, formaterMontant } from "../../utils/format";
import { nombrePositif } from "../../utils/validation";
import { messageErreur } from "../../utils/erreurs";
import { BadgeStatut, BadgePriorite } from "../../components/Badges";
import Alerte from "../../components/Alerte";
import Confirmation from "../../components/Confirmation";
import { Chargement, Erreur, Vide } from "../../components/Etats";

// Fiche détaillée d'un ticket : infos, workflow des statuts, pièces, coût, historique
export default function DetailTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { utilisateur, estAdmin } = useAuth();

  const { donnees: ticket, chargement, erreur, recharger } = useFetch(() => obtenirTicket(id), [id]);
  const { donnees: pieces, recharger: rechargerPieces } = useFetch(listerPieces);
  const { donnees: techniciens } = useFetch(listerTechniciens);

  const [message, setMessage] = useState(null);
  const [pieceId, setPieceId] = useState("");
  const [quantite, setQuantite] = useState("1");
  const [coutFinal, setCoutFinal] = useState(null); // null = valeur du ticket
  const [aSupprimer, setASupprimer] = useState(false);
  const [aAnnuler, setAAnnuler] = useState(false);

  if (chargement) return <Chargement />;
  if (erreur) return <Erreur message={erreur} onReessayer={recharger} />;
  if (!ticket) return null;

  // Règle de rôle : un technicien n'accède qu'à ses tickets
  if (!estAdmin && ticket.technicienId !== utilisateur.technicienId) {
    return <Alerte type="erreur">Ce ticket ne vous est pas assigné.</Alerte>;
  }

  const termine = estTermine(ticket.statut);
  const coutTotal = calculerCout(ticket.lignes, ticket.mainDoeuvre);
  const coutPieces = coutTotal - Number(ticket.mainDoeuvre);
  const valeurCoutFinal = coutFinal !== null ? coutFinal : ticket.coutFinal !== null ? String(ticket.coutFinal) : "";

  // Exécute une action, affiche le résultat et recharge les données
  async function executer(action, texteSucces) {
    try {
      const retour = await action();
      setMessage({ type: "succes", texte: texteSucces });
      await recharger();
      await rechargerPieces();
      return retour;
    } catch (e) {
      setMessage({ type: "erreur", texte: messageErreur(e) });
    }
  }

  async function surChangementStatut(nouveau) {
    await executer(() => changerStatut(ticket.id, nouveau), `Statut modifié : ${LIBELLES_STATUT[nouveau]}.`);
  }

  async function surAjoutPiece(e) {
    e.preventDefault();
    if (!pieceId) return setMessage({ type: "erreur", texte: "Choisissez une pièce." });
    const erreurQte = nombrePositif(quantite, "La quantité", { entier: true, minimum: 1 });
    if (erreurQte) return setMessage({ type: "erreur", texte: erreurQte });

    try {
      const pieceMaj = await ajouterPiece(ticket.id, pieceId, quantite);
      // Alerte de stock bas (<<extend>>)
      if (estStockBas(pieceMaj)) {
        setMessage({
          type: "avertissement",
          texte: `Pièce ajoutée. Attention : stock bas pour « ${pieceMaj.nom} » (reste ${pieceMaj.stock}, seuil ${pieceMaj.seuilAlerte}).`,
        });
      } else {
        setMessage({ type: "succes", texte: "Pièce ajoutée au ticket, stock mis à jour." });
      }
      setPieceId("");
      setQuantite("1");
      await recharger();
      await rechargerPieces();
    } catch (ex) {
      setMessage({ type: "erreur", texte: messageErreur(ex) });
    }
  }

  async function enregistrerCoutFinal() {
    const erreurCout = nombrePositif(valeurCoutFinal, "Le coût final");
    if (erreurCout) return setMessage({ type: "erreur", texte: erreurCout });
    await executer(() => definirCoutFinal(ticket.id, valeurCoutFinal), "Coût final enregistré.");
    setCoutFinal(null);
  }

  async function confirmerSuppression() {
    try {
      await supprimerTicket(ticket.id);
      navigate("/tickets");
    } catch (e) {
      setMessage({ type: "erreur", texte: messageErreur(e) });
      setASupprimer(false);
    }
  }

  const suivants = transitionsPossibles(ticket.statut);

  return (
    <div>
      <div className="entete-page">
        <div>
          <Link to="/tickets" className="lien-retour">
            ← Retour aux tickets
          </Link>
          <h1>
            Ticket #{ticket.id} <BadgeStatut statut={ticket.statut} /> <BadgePriorite priorite={ticket.priorite} />
          </h1>
        </div>
        <div className="actions-ligne">
          <Link className="btn btn-secondaire" to={`/tickets/${ticket.id}/imprimer`}>
            🖨️ Imprimer la fiche
          </Link>
          {estAdmin && !termine && (
            <Link className="btn btn-secondaire" to={`/tickets/${ticket.id}/modifier`}>
              Modifier
            </Link>
          )}
          {estAdmin && (
            <button className="btn btn-danger" onClick={() => setASupprimer(true)}>
              Supprimer
            </button>
          )}
        </div>
      </div>

      <Alerte type={message && message.type} onFermer={() => setMessage(null)}>
        {message && message.texte}
      </Alerte>

      {/* Frise des étapes du workflow */}
      <div className="carte">
        <div className="etapes">
          {STATUTS.filter((s) => s !== "ANNULE").map((s) => {
            const indexCourant = STATUTS.indexOf(ticket.statut);
            const classe = ticket.statut === s ? "etape etape-courante" : STATUTS.indexOf(s) < indexCourant && ticket.statut !== "ANNULE" ? "etape etape-faite" : "etape";
            return (
              <div key={s} className={classe}>
                {LIBELLES_STATUT[s]}
              </div>
            );
          })}
        </div>
        {ticket.statut === "ANNULE" && <p className="texte-erreur">Ce ticket a été annulé.</p>}
        {suivants.length > 0 && (
          <div className="actions-ligne actions-statut">
            <span className="texte-doux">Passer à :</span>
            {suivants.map((s) =>
              s === "ANNULE" ? (
                <button key={s} className="btn btn-petit btn-danger" onClick={() => setAAnnuler(true)}>
                  Annuler le ticket
                </button>
              ) : (
                <button key={s} className="btn btn-petit" onClick={() => surChangementStatut(s)}>
                  {LIBELLES_STATUT[s]}
                </button>
              ),
            )}
          </div>
        )}
      </div>

      <div className="grille-2">
        <div className="carte">
          <h2>Client et appareil</h2>
          <dl className="liste-infos">
            <dt>Client</dt>
            <dd>{ticket.client ? ticket.client.nom : "-"}</dd>
            <dt>Téléphone</dt>
            <dd>{ticket.client ? ticket.client.telephone : "-"}</dd>
            <dt>Appareil</dt>
            <dd>
              {ticket.appareil.marque} {ticket.appareil.modele} ({ticket.appareil.type})
            </dd>
            <dt>N° de série</dt>
            <dd>{ticket.appareil.numeroSerie}</dd>
          </dl>
        </div>

        <div className="carte">
          <h2>Intervention</h2>
          <dl className="liste-infos">
            <dt>Problème</dt>
            <dd>{ticket.probleme}</dd>
            <dt>Créé le</dt>
            <dd>{formaterDateHeure(ticket.dateCreation)}</dd>
            <dt>Livré le</dt>
            <dd>{formaterDateHeure(ticket.dateLivraison)}</dd>
            <dt>Technicien</dt>
            <dd>
              {estAdmin && !termine ? (
                <select
                  value={ticket.technicienId || ""}
                  onChange={(e) => executer(() => assignerTicket(ticket.id, e.target.value), "Ticket assigné.")}
                >
                  <option value="">Non assigné</option>
                  {(techniciens || []).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nom}
                    </option>
                  ))}
                </select>
              ) : ticket.technicien ? (
                ticket.technicien.nom
              ) : (
                "Non assigné"
              )}
            </dd>
          </dl>
        </div>
      </div>

      {/* Pièces utilisées et coût */}
      <div className="carte">
        <h2>Pièces utilisées</h2>
        {ticket.lignes.length === 0 ? (
          <Vide message="Aucune pièce utilisée pour ce ticket." />
        ) : (
          <div className="tableau-conteneur">
            <table className="tableau">
              <thead>
                <tr>
                  <th>Pièce</th>
                  <th>Quantité</th>
                  <th>Prix unitaire</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {ticket.lignes.map((l) => (
                  <tr key={l.id}>
                    <td>{l.piece.nom}</td>
                    <td>{l.quantite}</td>
                    <td>{formaterMontant(l.piece.prixUnitaire)}</td>
                    <td>{formaterMontant(l.quantite * l.piece.prixUnitaire)}</td>
                    <td className="actions-ligne">
                      {!termine && (
                        <button
                          className="btn btn-petit btn-secondaire"
                          onClick={() => executer(() => retirerPiece(l.id), "Pièce retirée, stock remis à jour.")}
                        >
                          Retirer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!termine && (
          <form className="formulaire-ligne" onSubmit={surAjoutPiece}>
            <select value={pieceId} onChange={(e) => setPieceId(e.target.value)}>
              <option value="">-- Ajouter une pièce --</option>
              {(pieces || []).map((p) => (
                <option key={p.id} value={p.id} disabled={p.stock === 0}>
                  {p.nom} (stock : {p.stock})
                </option>
              ))}
            </select>
            <input type="number" min="1" value={quantite} onChange={(e) => setQuantite(e.target.value)} className="champ-court" />
            <button className="btn" type="submit">
              Ajouter
            </button>
          </form>
        )}

        <div className="recap-cout">
          <div>
            <span>Pièces</span>
            <strong>{formaterMontant(coutPieces)}</strong>
          </div>
          <div>
            <span>Main d'oeuvre</span>
            <strong>{formaterMontant(ticket.mainDoeuvre)}</strong>
          </div>
          <div className="recap-total">
            <span>Coût total calculé</span>
            <strong>{formaterMontant(coutTotal)}</strong>
          </div>
          <div>
            <span>Coût estimé (devis)</span>
            <strong>{formaterMontant(ticket.coutEstime)}</strong>
          </div>
        </div>

        <div className="cout-final">
          <label>Coût final facturé (DH)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={valeurCoutFinal}
            disabled={ticket.statut === "LIVRE" || ticket.statut === "ANNULE"}
            onChange={(e) => setCoutFinal(e.target.value)}
          />
          {!termine && (
            <>
              <button className="btn btn-secondaire" type="button" onClick={() => setCoutFinal(String(coutTotal))}>
                Utiliser le coût total
              </button>
              <button className="btn" type="button" onClick={enregistrerCoutFinal}>
                Enregistrer
              </button>
            </>
          )}
        </div>
      </div>

      {/* Historique des statuts */}
      <div className="carte">
        <h2>Historique des statuts</h2>
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Date</th>
                <th>Ancien statut</th>
                <th>Nouveau statut</th>
              </tr>
            </thead>
            <tbody>
              {ticket.historique.map((h) => (
                <tr key={h.id}>
                  <td>{formaterDateHeure(h.dateChangement)}</td>
                  <td>{h.ancienStatut ? <BadgeStatut statut={h.ancienStatut} /> : <span className="texte-doux">Création</span>}</td>
                  <td>
                    <BadgeStatut statut={h.nouveauStatut} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {aSupprimer && (
        <Confirmation
          message={`Voulez-vous vraiment supprimer le ticket #${ticket.id} ? Son historique sera supprimé et les pièces utilisées seront remises en stock.`}
          onConfirmer={confirmerSuppression}
          onAnnuler={() => setASupprimer(false)}
        />
      )}
      {aAnnuler && (
        <Confirmation
          titre="Annuler le ticket"
          texteBouton="Annuler le ticket"
          message="Voulez-vous vraiment annuler ce ticket ? Cette action est définitive."
          onConfirmer={() => {
            setAAnnuler(false);
            surChangementStatut("ANNULE");
          }}
          onAnnuler={() => setAAnnuler(false)}
        />
      )}
    </div>
  );
}

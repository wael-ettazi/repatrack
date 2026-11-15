import { useParams, Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import { obtenirTicket, calculerCout } from "../../services/ticketService";
import { LIBELLES_STATUT, LIBELLES_PRIORITE } from "../../utils/statuts";
import { formaterDateHeure, formaterMontant } from "../../utils/format";
import Alerte from "../../components/Alerte";
import { Chargement, Erreur } from "../../components/Etats";

// Fiche du ticket imprimable (cas d'utilisation "Imprimer la fiche du ticket")
// Les éléments de classe "no-print" sont masqués à l'impression (voir global.css, @media print).
export default function FicheTicket() {
  const { id } = useParams();
  const { utilisateur, estAdmin } = useAuth();
  const { donnees: ticket, chargement, erreur, recharger } = useFetch(() => obtenirTicket(id), [id]);

  if (chargement) return <Chargement />;
  if (erreur) return <Erreur message={erreur} onReessayer={recharger} />;
  if (!estAdmin && ticket.technicienId !== utilisateur.technicienId) {
    return <Alerte type="erreur">Ce ticket ne vous est pas assigné.</Alerte>;
  }

  const coutTotal = calculerCout(ticket.lignes, ticket.mainDoeuvre);

  return (
    <div>
      <div className="entete-page no-print">
        <Link to={`/tickets/${ticket.id}`} className="btn btn-secondaire">
          ← Retour au ticket
        </Link>
        <button className="btn" onClick={() => window.print()}>
          🖨️ Imprimer
        </button>
      </div>

      <div className="fiche">
        <div className="fiche-entete">
          <div>
            <div className="fiche-marque">🛠️ RépaTrack</div>
            <div className="texte-doux">Atelier de réparation de téléphones</div>
          </div>
          <div className="fiche-numero">
            <strong>FICHE DE RÉPARATION</strong>
            <div>Ticket n° {ticket.id}</div>
            <div>{formaterDateHeure(ticket.dateCreation)}</div>
          </div>
        </div>

        <div className="fiche-bloc">
          <h2>Client</h2>
          <p>
            {ticket.client.nom} — Tél : {ticket.client.telephone}
          </p>
        </div>

        <div className="fiche-bloc">
          <h2>Appareil</h2>
          <p>
            {ticket.appareil.marque} {ticket.appareil.modele} ({ticket.appareil.type}) — N° de série : {ticket.appareil.numeroSerie}
          </p>
        </div>

        <div className="fiche-bloc">
          <h2>Intervention</h2>
          <p>
            <strong>Problème déclaré :</strong> {ticket.probleme}
          </p>
          <p>
            <strong>Statut :</strong> {LIBELLES_STATUT[ticket.statut]} — <strong>Priorité :</strong> {LIBELLES_PRIORITE[ticket.priorite]}
          </p>
          <p>
            <strong>Technicien :</strong> {ticket.technicien ? ticket.technicien.nom : "Non assigné"}
          </p>
        </div>

        <div className="fiche-bloc">
          <h2>Détail du coût</h2>
          <table className="tableau">
            <thead>
              <tr>
                <th>Désignation</th>
                <th>Qté</th>
                <th>Prix unitaire</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {ticket.lignes.map((l) => (
                <tr key={l.id}>
                  <td>{l.piece.nom}</td>
                  <td>{l.quantite}</td>
                  <td>{formaterMontant(l.piece.prixUnitaire)}</td>
                  <td>{formaterMontant(l.quantite * l.piece.prixUnitaire)}</td>
                </tr>
              ))}
              <tr>
                <td colSpan="3">Main d'oeuvre</td>
                <td>{formaterMontant(ticket.mainDoeuvre)}</td>
              </tr>
              <tr className="fiche-total">
                <td colSpan="3">Coût total</td>
                <td>{formaterMontant(coutTotal)}</td>
              </tr>
              {ticket.coutFinal !== null && (
                <tr className="fiche-total">
                  <td colSpan="3">Coût final facturé</td>
                  <td>{formaterMontant(ticket.coutFinal)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="fiche-signatures">
          <div>Signature du client</div>
          <div>Cachet de l'atelier</div>
        </div>
      </div>
    </div>
  );
}

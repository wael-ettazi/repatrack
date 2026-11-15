import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import { listerTickets, changerStatut } from "../../services/ticketService";
import { STATUTS, LIBELLES_STATUT, transitionsPossibles } from "../../utils/statuts";
import { messageErreur } from "../../utils/erreurs";
import { BadgePriorite } from "../../components/Badges";
import Alerte from "../../components/Alerte";
import { Chargement, Erreur } from "../../components/Etats";

// Tableau Kanban : une colonne par statut. Glisser une carte dans une autre colonne change son statut
// (API HTML5 drag and drop). Un menu "Déplacer vers" est aussi disponible sur chaque carte.
export default function Kanban() {
  const { utilisateur, estAdmin } = useAuth();
  const { donnees: tickets, chargement, erreur, recharger } = useFetch(listerTickets);
  const [message, setMessage] = useState(null);
  const [colonneSurvolee, setColonneSurvolee] = useState(null);

  async function deplacer(ticketId, nouveauStatut) {
    try {
      await changerStatut(ticketId, nouveauStatut);
      setMessage({ type: "succes", texte: `Ticket #${ticketId} déplacé vers « ${LIBELLES_STATUT[nouveauStatut]} ».` });
      recharger();
    } catch (e) {
      setMessage({ type: "erreur", texte: messageErreur(e) });
    }
  }

  function surDepot(e, statut) {
    e.preventDefault();
    setColonneSurvolee(null);
    const ticketId = e.dataTransfer.getData("text/plain");
    const ticket = tickets.find((t) => String(t.id) === ticketId);
    if (ticket && ticket.statut !== statut) deplacer(ticket.id, statut);
  }

  if (chargement) return <Chargement />;
  if (erreur) return <Erreur message={erreur} onReessayer={recharger} />;

  // Un technicien ne voit que ses tickets
  const visibles = estAdmin ? tickets : tickets.filter((t) => t.technicienId === utilisateur.technicienId);

  return (
    <div>
      <div className="entete-page">
        <h1>Tableau Kanban</h1>
      </div>
      <p className="texte-doux">Glissez une carte vers une autre colonne pour changer son statut.</p>

      <Alerte type={message && message.type} onFermer={() => setMessage(null)}>
        {message && message.texte}
      </Alerte>

      <div className="kanban">
        {STATUTS.map((statut) => {
          const cartes = visibles.filter((t) => t.statut === statut);
          return (
            <div
              key={statut}
              className={"kanban-colonne" + (colonneSurvolee === statut ? " kanban-survol" : "")}
              onDragOver={(e) => {
                e.preventDefault();
                setColonneSurvolee(statut);
              }}
              onDragLeave={() => setColonneSurvolee(null)}
              onDrop={(e) => surDepot(e, statut)}
            >
              <div className={`kanban-titre kanban-titre-${statut.toLowerCase()}`}>
                {LIBELLES_STATUT[statut]} <span className="kanban-compteur">{cartes.length}</span>
              </div>
              {cartes.map((t) => (
                <div
                  key={t.id}
                  className="kanban-carte"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", String(t.id))}
                >
                  <div className="kanban-carte-haut">
                    <Link to={`/tickets/${t.id}`}>
                      <strong>#{t.id}</strong>
                    </Link>
                    <BadgePriorite priorite={t.priorite} />
                  </div>
                  <div>{t.appareil ? `${t.appareil.marque} ${t.appareil.modele}` : "-"}</div>
                  <div className="texte-doux">{t.client ? t.client.nom : "-"}</div>
                  <div className="texte-doux petit">{t.technicien ? `🔧 ${t.technicien.nom}` : "Non assigné"}</div>
                  {transitionsPossibles(t.statut).length > 0 && (
                    <select
                      className="kanban-select"
                      value=""
                      onChange={(e) => e.target.value && deplacer(t.id, e.target.value)}
                    >
                      <option value="">Déplacer vers...</option>
                      {transitionsPossibles(t.statut).map((s) => (
                        <option key={s} value={s}>
                          {LIBELLES_STATUT[s]}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

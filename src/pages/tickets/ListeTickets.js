import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import useFetch from "../../hooks/useFetch";
import { useAuth } from "../../context/AuthContext";
import { listerTickets, supprimerTicket } from "../../services/ticketService";
import { listerTechniciens } from "../../services/technicienService";
import { STATUTS, LIBELLES_STATUT, PRIORITES, LIBELLES_PRIORITE } from "../../utils/statuts";
import { formaterDate, formaterMontant } from "../../utils/format";
import { messageErreur } from "../../utils/erreurs";
import { BadgeStatut, BadgePriorite } from "../../components/Badges";
import Pagination from "../../components/Pagination";
import Confirmation from "../../components/Confirmation";
import Alerte from "../../components/Alerte";
import { Chargement, Erreur, Vide } from "../../components/Etats";

const PAR_PAGE = 8;

// Liste des tickets : recherche, filtres (statut, priorité, technicien), tri et pagination.
// Un technicien ne voit que les tickets qui lui sont assignés.
export default function ListeTickets() {
  const { utilisateur, estAdmin } = useAuth();
  const { donnees: tickets, chargement, erreur, recharger } = useFetch(listerTickets);
  const { donnees: techniciens } = useFetch(listerTechniciens);

  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState("");
  const [priorite, setPriorite] = useState("");
  const [technicienId, setTechnicienId] = useState("");
  const [tri, setTri] = useState("dateCreation");
  const [ordre, setOrdre] = useState("desc");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);

  // Retour à la page 1 quand un filtre change
  useEffect(() => {
    setPage(1);
  }, [recherche, statut, priorite, technicienId, tri, ordre]);

  const resultat = useMemo(() => {
    if (!tickets) return [];
    // Règle de rôle : le technicien ne voit que ses tickets
    let liste = estAdmin ? tickets : tickets.filter((t) => t.technicienId === utilisateur.technicienId);

    const q = recherche.trim().toLowerCase();
    liste = liste.filter((t) => {
      const texte = [
        String(t.id),
        t.probleme,
        t.client ? t.client.nom : "",
        t.appareil ? `${t.appareil.marque} ${t.appareil.modele}` : "",
      ]
        .join(" ")
        .toLowerCase();
      return (
        texte.includes(q) &&
        (!statut || t.statut === statut) &&
        (!priorite || t.priorite === priorite) &&
        (!technicienId || (technicienId === "aucun" ? !t.technicienId : String(t.technicienId) === technicienId))
      );
    });

    // Tri
    const valeur = (t) => {
      if (tri === "priorite") return PRIORITES.indexOf(t.priorite);
      if (tri === "statut") return STATUTS.indexOf(t.statut);
      if (tri === "coutEstime") return t.coutEstime;
      return t.dateCreation;
    };
    liste = [...liste].sort((a, b) => (valeur(a) > valeur(b) ? 1 : valeur(a) < valeur(b) ? -1 : 0));
    return ordre === "desc" ? liste.reverse() : liste;
  }, [tickets, estAdmin, utilisateur, recherche, statut, priorite, technicienId, tri, ordre]);

  const totalPages = Math.max(1, Math.ceil(resultat.length / PAR_PAGE));
  const pageCourante = Math.min(page, totalPages);
  const affiches = resultat.slice((pageCourante - 1) * PAR_PAGE, pageCourante * PAR_PAGE);

  async function confirmerSuppression() {
    try {
      await supprimerTicket(aSupprimer.id);
      setMessage({ type: "succes", texte: `Ticket #${aSupprimer.id} supprimé.` });
      recharger();
    } catch (e) {
      setMessage({ type: "erreur", texte: messageErreur(e) });
    }
    setASupprimer(null);
  }

  return (
    <div>
      <div className="entete-page">
        <h1>{estAdmin ? "Tickets" : "Mes tickets assignés"}</h1>
        {estAdmin && (
          <Link className="btn" to="/tickets/nouveau">
            + Nouveau ticket
          </Link>
        )}
      </div>

      <Alerte type={message && message.type} onFermer={() => setMessage(null)}>
        {message && message.texte}
      </Alerte>

      <div className="barre-outils">
        <input
          type="search"
          placeholder="Rechercher (n°, client, appareil, problème)..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
        <select value={statut} onChange={(e) => setStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          {STATUTS.map((s) => (
            <option key={s} value={s}>
              {LIBELLES_STATUT[s]}
            </option>
          ))}
        </select>
        <select value={priorite} onChange={(e) => setPriorite(e.target.value)}>
          <option value="">Toutes les priorités</option>
          {PRIORITES.map((p) => (
            <option key={p} value={p}>
              {LIBELLES_PRIORITE[p]}
            </option>
          ))}
        </select>
        {estAdmin && (
          <select value={technicienId} onChange={(e) => setTechnicienId(e.target.value)}>
            <option value="">Tous les techniciens</option>
            <option value="aucun">Non assignés</option>
            {(techniciens || []).map((t) => (
              <option key={t.id} value={t.id}>
                {t.nom}
              </option>
            ))}
          </select>
        )}
        <select value={tri} onChange={(e) => setTri(e.target.value)}>
          <option value="dateCreation">Trier par date</option>
          <option value="priorite">Trier par priorité</option>
          <option value="statut">Trier par statut</option>
          <option value="coutEstime">Trier par coût estimé</option>
        </select>
        <button className="btn btn-secondaire" onClick={() => setOrdre(ordre === "asc" ? "desc" : "asc")}>
          {ordre === "asc" ? "↑ Croissant" : "↓ Décroissant"}
        </button>
      </div>

      {chargement && <Chargement />}
      {erreur && <Erreur message={erreur} onReessayer={recharger} />}
      {tickets && resultat.length === 0 && <Vide message="Aucun ticket ne correspond à votre recherche." />}
      {tickets && resultat.length > 0 && (
        <>
          <div className="tableau-conteneur">
            <table className="tableau">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Client</th>
                  <th>Appareil</th>
                  <th>Problème</th>
                  {estAdmin && <th>Technicien</th>}
                  <th>Priorité</th>
                  <th>Statut</th>
                  <th>Créé le</th>
                  <th>Coût estimé</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {affiches.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <strong>#{t.id}</strong>
                    </td>
                    <td>{t.client ? t.client.nom : "-"}</td>
                    <td>{t.appareil ? `${t.appareil.marque} ${t.appareil.modele}` : "-"}</td>
                    <td className="cellule-probleme">{t.probleme}</td>
                    {estAdmin && <td>{t.technicien ? t.technicien.nom : <span className="texte-doux">Non assigné</span>}</td>}
                    <td>
                      <BadgePriorite priorite={t.priorite} />
                    </td>
                    <td>
                      <BadgeStatut statut={t.statut} />
                    </td>
                    <td>{formaterDate(t.dateCreation)}</td>
                    <td>{formaterMontant(t.coutEstime)}</td>
                    <td className="actions-ligne">
                      <Link className="btn btn-petit" to={`/tickets/${t.id}`}>
                        Voir
                      </Link>
                      {estAdmin && (
                        <>
                          <Link className="btn btn-petit btn-secondaire" to={`/tickets/${t.id}/modifier`}>
                            Modifier
                          </Link>
                          <button className="btn btn-petit btn-danger" onClick={() => setASupprimer(t)}>
                            Supprimer
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pied-liste">
            <span className="texte-doux">{resultat.length} ticket(s)</span>
            <Pagination page={pageCourante} totalPages={totalPages} onChanger={setPage} />
          </div>
        </>
      )}

      {aSupprimer && (
        <Confirmation
          message={`Voulez-vous vraiment supprimer le ticket #${aSupprimer.id} ? Son historique sera supprimé et les pièces utilisées seront remises en stock.`}
          onConfirmer={confirmerSuppression}
          onAnnuler={() => setASupprimer(null)}
        />
      )}
    </div>
  );
}

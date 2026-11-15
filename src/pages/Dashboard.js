import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts";
import useFetch from "../hooks/useFetch";
import { chargerStatistiques } from "../services/statsService";
import { COULEURS_STATUT } from "../utils/statuts";
import { formaterMontant } from "../utils/format";
import { Chargement, Erreur, Vide } from "../components/Etats";

const COULEURS_TECHNICIENS = ["#2563eb", "#7c3aed", "#0891b2", "#f59e0b", "#16a34a", "#dc2626"];

// Tableau de bord (administrateur) : cartes de chiffres + graphiques + alertes de stock
export default function Dashboard() {
  const { donnees: stats, chargement, erreur, recharger } = useFetch(chargerStatistiques);

  if (chargement) return <Chargement />;
  if (erreur) return <Erreur message={erreur} onReessayer={recharger} />;

  return (
    <div>
      <div className="entete-page">
        <h1>Tableau de bord</h1>
      </div>

      <div className="grille-stats">
        <div className="stat-carte stat-bleu">
          <div className="stat-icone">🎫</div>
          <div>
            <div className="stat-valeur">{stats.enCours}</div>
            <div className="stat-libelle">Tickets en cours (sur {stats.totalTickets})</div>
          </div>
        </div>
        <div className="stat-carte stat-vert">
          <div className="stat-icone">💰</div>
          <div>
            <div className="stat-valeur">{formaterMontant(stats.revenuMois)}</div>
            <div className="stat-libelle">Chiffre d'affaires du mois ({stats.nbLivresCeMois} livré(s))</div>
          </div>
        </div>
        <div className="stat-carte stat-violet">
          <div className="stat-icone">⏱️</div>
          <div>
            <div className="stat-valeur">{stats.dureeMoyenne === null ? "-" : `${stats.dureeMoyenne.toFixed(1)} j`}</div>
            <div className="stat-libelle">Durée moyenne de réparation</div>
          </div>
        </div>
        <div className="stat-carte stat-orange">
          <div className="stat-icone">⚠️</div>
          <div>
            <div className="stat-valeur">{stats.piecesStockBas.length}</div>
            <div className="stat-libelle">Pièces en stock bas</div>
          </div>
        </div>
      </div>

      <div className="grille-2">
        <div className="carte">
          <h2>Tickets par statut</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.parStatut} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="libelle" tick={{ fontSize: 11 }} interval={0} angle={-30} textAnchor="end" height={55} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="total" name="Tickets" radius={[4, 4, 0, 0]}>
                {stats.parStatut.map((s) => (
                  <Cell key={s.statut} fill={COULEURS_STATUT[s.statut]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="carte">
          <h2>Tickets en cours par technicien</h2>
          {stats.parTechnicien.length === 0 ? (
            <Vide message="Aucun ticket en cours." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={stats.parTechnicien} dataKey="total" nameKey="nom" outerRadius={90} label>
                  {stats.parTechnicien.map((t, i) => (
                    <Cell key={t.nom} fill={COULEURS_TECHNICIENS[i % COULEURS_TECHNICIENS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="carte">
        <h2>Pièces en stock bas</h2>
        {stats.piecesStockBas.length === 0 ? (
          <Vide message="Aucune alerte : tous les stocks sont suffisants." />
        ) : (
          <div className="tableau-conteneur">
            <table className="tableau">
              <thead>
                <tr>
                  <th>Pièce</th>
                  <th>Référence</th>
                  <th>Stock</th>
                  <th>Seuil</th>
                </tr>
              </thead>
              <tbody>
                {stats.piecesStockBas.map((p) => (
                  <tr key={p.id} className="ligne-alerte">
                    <td>{p.nom}</td>
                    <td>{p.reference}</td>
                    <td>
                      <strong>{p.stock}</strong>
                    </td>
                    <td>{p.seuilAlerte}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p>
          <Link to="/pieces">Gérer le stock →</Link>
        </p>
      </div>
    </div>
  );
}

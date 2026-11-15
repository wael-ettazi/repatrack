import { LIBELLES_STATUT, LIBELLES_PRIORITE } from "../utils/statuts";

// Petites pastilles colorées (les couleurs sont définies dans global.css)

export function BadgeStatut({ statut }) {
  return <span className={`badge badge-${statut.toLowerCase()}`}>{LIBELLES_STATUT[statut]}</span>;
}

export function BadgePriorite({ priorite }) {
  return <span className={`badge badge-prio-${priorite.toLowerCase()}`}>{LIBELLES_PRIORITE[priorite]}</span>;
}

export function BadgeStock({ piece }) {
  if (piece.stock === 0) return <span className="badge badge-stock-rupture">Rupture</span>;
  if (piece.stock <= piece.seuilAlerte) return <span className="badge badge-stock-bas">Stock bas</span>;
  return <span className="badge badge-stock-ok">En stock</span>;
}

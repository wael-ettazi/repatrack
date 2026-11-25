import api from "./api";
import { LIBELLES_STATUT } from "../utils/statuts";

// Les statistiques du tableau de bord sont calculées par la base de données (API Laravel)
export async function chargerStatistiques() {
  const r = await api.get("/statistiques");
  return {
    ...r.data,
    // On ajoute le libellé français de chaque statut pour le graphique
    parStatut: r.data.parStatut.map((s) => ({ ...s, libelle: LIBELLES_STATUT[s.statut] })),
  };
}

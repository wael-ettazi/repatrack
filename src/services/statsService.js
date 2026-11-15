import { listerTickets } from "./ticketService";
import { listerPieces, estStockBas } from "./pieceService";
import { STATUTS, LIBELLES_STATUT, estTermine } from "../utils/statuts";

// Calcule les statistiques du tableau de bord à partir des tickets et des pièces
export async function chargerStatistiques() {
  const [tickets, pieces] = await Promise.all([listerTickets(), listerPieces()]);

  // Nombre de tickets par statut
  const parStatut = STATUTS.map((statut) => ({
    statut,
    libelle: LIBELLES_STATUT[statut],
    total: tickets.filter((t) => t.statut === statut).length,
  }));

  // Charge de travail par technicien
  const parTechnicien = {};
  tickets
    .filter((t) => !estTermine(t.statut))
    .forEach((t) => {
      const nom = t.technicien ? t.technicien.nom : "Non assigné";
      parTechnicien[nom] = (parTechnicien[nom] || 0) + 1;
    });

  // Chiffre d'affaires du mois en cours : coût final des tickets livrés ce mois-ci
  const maintenant = new Date();
  const livresCeMois = tickets.filter((t) => {
    if (t.statut !== "LIVRE" || !t.dateLivraison) return false;
    const d = new Date(t.dateLivraison);
    return d.getMonth() === maintenant.getMonth() && d.getFullYear() === maintenant.getFullYear();
  });
  const revenuMois = livresCeMois.reduce((total, t) => total + Number(t.coutFinal || 0), 0);

  // Durée moyenne de réparation (création -> livraison), en jours
  const livres = tickets.filter((t) => t.statut === "LIVRE" && t.dateLivraison);
  const totalJours = livres.reduce(
    (total, t) => total + (new Date(t.dateLivraison) - new Date(t.dateCreation)) / 86400000,
    0,
  );
  const dureeMoyenne = livres.length > 0 ? totalJours / livres.length : null;

  return {
    totalTickets: tickets.length,
    enCours: tickets.filter((t) => !estTermine(t.statut)).length,
    parStatut,
    parTechnicien: Object.keys(parTechnicien).map((nom) => ({ nom, total: parTechnicien[nom] })),
    revenuMois,
    nbLivresCeMois: livresCeMois.length,
    dureeMoyenne,
    piecesStockBas: pieces.filter(estStockBas),
  };
}

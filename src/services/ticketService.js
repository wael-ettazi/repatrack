import api from "./api";

// ===== Service des tickets =====
// Les règles métier (workflow, stock, historique, droits) sont maintenant appliquées
// par l'API Laravel (modèle Ticket et TicketPolicy). Ce service ne fait plus que les appels HTTP.

// ---------- Calcul du coût : calculerCout() du diagramme de classes ----------
// coût = somme(quantité x prix unitaire) + main d'oeuvre.
// Le prix unitaire est celui figé sur la ligne au moment de l'ajout de la pièce.
export function calculerCout(lignes, mainDoeuvre) {
  const totalPieces = lignes.reduce((total, l) => total + l.quantite * Number(l.prixUnitaire), 0);
  return totalPieces + Number(mainDoeuvre || 0);
}

// ---------- Lecture ----------

// Liste des tickets avec appareil, client et technicien.
// Un technicien ne reçoit que ses tickets (filtré par l'API).
export async function listerTickets() {
  const r = await api.get("/tickets");
  return r.data;
}

// Un ticket complet : appareil, client, technicien, pièces utilisées et historique
export async function obtenirTicket(id) {
  const r = await api.get(`/tickets/${id}`);
  return r.data;
}

// ---------- Création / modification (administrateur) ----------

function versApi(donnees) {
  return {
    appareilId: Number(donnees.appareilId),
    technicienId: donnees.technicienId ? Number(donnees.technicienId) : null, // facultatif (0..1)
    probleme: donnees.probleme.trim(),
    priorite: donnees.priorite,
    coutEstime: Number(donnees.coutEstime),
    mainDoeuvre: Number(donnees.mainDoeuvre),
  };
}

// Le statut RECU et la première ligne d'historique sont créés par l'API
export async function creerTicket(donnees) {
  const r = await api.post("/tickets", versApi(donnees));
  return r.data;
}

export async function modifierTicket(id, donnees) {
  const r = await api.put(`/tickets/${id}`, versApi(donnees));
  return r.data;
}

export async function assignerTicket(id, technicienId) {
  const r = await api.patch(`/tickets/${id}/assigner`, { technicienId: technicienId ? Number(technicienId) : null });
  return r.data;
}

// L'API remet les pièces en stock puis supprime le ticket, son historique et ses lignes
export async function supprimerTicket(id) {
  await api.delete(`/tickets/${id}`);
}

// ---------- Workflow des statuts ----------

// L'API vérifie la transition, refuse la livraison sans coût final et historise le changement
export async function changerStatut(id, nouveauStatut) {
  const r = await api.patch(`/tickets/${id}/statut`, { statut: nouveauStatut });
  return r.data;
}

export async function definirCoutFinal(id, montant) {
  const r = await api.patch(`/tickets/${id}/cout-final`, { coutFinal: Number(montant) });
  return r.data;
}

// ---------- Pièces utilisées + stock ----------

// Ajoute une pièce au ticket ; l'API diminue le stock dans une transaction.
// Retourne la pièce mise à jour pour que la page puisse afficher l'alerte de stock bas (<<extend>>).
export async function ajouterPiece(ticketId, pieceId, quantite) {
  const r = await api.post(`/tickets/${ticketId}/pieces`, { pieceId: Number(pieceId), quantite: Number(quantite) });
  return r.data;
}

// Retire une ligne du ticket ; l'API remet la quantité en stock
export async function retirerPiece(ligneId) {
  await api.delete(`/ticket-pieces/${ligneId}`);
}

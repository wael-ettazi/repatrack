import api from "./api";
import { transitionsPossibles, estTermine, LIBELLES_STATUT } from "../utils/statuts";
import { maintenantISO } from "../utils/format";

// ===== Service des tickets =====
// Toute la logique métier (workflow, stock, coût, historique) est ici,
// car il n'y a pas de vrai backend : json-server ne fait que stocker les données.

// ---------- Calcul du coût : calculerCout() du diagramme de classes ----------
// coût = somme(quantité x prix unitaire figé sur la ligne) + main d'oeuvre
export function calculerCout(lignes, mainDoeuvre) {
  const totalPieces = lignes.reduce((total, l) => total + l.quantite * Number(l.prixUnitaire), 0);
  return totalPieces + Number(mainDoeuvre || 0);
}

// ---------- Lecture ----------

// Un ticket n'a pas de clientId : le client est atteint via l'appareil
function enrichir(ticket, appareils, clients, techniciens) {
  const appareil = appareils.find((a) => a.id === ticket.appareilId) || null;
  const client = appareil ? clients.find((c) => c.id === appareil.clientId) || null : null;
  const technicien = techniciens.find((t) => t.id === ticket.technicienId) || null;
  return { ...ticket, appareil, client, technicien };
}

// Liste de tous les tickets avec appareil, client et technicien.
// Le filtrage, le tri et la pagination sont faits dans la page (jeu de données petit).
export async function listerTickets() {
  const [tickets, appareils, clients, techniciens] = await Promise.all([
    api.get("/tickets", { params: { _sort: "id", _order: "desc" } }),
    api.get("/appareils"),
    api.get("/clients"),
    api.get("/techniciens"),
  ]);
  return tickets.data.map((t) => enrichir(t, appareils.data, clients.data, techniciens.data));
}

// Un ticket complet : appareil, client, technicien, pièces utilisées et historique
export async function obtenirTicket(id) {
  const { data: ticket } = await api.get(`/tickets/${id}`);
  const [appareil, technicien, lignes, historique] = await Promise.all([
    api.get(`/appareils/${ticket.appareilId}`, { params: { _expand: "client" } }),
    ticket.technicienId ? api.get(`/techniciens/${ticket.technicienId}`) : Promise.resolve({ data: null }),
    api.get("/ticketPieces", { params: { ticketId: id, _expand: "piece" } }),
    api.get("/historiqueStatuts", { params: { ticketId: id } }),
  ]);
  return {
    ...ticket,
    appareil: appareil.data,
    client: appareil.data.client,
    technicien: technicien.data,
    lignes: lignes.data,
    historique: historique.data.sort((a, b) => a.id - b.id),
  };
}

// ---------- Création / modification ----------

// Historiser le changement de statut (<<include>> du cas "Changer le statut")
async function historiser(ticketId, ancienStatut, nouveauStatut) {
  await api.post("/historiqueStatuts", {
    ticketId,
    ancienStatut,
    nouveauStatut,
    dateChangement: maintenantISO(),
  });
}

export async function creerTicket(donnees) {
  const ticket = {
    appareilId: Number(donnees.appareilId),
    technicienId: donnees.technicienId ? Number(donnees.technicienId) : null, // facultatif (0..1)
    probleme: donnees.probleme.trim(),
    statut: "RECU",
    priorite: donnees.priorite,
    dateCreation: maintenantISO(),
    dateLivraison: null,
    coutEstime: Number(donnees.coutEstime),
    mainDoeuvre: Number(donnees.mainDoeuvre),
    coutFinal: null,
  };
  const r = await api.post("/tickets", ticket);
  await historiser(r.data.id, null, "RECU");
  return r.data;
}

export async function modifierTicket(id, donnees) {
  const r = await api.patch(`/tickets/${id}`, {
    appareilId: Number(donnees.appareilId),
    technicienId: donnees.technicienId ? Number(donnees.technicienId) : null,
    probleme: donnees.probleme.trim(),
    priorite: donnees.priorite,
    coutEstime: Number(donnees.coutEstime),
    mainDoeuvre: Number(donnees.mainDoeuvre),
  });
  return r.data;
}

export async function assignerTicket(id, technicienId) {
  const r = await api.patch(`/tickets/${id}`, { technicienId: technicienId ? Number(technicienId) : null });
  return r.data;
}

// Suppression : l'historique (composition) et les lignes de pièces sont supprimés avec le ticket.
// Les pièces utilisées sont remises en stock.
export async function supprimerTicket(id) {
  const [lignes, historique] = await Promise.all([
    api.get("/ticketPieces", { params: { ticketId: id } }),
    api.get("/historiqueStatuts", { params: { ticketId: id } }),
  ]);
  for (const ligne of lignes.data) {
    const piece = await api.get(`/pieces/${ligne.pieceId}`);
    await api.patch(`/pieces/${ligne.pieceId}`, { stock: piece.data.stock + ligne.quantite });
    await api.delete(`/ticketPieces/${ligne.id}`);
  }
  for (const h of historique.data) {
    await api.delete(`/historiqueStatuts/${h.id}`);
  }
  await api.delete(`/tickets/${id}`);
}

// ---------- Workflow des statuts : changerStatut() du diagramme de classes ----------

export async function changerStatut(id, nouveauStatut) {
  const { data: ticket } = await api.get(`/tickets/${id}`);

  if (!transitionsPossibles(ticket.statut).includes(nouveauStatut)) {
    throw new Error(
      `Transition interdite : un ticket « ${LIBELLES_STATUT[ticket.statut]} » ne peut pas passer à « ${LIBELLES_STATUT[nouveauStatut]} ».`,
    );
  }
  // Règle : pas de livraison sans coût final
  if (nouveauStatut === "LIVRE" && (ticket.coutFinal === null || ticket.coutFinal === undefined || ticket.coutFinal === "")) {
    throw new Error("Impossible de livrer : renseignez d'abord le coût final du ticket (fiche du ticket).");
  }

  const modifications = { statut: nouveauStatut };
  if (nouveauStatut === "LIVRE") modifications.dateLivraison = maintenantISO();

  const r = await api.patch(`/tickets/${id}`, modifications);
  await historiser(id, ticket.statut, nouveauStatut);
  return r.data;
}

export async function definirCoutFinal(id, montant) {
  const r = await api.patch(`/tickets/${id}`, { coutFinal: Number(montant) });
  return r.data;
}

// ---------- Pièces utilisées + stock ----------

// Ajoute une pièce au ticket et diminue le stock (<<include>> "Mettre à jour le stock").
// Retourne la pièce mise à jour pour que la page puisse afficher l'alerte de stock bas (<<extend>>).
export async function ajouterPiece(ticketId, pieceId, quantite) {
  const qte = Number(quantite);
  if (!Number.isInteger(qte) || qte <= 0) throw new Error("La quantité doit être un entier supérieur à 0.");

  const { data: ticket } = await api.get(`/tickets/${ticketId}`);
  if (estTermine(ticket.statut)) throw new Error("Ce ticket est terminé : impossible d'ajouter une pièce.");

  const { data: piece } = await api.get(`/pieces/${pieceId}`);
  if (piece.stock < qte) {
    throw new Error(`Stock insuffisant pour « ${piece.nom} » : ${piece.stock} disponible(s), ${qte} demandé(s).`);
  }

  // Si la pièce est déjà sur le ticket, on augmente la quantité de la ligne existante
  const existantes = await api.get("/ticketPieces", { params: { ticketId, pieceId } });
  if (existantes.data.length > 0) {
    const ligne = existantes.data[0];
    await api.patch(`/ticketPieces/${ligne.id}`, { quantite: ligne.quantite + qte });
  } else {
    await api.post("/ticketPieces", {
      ticketId: Number(ticketId),
      pieceId: Number(pieceId),
      quantite: qte,
      prixUnitaire: piece.prixUnitaire, // prix figé au moment de l'ajout
    });
  }

  const r = await api.patch(`/pieces/${pieceId}`, { stock: piece.stock - qte });
  return r.data;
}

// Retire une ligne du ticket et remet la quantité en stock
export async function retirerPiece(ligneId) {
  const { data: ligne } = await api.get(`/ticketPieces/${ligneId}`);
  const { data: ticket } = await api.get(`/tickets/${ligne.ticketId}`);
  if (estTermine(ticket.statut)) throw new Error("Ce ticket est terminé : impossible de retirer une pièce.");
  const { data: piece } = await api.get(`/pieces/${ligne.pieceId}`);
  await api.patch(`/pieces/${ligne.pieceId}`, { stock: piece.stock + ligne.quantite });
  await api.delete(`/ticketPieces/${ligneId}`);
}

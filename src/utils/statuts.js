// Statuts et priorités d'un ticket + règles du workflow

export const STATUTS = ["RECU", "DIAGNOSTIC", "ATTENTE_PIECES", "REPARATION", "PRET", "LIVRE", "ANNULE"];

export const LIBELLES_STATUT = {
  RECU: "Reçu",
  DIAGNOSTIC: "Diagnostic",
  ATTENTE_PIECES: "Attente pièces",
  REPARATION: "Réparation",
  PRET: "Prêt",
  LIVRE: "Livré",
  ANNULE: "Annulé",
};

// Couleurs utilisées dans les graphiques (mêmes teintes que les badges CSS)
export const COULEURS_STATUT = {
  RECU: "#64748b",
  DIAGNOSTIC: "#2563eb",
  ATTENTE_PIECES: "#f59e0b",
  REPARATION: "#7c3aed",
  PRET: "#0891b2",
  LIVRE: "#16a34a",
  ANNULE: "#dc2626",
};

export const PRIORITES = ["BASSE", "NORMALE", "HAUTE", "URGENTE"];

export const LIBELLES_PRIORITE = {
  BASSE: "Basse",
  NORMALE: "Normale",
  HAUTE: "Haute",
  URGENTE: "Urgente",
};

// Transitions autorisées : on avance d'une étape, ATTENTE_PIECES est facultative,
// et on peut annuler tant que le ticket n'est pas livré.
const TRANSITIONS = {
  RECU: ["DIAGNOSTIC", "ANNULE"],
  DIAGNOSTIC: ["ATTENTE_PIECES", "REPARATION", "ANNULE"],
  ATTENTE_PIECES: ["REPARATION", "ANNULE"],
  REPARATION: ["PRET", "ANNULE"],
  PRET: ["LIVRE", "ANNULE"],
  LIVRE: [],
  ANNULE: [],
};

export function transitionsPossibles(statut) {
  return TRANSITIONS[statut] || [];
}

// Un ticket livré ou annulé est terminé : on ne peut plus le modifier
export function estTermine(statut) {
  return statut === "LIVRE" || statut === "ANNULE";
}

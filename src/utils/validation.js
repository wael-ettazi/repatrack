// Fonctions de validation : chacune retourne un message d'erreur en français, ou "" si tout est correct

export function obligatoire(valeur, libelle) {
  if (valeur === null || valeur === undefined || String(valeur).trim() === "") {
    return `${libelle} est obligatoire.`;
  }
  return "";
}

export function emailValide(valeur) {
  const erreur = obligatoire(valeur, "L'email");
  if (erreur) return erreur;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valeur.trim()) ? "" : "L'adresse email n'est pas valide.";
}

// Numéro marocain : 10 chiffres commençant par 05, 06 ou 07
export function telephoneValide(valeur) {
  const erreur = obligatoire(valeur, "Le téléphone");
  if (erreur) return erreur;
  return /^0[5-7]\d{8}$/.test(valeur.trim()) ? "" : "Le téléphone doit contenir 10 chiffres (ex. 0612345678).";
}

export function nombrePositif(valeur, libelle, { entier = false, minimum = 0 } = {}) {
  const erreur = obligatoire(valeur, libelle);
  if (erreur) return erreur;
  const n = Number(valeur);
  if (Number.isNaN(n)) return `${libelle} doit être un nombre.`;
  if (n < minimum) return `${libelle} doit être supérieur ou égal à ${minimum}.`;
  if (entier && !Number.isInteger(n)) return `${libelle} doit être un nombre entier.`;
  return "";
}

// Garde uniquement les erreurs non vides : { champ: "message" }
export function nettoyerErreurs(erreurs) {
  const resultat = {};
  Object.keys(erreurs).forEach((cle) => {
    if (erreurs[cle]) resultat[cle] = erreurs[cle];
  });
  return resultat;
}

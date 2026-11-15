// Fonctions d'affichage (dates, montants)

export function formaterDate(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("fr-FR");
}

export function formaterDateHeure(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR") + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

export function formaterMontant(valeur) {
  if (valeur === null || valeur === undefined || valeur === "") return "-";
  return Number(valeur).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " DH";
}

// Date et heure actuelles au format "2026-11-08T10:00:00" (heure locale)
export function maintenantISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 19);
}

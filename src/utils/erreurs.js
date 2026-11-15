// Transforme une erreur (axios ou erreur métier) en message lisible

export function messageErreur(e) {
  if (e && e.isAxiosError) {
    if (e.response && e.response.status === 404) return "Élément introuvable.";
    return "Impossible de joindre le serveur. Vérifiez que json-server est lancé (npm run dev).";
  }
  return (e && e.message) || "Une erreur est survenue.";
}

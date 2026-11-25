// Transforme une erreur (axios ou erreur métier) en message lisible

export function messageErreur(e) {
  if (e && e.isAxiosError) {
    // Pas de réponse : le serveur Laravel n'est pas lancé ou injoignable
    if (!e.response) {
      return "Impossible de joindre le serveur. Vérifiez que l'API Laravel est lancée (npm run dev).";
    }
    const data = e.response.data || {};
    // 422 : erreurs de validation Laravel -> on affiche la première erreur
    if (data.errors) {
      const premier = Object.values(data.errors)[0];
      if (premier && premier.length > 0) return premier[0];
    }
    // Message renvoyé par l'API (règle de gestion, accès refusé, introuvable...)
    if (data.message) return data.message;
    if (e.response.status === 404) return "Élément introuvable.";
    return "Erreur du serveur. Réessayez plus tard.";
  }
  return (e && e.message) || "Une erreur est survenue.";
}

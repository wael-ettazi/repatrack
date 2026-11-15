// Petits composants pour les états d'une page : chargement, erreur, liste vide

export function Chargement() {
  return <p className="etat etat-chargement">Chargement...</p>;
}

export function Erreur({ message, onReessayer }) {
  return (
    <div className="etat etat-erreur">
      <p>{message}</p>
      {onReessayer && (
        <button className="btn btn-secondaire" onClick={onReessayer}>
          Réessayer
        </button>
      )}
    </div>
  );
}

export function Vide({ message = "Aucun élément à afficher." }) {
  return <p className="etat etat-vide">{message}</p>;
}

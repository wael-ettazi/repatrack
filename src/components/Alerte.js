// Message d'information : type = "succes" | "erreur" | "avertissement" | "info"
export default function Alerte({ type = "info", children, onFermer }) {
  if (!children) return null;
  return (
    <div className={`alerte alerte-${type}`}>
      <span>{children}</span>
      {onFermer && (
        <button className="alerte-fermer" onClick={onFermer} aria-label="Fermer">
          ×
        </button>
      )}
    </div>
  );
}

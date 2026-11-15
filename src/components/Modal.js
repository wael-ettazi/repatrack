import { useEffect } from "react";

// Fenêtre modale (formulaires d'ajout / modification)
export default function Modal({ titre, onFermer, children }) {
  // Fermeture avec la touche Echap
  useEffect(() => {
    const surTouche = (e) => e.key === "Escape" && onFermer();
    document.addEventListener("keydown", surTouche);
    return () => document.removeEventListener("keydown", surTouche);
  }, [onFermer]);

  return (
    <div className="modal-fond" onMouseDown={(e) => e.target === e.currentTarget && onFermer()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-entete">
          <h2>{titre}</h2>
          <button className="modal-fermer" onClick={onFermer} aria-label="Fermer">
            ×
          </button>
        </div>
        <div className="modal-corps">{children}</div>
      </div>
    </div>
  );
}

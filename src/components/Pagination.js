// Boutons de pagination (Précédent / page X sur Y / Suivant)
export default function Pagination({ page, totalPages, onChanger }) {
  if (totalPages <= 1) return null;
  return (
    <div className="pagination">
      <button className="btn btn-petit btn-secondaire" disabled={page <= 1} onClick={() => onChanger(page - 1)}>
        ← Précédent
      </button>
      <span>
        Page {page} sur {totalPages}
      </span>
      <button className="btn btn-petit btn-secondaire" disabled={page >= totalPages} onClick={() => onChanger(page + 1)}>
        Suivant →
      </button>
    </div>
  );
}

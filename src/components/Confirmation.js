import Modal from "./Modal";

// Boîte de dialogue de confirmation (avant une suppression, une annulation...)
export default function Confirmation({ titre = "Confirmation", message, texteBouton = "Supprimer", onConfirmer, onAnnuler }) {
  return (
    <Modal titre={titre} onFermer={onAnnuler}>
      <p>{message}</p>
      <div className="modal-pied">
        <button className="btn btn-secondaire" onClick={onAnnuler}>
          Annuler
        </button>
        <button className="btn btn-danger" onClick={onConfirmer}>
          {texteBouton}
        </button>
      </div>
    </Modal>
  );
}

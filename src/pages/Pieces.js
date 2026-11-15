import { useState, useMemo } from "react";
import useFetch from "../hooks/useFetch";
import { listerPieces, creerPiece, modifierPiece, supprimerPiece, estStockBas } from "../services/pieceService";
import Modal from "../components/Modal";
import Confirmation from "../components/Confirmation";
import Champ from "../components/Champ";
import Alerte from "../components/Alerte";
import { BadgeStock } from "../components/Badges";
import { Chargement, Erreur, Vide } from "../components/Etats";
import { obligatoire, nombrePositif, nettoyerErreurs } from "../utils/validation";
import { formaterMontant } from "../utils/format";
import { messageErreur } from "../utils/erreurs";

const PIECE_VIDE = { nom: "", reference: "", stock: "", prixUnitaire: "", seuilAlerte: "" };

// Gérer le stock des pièces, avec indicateurs de stock bas
export default function Pieces() {
  const { donnees: pieces, chargement, erreur, recharger } = useFetch(listerPieces);
  const [recherche, setRecherche] = useState("");
  const [stockBasSeulement, setStockBasSeulement] = useState(false);
  const [message, setMessage] = useState(null);
  const [formulaire, setFormulaire] = useState(null);
  const [aSupprimer, setASupprimer] = useState(null);

  const nbStockBas = pieces ? pieces.filter(estStockBas).length : 0;

  const filtrees = useMemo(() => {
    if (!pieces) return [];
    const q = recherche.trim().toLowerCase();
    return pieces.filter(
      (p) => (p.nom.toLowerCase().includes(q) || p.reference.toLowerCase().includes(q)) && (!stockBasSeulement || estStockBas(p)),
    );
  }, [pieces, recherche, stockBasSeulement]);

  async function confirmerSuppression() {
    try {
      await supprimerPiece(aSupprimer.id);
      setMessage({ type: "succes", texte: "Pièce supprimée." });
      recharger();
    } catch (e) {
      setMessage({ type: "erreur", texte: messageErreur(e) });
    }
    setASupprimer(null);
  }

  function apresEnregistrement(texte) {
    setFormulaire(null);
    setMessage({ type: "succes", texte });
    recharger();
  }

  return (
    <div>
      <div className="entete-page">
        <h1>Stock des pièces</h1>
        <button className="btn" onClick={() => setFormulaire({ ...PIECE_VIDE })}>
          + Nouvelle pièce
        </button>
      </div>

      <Alerte type={message && message.type} onFermer={() => setMessage(null)}>
        {message && message.texte}
      </Alerte>
      {nbStockBas > 0 && (
        <Alerte type="avertissement">
          {nbStockBas} pièce(s) en stock bas ou en rupture : pensez à réapprovisionner.
        </Alerte>
      )}

      <div className="barre-outils">
        <input type="search" placeholder="Rechercher (nom, référence)..." value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        <label className="case-a-cocher">
          <input type="checkbox" checked={stockBasSeulement} onChange={(e) => setStockBasSeulement(e.target.checked)} />
          Stock bas uniquement
        </label>
      </div>

      {chargement && <Chargement />}
      {erreur && <Erreur message={erreur} onReessayer={recharger} />}
      {pieces && filtrees.length === 0 && <Vide message="Aucune pièce trouvée." />}
      {pieces && filtrees.length > 0 && (
        <div className="tableau-conteneur">
          <table className="tableau">
            <thead>
              <tr>
                <th>Pièce</th>
                <th>Référence</th>
                <th>Stock</th>
                <th>Seuil d'alerte</th>
                <th>Prix unitaire</th>
                <th>État</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtrees.map((p) => (
                <tr key={p.id} className={estStockBas(p) ? "ligne-alerte" : ""}>
                  <td>
                    <strong>{p.nom}</strong>
                  </td>
                  <td>{p.reference}</td>
                  <td>
                    <strong>{p.stock}</strong>
                  </td>
                  <td>{p.seuilAlerte}</td>
                  <td>{formaterMontant(p.prixUnitaire)}</td>
                  <td>
                    <BadgeStock piece={p} />
                  </td>
                  <td className="actions-ligne">
                    <button className="btn btn-petit btn-secondaire" onClick={() => setFormulaire({ ...p })}>
                      Modifier
                    </button>
                    <button className="btn btn-petit btn-danger" onClick={() => setASupprimer(p)}>
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formulaire && <FormulairePiece piece={formulaire} onFermer={() => setFormulaire(null)} onEnregistre={apresEnregistrement} />}

      {aSupprimer && (
        <Confirmation
          message={`Voulez-vous vraiment supprimer la pièce « ${aSupprimer.nom} » ?`}
          onConfirmer={confirmerSuppression}
          onAnnuler={() => setASupprimer(null)}
        />
      )}
    </div>
  );
}

function FormulairePiece({ piece, onFermer, onEnregistre }) {
  const [valeurs, setValeurs] = useState(piece);
  const [erreurs, setErreurs] = useState({});
  const [erreurGlobale, setErreurGlobale] = useState("");
  const modification = !!piece.id;

  const changer = (champ) => (e) => setValeurs({ ...valeurs, [champ]: e.target.value });

  async function soumettre(e) {
    e.preventDefault();
    const err = nettoyerErreurs({
      nom: obligatoire(valeurs.nom, "Le nom"),
      reference: obligatoire(valeurs.reference, "La référence"),
      stock: nombrePositif(valeurs.stock, "Le stock", { entier: true }),
      prixUnitaire: nombrePositif(valeurs.prixUnitaire, "Le prix unitaire"),
      seuilAlerte: nombrePositif(valeurs.seuilAlerte, "Le seuil d'alerte", { entier: true }),
    });
    setErreurs(err);
    if (Object.keys(err).length > 0) return;

    const donnees = {
      nom: valeurs.nom.trim(),
      reference: valeurs.reference.trim(),
      stock: Number(valeurs.stock),
      prixUnitaire: Number(valeurs.prixUnitaire),
      seuilAlerte: Number(valeurs.seuilAlerte),
    };
    try {
      if (modification) await modifierPiece(piece.id, donnees);
      else await creerPiece(donnees);
      onEnregistre(modification ? "Pièce modifiée." : "Pièce ajoutée.");
    } catch (ex) {
      setErreurGlobale(messageErreur(ex));
    }
  }

  return (
    <Modal titre={modification ? "Modifier la pièce" : "Nouvelle pièce"} onFermer={onFermer}>
      <form className="formulaire" onSubmit={soumettre} noValidate>
        <Alerte type="erreur">{erreurGlobale}</Alerte>
        <Champ libelle="Nom *" erreur={erreurs.nom}>
          <input value={valeurs.nom} onChange={changer("nom")} />
        </Champ>
        <Champ libelle="Référence *" erreur={erreurs.reference}>
          <input value={valeurs.reference} onChange={changer("reference")} />
        </Champ>
        <div className="grille-formulaire">
          <Champ libelle="Stock *" erreur={erreurs.stock}>
            <input type="number" min="0" value={valeurs.stock} onChange={changer("stock")} />
          </Champ>
          <Champ libelle="Seuil d'alerte *" erreur={erreurs.seuilAlerte}>
            <input type="number" min="0" value={valeurs.seuilAlerte} onChange={changer("seuilAlerte")} />
          </Champ>
        </div>
        <Champ libelle="Prix unitaire (DH) *" erreur={erreurs.prixUnitaire}>
          <input type="number" min="0" step="0.01" value={valeurs.prixUnitaire} onChange={changer("prixUnitaire")} />
        </Champ>
        <div className="modal-pied">
          <button type="button" className="btn btn-secondaire" onClick={onFermer}>
            Annuler
          </button>
          <button type="submit" className="btn">
            Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  );
}

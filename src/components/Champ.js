// Un champ de formulaire : libellé + contrôle + message d'erreur éventuel
export default function Champ({ libelle, erreur, children }) {
  return (
    <div className={"champ" + (erreur ? " champ-invalide" : "")}>
      <label>{libelle}</label>
      {children}
      {erreur && <span className="champ-erreur">{erreur}</span>}
    </div>
  );
}

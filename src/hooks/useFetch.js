import { useState, useEffect, useCallback, useRef } from "react";
import { messageErreur } from "../utils/erreurs";

// Hook générique : exécute une fonction de service et gère
// les états "chargement", "erreur" et "données".
// "deps" : valeurs qui, lorsqu'elles changent, relancent le chargement.
export default function useFetch(fonctionService, deps = []) {
  const [donnees, setDonnees] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const fonctionRef = useRef(fonctionService);
  fonctionRef.current = fonctionService;
  const dejaCharge = useRef(false);

  const charger = useCallback(async () => {
    // Le texte "Chargement..." ne s'affiche qu'au premier chargement (pas de clignotement ensuite)
    if (!dejaCharge.current) setChargement(true);
    setErreur("");
    try {
      setDonnees(await fonctionRef.current());
      dejaCharge.current = true;
    } catch (e) {
      setErreur(messageErreur(e));
    } finally {
      setChargement(false);
    }
  }, []);

  useEffect(() => {
    charger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charger, ...deps]);

  return { donnees, chargement, erreur, recharger: charger };
}

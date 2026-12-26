// Démarre json-server sur le fichier db.json. Usage : npm run server
//
// Pourquoi ce fichier au lieu de la commande "json-server --watch db.json" ?
// À chaque DELETE, json-server cherche les documents devenus orphelins et plante (erreur 500)
// dès qu'une clé étrangère vaut null (technicienId de l'administrateur ou d'un ticket non assigné).
// Les règles de suppression sont déjà programmées dans src/services : on désactive donc
// cette recherche automatique.
const path = require("path");
const jsonServer = require("json-server");

const PORT = process.env.PORT_API || 3001;
const FICHIER = process.env.FICHIER_DB || path.join(__dirname, "db.json");

const serveur = jsonServer.create();
const routeur = jsonServer.router(FICHIER);
routeur.db._.mixin({ getRemovable: () => [] });

serveur.use(jsonServer.defaults());
serveur.use(routeur);
serveur.listen(PORT, () => console.log(`API json-server : http://localhost:${PORT}`));

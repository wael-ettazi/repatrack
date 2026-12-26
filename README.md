# RépaTrack — Gestion d'un atelier de réparation de téléphones

Projet de fin d'études (PFE) — Diplôme Développement Digital, OFPPT.
Application web qui gère les clients, leurs appareils, les tickets de réparation, le stock de pièces et les techniciens.

## Prérequis
- **Node.js 18 ou plus** (testé avec Node 24) et npm
- Aucun autre logiciel : il n'y a pas de base de données, les données sont dans `db.json`

## Installation
```bash
npm install
```
(Les messages « vulnerabilities » et « deprecated » de Create React App sont normaux, ne pas lancer `npm audit fix --force`.)

## Lancement
```bash
npm run dev
```
Cette commande démarre en même temps :
- l'API json-server : http://localhost:3001
- l'application React : http://localhost:3000

Scripts disponibles : `npm run server` (API seule), `npm run client` (React seul), `npm run dev` (les deux).

## Comptes de démonstration
| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@repatrack.ma | admin123 |
| Technicien (Youssef Mansouri) | youssef@repatrack.ma | tech123 |

## Remettre les données de test à zéro
```bash
npm run db:reset
```
Cela régénère `db.json` (8 clients, 10 appareils, 15 tickets, 12 pièces...) avec des dates calculées à partir d'aujourd'hui : à faire avant une démonstration, pour que le chiffre d'affaires du mois ne soit pas à zéro. Arrêter `npm run dev` avant.

Pour retrouver exactement les données des captures du rapport : `node scripts/genererDb.js 2026-11-08T20:00:12`.

## Fonctionnalités (cas d'utilisation)
- **S'authentifier**, routes protégées, accès selon le rôle, déconnexion
- **Administrateur** : clients, appareils, tickets (CRUD), assignation, stock des pièces, techniciens, utilisateurs, tableau de bord
- **Technicien** : voit uniquement ses tickets, change leur statut, ajoute des pièces, imprime la fiche
- **Workflow des statuts** : RECU → DIAGNOSTIC → (ATTENTE_PIECES) → REPARATION → PRET → LIVRE, et ANNULE avant la livraison. Chaque changement est enregistré dans `historiqueStatuts`. Impossible de livrer sans coût final.
- **Kanban** : glisser-déposer HTML5 (ou menu « Déplacer vers »)
- **Pièces** : ajout à un ticket, stock diminué automatiquement, refus si stock insuffisant, alerte de stock bas, prix figé sur le ticket au moment de l'ajout
- **Coût total** = somme(quantité × prix unitaire) + main d'oeuvre
- **Fiche imprimable** : bouton « Imprimer » (`window.print`, règles `@media print`)

## Structure du projet
```
db.json                  données (collections json-server)
serveur.js               démarre json-server (port 3001)
scripts/genererDb.js     génère les données de test
public/                  page HTML
src/
  index.js, App.js       point d'entrée et routes
  context/               AuthContext (session dans localStorage)
  services/              TOUS les appels axios + règles métier (tickets, stock, statuts...)
  hooks/                 useFetch (chargement / erreur / données)
  utils/                 statuts (workflow), validation, format, erreurs
  components/            Layout, Sidebar, Modal, Confirmation, Badges, Pagination, ...
  pages/                 une page par module (Clients, Appareils, Pieces, ...)
  pages/tickets/         liste, formulaire, détail, Kanban, fiche imprimable
  styles/global.css      feuille de style unique (CSS classique)
```

## Choix techniques
- **Create React App (react-scripts 5)** : imposé par l'enseignant, avec React 18 et react-router-dom 6.
- **json-server 0.17.4** : simule une API REST à partir du fichier `db.json`, sans écrire de backend. Il est lancé par `serveur.js`, qui désactive sa suppression automatique des documents liés : elle provoquait une erreur 500 dès qu'un `technicienId` valait `null`. Toute la logique métier (workflow, stock, calcul du coût, historique) est donc dans les **services React** (`src/services`).
- **CSS classique** dans `src/styles/global.css` : pas de bibliothèque d'interface.
- **Limites connues** (liées à l'absence de vrai backend) : les mots de passe sont stockés en clair dans `db.json` et l'authentification se fait côté navigateur. Ce n'est acceptable que pour un projet pédagogique.
- Les filtres, le tri et la pagination de la liste des tickets sont faits côté React (le jeu de données est petit), ce qui permet aussi de chercher par nom de client.

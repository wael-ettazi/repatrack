# RépaTrack — Gestion d'un atelier de réparation de téléphones

Projet de fin d'études (PFE) — Diplôme Développement Digital, OFPPT.
Application web qui gère les clients, leurs appareils, les tickets de réparation, le stock de pièces et les techniciens.

> **Branche `laravel`** : cette version remplace json-server par une **vraie API Laravel** et une **base de données MySQL**.
> L'interface React (Create React App) est la même ; seule la couche `src/services` a changé.
> La version d'origine (json-server + `db.json`) est sur la branche `main`.

## Architecture

```
Navigateur ── React (localhost:3000) ──axios + jeton Sanctum──▶ API Laravel (localhost:8000/api) ──Eloquent──▶ MySQL (base gestion_reparations)
```

| Couche | Technologie | Rôle |
|---|---|---|
| Interface | React 18, Create React App, React Router 6, Recharts | Écrans, formulaires, validation de confort |
| Services React | axios (`src/services`) | Appels HTTP vers l'API, ajout du jeton |
| API | **Laravel 12** (`backend/`) | Routes, contrôleurs, validation (FormRequest), droits (middleware + Policy), règles métier |
| Authentification | **Laravel Sanctum** | Jeton envoyé dans l'en-tête `Authorization: Bearer ...` |
| Données | **MySQL 8** (Laragon), migrations + seeders | Tables, clés étrangères, transactions |

La conception de la base (dictionnaire de données, **MCD, MLD, MPD**) est dans [`docs/conception`](docs/conception/README.md).

## Prérequis

- **Laragon** (fournit PHP 8.3, MySQL 8 et Composer) — ou XAMPP/WAMP avec PHP ≥ 8.2 et Composer
- **Node.js 18 ou plus** et npm
- PHP doit être dans le PATH : dans Laragon, *Menu → Tools → Path → Add Laragon to Path*, puis rouvrir le terminal. Vérifier avec `php -v`.

## Installation (une seule fois)

1. Démarrer **MySQL** dans Laragon (*Start All*) et créer la base `gestion_reparations` (HeidiSQL ou phpMyAdmin), ou en ligne de commande :
   ```bash
   mysql -u root -e "CREATE DATABASE gestion_reparations CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"
   ```
2. Installer l'API Laravel :
   ```bash
   cd backend
   composer install
   copy .env.example .env          # (cp sous Linux/Mac) — vérifier DB_DATABASE, DB_USERNAME, DB_PASSWORD
   php artisan key:generate
   php artisan migrate --seed      # crée les tables et insère les données de démonstration
   cd ..
   ```
3. Installer l'interface React :
   ```bash
   npm install
   copy .env.example .env          # REACT_APP_LARAVEL_API_URL=http://localhost:8000/api
   ```
   (Les messages « vulnerabilities » et « deprecated » de Create React App sont normaux, ne pas lancer `npm audit fix --force`.)

## Lancement

```bash
npm run dev
```
Cette commande démarre en même temps :
- l'API Laravel (`php artisan serve`) : http://localhost:8000/api
- l'application React : http://localhost:3000

MySQL doit être démarré dans Laragon.

| Script | Rôle |
|---|---|
| `npm run dev` | API + interface |
| `npm run server` | API Laravel seule |
| `npm run client` | React seul |
| `npm run db:reset` | Vide la base et remet les données de démonstration (`migrate:fresh --seed`) |
| `npm run test:api` | Lance les 32 tests automatisés de l'API (PHPUnit) |

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@repatrack.ma | admin123 |
| Technicien (Youssef Mansouri) | youssef@repatrack.ma | tech123 |

Les mots de passe sont **hachés avec bcrypt** dans la base (ils ne sont jamais stockés en clair).

## Fonctionnalités (cas d'utilisation)

- **S'authentifier** : jeton Sanctum, routes protégées côté React **et** côté API, déconnexion (le jeton est supprimé sur le serveur)
- **Administrateur** : clients, appareils, tickets (CRUD), assignation, stock des pièces, techniciens, utilisateurs, tableau de bord
- **Technicien** : voit uniquement ses tickets (filtré par l'API), change leur statut, ajoute des pièces, imprime la fiche
- **Workflow des statuts** : RECU → DIAGNOSTIC → (ATTENTE_PIECES) → REPARATION → PRET → LIVRE, et ANNULE avant la livraison. Chaque changement est enregistré dans `historique_statuts`. Impossible de livrer sans coût final.
- **Kanban** : glisser-déposer HTML5 (ou menu « Déplacer vers »)
- **Pièces** : ajout à un ticket dans une **transaction**, stock diminué automatiquement, refus si stock insuffisant, alerte de stock bas, prix figé sur la ligne
- **Coût total** = somme(quantité × prix unitaire) + main-d'œuvre
- **Fiche imprimable** : bouton « Imprimer » (`window.print`, règles `@media print`)

## Structure du projet

```
backend/                       API Laravel 12
  app/Models/                  modèles Eloquent (Ticket contient changerStatut(), ajouterPiece(), calculerCout())
  app/Http/Controllers/Api/    contrôleurs de ressources API
  app/Http/Requests/           validation des formulaires (FormRequest)
  app/Http/Resources/          transformation des modèles en JSON (snake_case -> camelCase)
  app/Http/Middleware/         VerifierRole (middleware "role:ADMIN")
  app/Policies/                TicketPolicy (un technicien n'accède qu'à ses tickets)
  app/Exceptions/              RegleMetierException (règle de gestion non respectée -> 422)
  bootstrap/app.php            alias de middleware et gestion des erreurs JSON
  database/migrations/         création des tables (MPD)
  database/seeders/            données de démonstration
  database/factories/          données aléatoires pour les tests
  routes/api.php               toutes les routes de l'API
  lang/fr/                     messages de validation en français
  tests/Feature/               tests automatisés (scénarios CT1 à CT14 du rapport)
docs/conception/               dictionnaire de données, règles de gestion, MCD, MLD, MPD
public/                        page HTML
src/                           application React (inchangée sauf services/ et quelques détails)
  services/                    appels axios vers l'API Laravel
  context/                     AuthContext (session + jeton dans localStorage)
  ...
```

## Routes de l'API

`php artisan route:list --path=api` (dans `backend/`) affiche la liste complète. Principales routes :

| Méthode et route | Usage | Accès |
|---|---|---|
| `POST /api/login` · `POST /api/logout` · `GET /api/moi` | Connexion, déconnexion, utilisateur connecté | Public / connecté |
| `GET /api/tickets` · `GET /api/tickets/{id}` | Liste et détail des tickets | Connecté (technicien : ses tickets) |
| `PATCH /api/tickets/{id}/statut` | Changer le statut (+ historique) | Technicien assigné, admin |
| `PATCH /api/tickets/{id}/cout-final` | Coût final | Technicien assigné, admin |
| `POST /api/tickets/{id}/pieces` · `DELETE /api/ticket-pieces/{id}` | Ajouter / retirer une pièce (+ stock) | Technicien assigné, admin |
| `POST /api/tickets` · `PUT /api/tickets/{id}` · `DELETE /api/tickets/{id}` | Créer, modifier, supprimer un ticket | Admin |
| `PATCH /api/tickets/{id}/assigner` | Assigner un technicien | Admin |
| `apiResource` clients, appareils, pieces, techniciens, utilisateurs | CRUD | Admin (lecture des pièces et techniciens : tous) |
| `GET /api/statistiques` | Indicateurs du tableau de bord | Admin |

## Choix techniques

- **Laravel 12** : le cours OFPPT (version 2025) présente Laravel 11 (pas de `Kernel.php`, middlewares déclarés dans `bootstrap/app.php`, `php artisan install:api`). Laravel 10 et 11 ne sont plus maintenus et Composer refuse de les installer à cause de failles de sécurité connues ; Laravel 12 garde exactement la même structure que Laravel 11.
- **Sanctum avec jetons** : le cours recommande Sanctum pour une application monopage (SPA) séparée du backend, avec nos propres routes d'authentification.
- **Règles métier côté serveur** : le navigateur ne peut plus contourner les règles (droits, workflow, stock). React garde une validation de confort pour des messages immédiats.
- **Transactions** (`DB::transaction` + `lockForUpdate`) : le ticket, le stock et l'historique sont modifiés ensemble ou pas du tout.
- **API Resources** : les colonnes MySQL sont en `snake_case` (convention Laravel) mais l'API renvoie les mêmes clés `camelCase` qu'avant, donc les pages React n'ont presque pas changé.
- **CORS** : seule l'adresse `FRONTEND_URL` (http://localhost:3000) peut appeler l'API depuis un navigateur.
- Les filtres, le tri et la pagination de la liste des tickets restent faits côté React (le jeu de données est petit), ce qui permet aussi de chercher par nom de client.

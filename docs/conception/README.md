# RépaTrack — Conception de la base de données (Merise)

Ce dossier contient la conception de la base de données MySQL de la version **Laravel** de RépaTrack :

| Fichier | Contenu |
|---|---|
| [`mcd.svg`](mcd.svg) / [`mcd.png`](mcd.png) | Modèle Conceptuel de Données (MCD), notation Merise |
| [`mld.svg`](mld.svg) / [`mld.png`](mld.png) | Modèle Logique de Données (MLD), schéma relationnel |
| [`repatrack_mpd.sql`](repatrack_mpd.sql) | Modèle Physique de Données (MPD) : script SQL MySQL 8, exporté de la base créée par les migrations |

Les images `.png` sont en haute résolution pour être insérées dans le rapport Word ; les `.svg` restent nets à n'importe quel zoom.

---

## 1. Dictionnaire de données

| Code | Signification | Type | Taille | Contrainte | Entité |
|---|---|---|---|---|---|
| id_client | Identifiant du client | Entier | — | Identifiant | CLIENT |
| nom | Nom complet du client | Texte | 100 | Obligatoire | CLIENT |
| telephone | Téléphone (05, 06 ou 07 + 8 chiffres) | Texte | 10 | Obligatoire, format | CLIENT |
| email | Adresse email | Texte | 150 | Obligatoire, format | CLIENT |
| notes | Remarques libres | Texte long | — | Facultatif | CLIENT |
| id_appareil | Identifiant de l'appareil | Entier | — | Identifiant | APPAREIL |
| type | Smartphone, Tablette ou Autre | Liste | — | Obligatoire | APPAREIL |
| marque | Marque | Texte | 50 | Obligatoire | APPAREIL |
| modele | Modèle | Texte | 100 | Obligatoire | APPAREIL |
| numero_serie | Numéro de série | Texte | 50 | Obligatoire | APPAREIL |
| id_ticket | Numéro du ticket | Entier | — | Identifiant | TICKET |
| probleme | Panne déclarée | Texte long | — | Obligatoire | TICKET |
| statut | RECU, DIAGNOSTIC, ATTENTE_PIECES, REPARATION, PRET, LIVRE, ANNULE | Liste | — | Défaut RECU | TICKET |
| priorite | BASSE, NORMALE, HAUTE, URGENTE | Liste | — | Défaut NORMALE | TICKET |
| date_creation | Date et heure de dépôt | Date-heure | — | Obligatoire | TICKET |
| date_livraison | Date et heure de livraison | Date-heure | — | Facultatif | TICKET |
| cout_estime | Devis annoncé au client (DH) | Décimal | 10,2 | ≥ 0 | TICKET |
| main_doeuvre | Coût de la main-d'œuvre (DH) | Décimal | 10,2 | ≥ 0 | TICKET |
| cout_final | Montant facturé (DH) | Décimal | 10,2 | Obligatoire pour livrer | TICKET |
| id_piece | Identifiant de la pièce | Entier | — | Identifiant | PIECE |
| nom | Désignation de la pièce | Texte | 150 | Obligatoire | PIECE |
| reference | Référence fournisseur | Texte | 50 | Unique | PIECE |
| stock | Quantité disponible | Entier | — | ≥ 0 | PIECE |
| prix_unitaire | Prix de vente actuel (DH) | Décimal | 10,2 | ≥ 0 | PIECE |
| seuil_alerte | Seuil de stock bas | Entier | — | ≥ 0 | PIECE |
| quantite | Quantité utilisée sur un ticket | Entier | — | ≥ 1 | *Utiliser* |
| prix_unitaire | Prix de la pièce au moment de l'ajout | Décimal | 10,2 | ≥ 0 | *Utiliser* |
| id_historique | Identifiant de la ligne d'historique | Entier | — | Identifiant relatif | HISTORIQUE_STATUT |
| ancien_statut | Statut précédent (vide à la création) | Liste | — | Facultatif | HISTORIQUE_STATUT |
| nouveau_statut | Nouveau statut | Liste | — | Obligatoire | HISTORIQUE_STATUT |
| date_changement | Date du changement | Date-heure | — | Obligatoire | HISTORIQUE_STATUT |
| id_technicien | Identifiant du technicien | Entier | — | Identifiant | TECHNICIEN |
| nom | Nom complet du technicien | Texte | 100 | Obligatoire | TECHNICIEN |
| specialite | Domaine de compétence | Texte | 150 | Obligatoire | TECHNICIEN |
| id_utilisateur | Identifiant du compte | Entier | — | Identifiant | UTILISATEUR |
| nom | Nom affiché | Texte | 100 | Obligatoire | UTILISATEUR |
| email | Identifiant de connexion | Texte | 150 | Unique | UTILISATEUR |
| mot_de_passe | Mot de passe **haché (bcrypt)** | Texte | 255 | Obligatoire | UTILISATEUR |
| role | ADMIN ou TECHNICIEN | Liste | — | Obligatoire | UTILISATEUR |

## 2. Règles de gestion

| Code | Règle | Où elle est appliquée |
|---|---|---|
| RG1 | Un client qui possède des appareils ne peut pas être supprimé | `ClientController@destroy` + clé étrangère `ON DELETE RESTRICT` |
| RG2 | Un appareil lié à des tickets ne peut pas être supprimé | `AppareilController@destroy` + `RESTRICT` |
| RG3 | Un technicien assigné à des tickets ou lié à un compte ne peut pas être supprimé | `TechnicienController@destroy` + `RESTRICT` |
| RG4 | Une pièce utilisée dans un ticket ne peut pas être supprimée | `PieceController@destroy` + `RESTRICT` |
| RG5 | Un nouveau ticket commence au statut RECU | `TicketController@store` + valeur par défaut de la colonne |
| RG6 | Seules les transitions du cycle de vie sont acceptées | `Ticket::changerStatut()` (constante `TRANSITIONS`) |
| RG7 | Un ticket ne peut pas être livré sans coût final | `Ticket::changerStatut()` |
| RG8 | Une pièce ne peut pas être ajoutée si le stock est insuffisant | `Ticket::ajouterPiece()` + `stock` UNSIGNED |
| RG9 | Un ticket livré ou annulé ne reçoit plus de pièces | `Ticket::ajouterPiece()` / `retirerLigne()` |
| RG10 | Retirer une pièce ou supprimer un ticket remet les quantités en stock | `Ticket::retirerLigne()` / `supprimer()` |
| RG11 | Supprimer un ticket supprime son historique et ses lignes de pièces | clés étrangères `ON DELETE CASCADE` |
| RG12 | Un technicien n'accède qu'aux tickets qui lui sont assignés | `TicketPolicy` + filtre de `TicketController@index` |
| RG13 | Coût total = somme (quantité × prix unitaire) + main-d'œuvre | `Ticket::calculerCout()` |
| RG14 *(nouvelle)* | Le prix d'une pièce est figé sur le ticket au moment de l'ajout | colonne `ticket_pieces.prix_unitaire` |
| RG15 *(nouvelle)* | Un technicien possède au plus un compte de connexion | index `UNIQUE` sur `utilisateurs.technicien_id` |
| RG16 *(nouvelle)* | Une pièce n'apparaît qu'une fois par ticket (on augmente la quantité) | index `UNIQUE (ticket_id, piece_id)` |

RG14 corrige la limite « prix non figé sur le ticket » citée dans le rapport. Les modifications du stock et du ticket sont faites dans une **transaction** (`DB::transaction`), ce qui corrige aussi la limite « opérations non atomiques ».

## 3. Modèle Conceptuel de Données (MCD)

![MCD de RépaTrack](mcd.png)

### Entités

| Entité | Identifiant | Propriétés |
|---|---|---|
| CLIENT | id | nom, telephone, email, notes |
| APPAREIL | id | type, marque, modele, numero_serie |
| TICKET | id | probleme, statut, priorite, date_creation, date_livraison, cout_estime, main_doeuvre, cout_final |
| PIECE | id | nom, reference, stock, prix_unitaire, seuil_alerte |
| TECHNICIEN | id | nom, specialite |
| UTILISATEUR | id | nom, email, mot_de_passe, role |
| HISTORIQUE_STATUT | id (relatif au ticket) | ancien_statut, nouveau_statut, date_changement |

### Associations et cardinalités

| Association | Entité A | Card. A | Entité B | Card. B | Lecture |
|---|---|---|---|---|---|
| **Posséder** | CLIENT | 0,n | APPAREIL | 1,1 | Un client possède 0 à n appareils ; un appareil appartient à un seul client. |
| **Concerner** | APPAREIL | 0,n | TICKET | 1,1 | Un appareil peut avoir plusieurs réparations ; un ticket concerne un seul appareil. |
| **Être assigné** | TECHNICIEN | 0,n | TICKET | 0,1 | Un technicien traite 0 à n tickets ; un ticket a 0 ou 1 technicien (pas encore assigné à la création). |
| **Utiliser** *(quantite, prix_unitaire)* | TICKET | 0,n | PIECE | 0,n | Un ticket utilise 0 à n pièces ; une pièce sert dans 0 à n tickets. |
| **Historiser** | TICKET | 1,n | HISTORIQUE_STATUT | (1,1) | Un ticket a au moins une ligne d'historique (RECU) ; une ligne appartient à un seul ticket et n'existe pas sans lui. |
| **Disposer** | TECHNICIEN | 0,1 | UTILISATEUR | 0,1 | Un technicien a au plus un compte ; un compte est lié à au plus un technicien (l'administrateur n'en a pas). |

Le ticket n'est **pas** relié directement au client : on retrouve le client par l'appareil, ce qui évite une donnée redondante.

## 4. Passage du MCD au MLD

Règles de passage appliquées :

1. **Chaque entité devient une table** ; son identifiant devient la clé primaire `id`.
2. **Association binaire (1,1) — (0,n)** (*Posséder*, *Concerner*, *Historiser*) : la clé primaire du côté `n` migre comme **clé étrangère** dans la table du côté `1,1` (ex. `appareils.client_id`).
3. **Association (0,1) — (0,n)** (*Être assigné*) : même règle, mais la clé étrangère accepte `NULL` (`tickets.technicien_id`).
4. **Association (0,1) — (0,1)** (*Disposer*) : la clé étrangère est placée d'un seul côté (`utilisateurs.technicien_id`), avec une contrainte `UNIQUE` pour garder le « au plus 1 ».
5. **Association (0,n) — (0,n)** (*Utiliser*) : elle devient une **table d'association** `ticket_pieces` qui reçoit les deux clés étrangères et les propriétés de l'association (`quantite`, `prix_unitaire`).
6. **Identification relative** (*Historiser*, cardinalité (1,1)) : la table `historique_statuts` reçoit `ticket_id`, avec suppression en cascade (composition).

> En Merise pur, la clé primaire de `ticket_pieces` serait le couple `(#ticket_id, #piece_id)`. Laravel préfère une clé `id` auto-incrémentée sur chaque table : on garde donc `id` comme clé primaire et on ajoute une contrainte `UNIQUE (ticket_id, piece_id)`, ce qui garantit exactement la même règle.

## 5. Modèle Logique de Données (MLD)

Notation : clé primaire <u>soulignée</u>, clé étrangère précédée de `#`.

- **techniciens** (<u>id</u>, nom, specialite)
- **utilisateurs** (<u>id</u>, nom, email, mot_de_passe, role, #technicien_id)
- **clients** (<u>id</u>, nom, telephone, email, notes)
- **appareils** (<u>id</u>, #client_id, type, marque, modele, numero_serie)
- **pieces** (<u>id</u>, nom, reference, stock, prix_unitaire, seuil_alerte)
- **tickets** (<u>id</u>, #appareil_id, #technicien_id, probleme, statut, priorite, date_creation, date_livraison, cout_estime, main_doeuvre, cout_final)
- **ticket_pieces** (<u>id</u>, #ticket_id, #piece_id, quantite, prix_unitaire)
- **historique_statuts** (<u>id</u>, #ticket_id, ancien_statut, nouveau_statut, date_changement)

![MLD de RépaTrack](mld.png)

## 6. Modèle Physique de Données (MPD)

Le MPD est la base **MySQL 8** réelle. Il est créé par les **migrations Laravel** (`php artisan migrate`), et le script SQL équivalent est dans [`repatrack_mpd.sql`](repatrack_mpd.sql).

Choix physiques :

- Moteur **InnoDB** (gère les clés étrangères et les transactions), jeu de caractères **utf8mb4** (accents, symboles).
- Clés primaires `BIGINT UNSIGNED AUTO_INCREMENT` ; clés étrangères de même type.
- Montants en `DECIMAL(10,2)` (pas de `FLOAT` : pas d'erreur d'arrondi sur l'argent).
- `stock`, `quantite`, `seuil_alerte` en `INT UNSIGNED` : la base refuse un stock négatif.
- Listes fermées (statut, priorité, rôle, type) en `ENUM`.
- `ON DELETE RESTRICT` pour RG1 à RG4, `ON DELETE CASCADE` pour RG11, `ON UPDATE CASCADE` partout.
- Colonnes techniques `created_at` / `updated_at` ajoutées par Laravel (`$table->timestamps()`).

### Correspondance table ↔ migration ↔ modèle Eloquent

| Table | Migration (`backend/database/migrations`) | Modèle (`backend/app/Models`) | Relations Eloquent |
|---|---|---|---|
| techniciens | `..._000001_create_techniciens_table` | `Technicien` | `hasMany(Ticket)`, `hasOne(Utilisateur)` |
| utilisateurs | `..._000002_create_utilisateurs_table` | `Utilisateur` | `belongsTo(Technicien)` |
| clients | `..._000003_create_clients_table` | `Client` | `hasMany(Appareil)`, `hasManyThrough(Ticket, Appareil)` |
| appareils | `..._000004_create_appareils_table` | `Appareil` | `belongsTo(Client)`, `hasMany(Ticket)` |
| pieces | `..._000005_create_pieces_table` | `Piece` | `belongsToMany(Ticket)` via `ticket_pieces` |
| tickets | `..._000006_create_tickets_table` | `Ticket` | `belongsTo(Appareil)`, `belongsTo(Technicien)`, `hasMany(TicketPiece)`, `hasMany(HistoriqueStatut)`, `belongsToMany(Piece)` |
| ticket_pieces | `..._000007_create_ticket_pieces_table` | `TicketPiece` | `belongsTo(Ticket)`, `belongsTo(Piece)` |
| historique_statuts | `..._000008_create_historique_statuts_table` | `HistoriqueStatut` | `belongsTo(Ticket)` |

La table technique `personal_access_tokens` (jetons de connexion Laravel Sanctum) et la table `migrations` (suivi des migrations) ne font pas partie du MCD : elles ne représentent pas des données de l'atelier.

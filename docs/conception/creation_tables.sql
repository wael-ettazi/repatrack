-- RépaTrack : création des tables (MySQL 8), équivalent des migrations Laravel

CREATE DATABASE IF NOT EXISTS gestion_reparations
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gestion_reparations;

CREATE TABLE techniciens (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom         VARCHAR(100) NOT NULL,
  specialite  VARCHAR(150) NOT NULL,
  created_at  TIMESTAMP NULL,
  updated_at  TIMESTAMP NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE utilisateurs (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom            VARCHAR(100) NOT NULL,
  email          VARCHAR(150) NOT NULL,
  mot_de_passe   VARCHAR(255) NOT NULL,              -- haché (bcrypt)
  role           ENUM('ADMIN','TECHNICIEN') NOT NULL,
  technicien_id  BIGINT UNSIGNED NULL,
  created_at     TIMESTAMP NULL,
  updated_at     TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY utilisateurs_email_unique (email),
  UNIQUE KEY utilisateurs_technicien_id_unique (technicien_id),
  CONSTRAINT utilisateurs_technicien_id_foreign
    FOREIGN KEY (technicien_id) REFERENCES techniciens (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE clients (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom         VARCHAR(100) NOT NULL,
  telephone   VARCHAR(10) NOT NULL,
  email       VARCHAR(150) NOT NULL,
  notes       TEXT NULL,
  created_at  TIMESTAMP NULL,
  updated_at  TIMESTAMP NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE appareils (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  client_id     BIGINT UNSIGNED NOT NULL,
  type          ENUM('Smartphone','Tablette','Autre') NOT NULL,
  marque        VARCHAR(50) NOT NULL,
  modele        VARCHAR(100) NOT NULL,
  numero_serie  VARCHAR(50) NOT NULL,
  created_at    TIMESTAMP NULL,
  updated_at    TIMESTAMP NULL,
  PRIMARY KEY (id),
  CONSTRAINT appareils_client_id_foreign
    FOREIGN KEY (client_id) REFERENCES clients (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE pieces (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nom            VARCHAR(150) NOT NULL,
  reference      VARCHAR(50) NOT NULL,
  stock          INT UNSIGNED NOT NULL DEFAULT 0,
  prix_unitaire  DECIMAL(10,2) NOT NULL,
  seuil_alerte   INT UNSIGNED NOT NULL DEFAULT 0,
  created_at     TIMESTAMP NULL,
  updated_at     TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY pieces_reference_unique (reference)
) ENGINE=InnoDB;

CREATE TABLE tickets (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  appareil_id     BIGINT UNSIGNED NOT NULL,
  technicien_id   BIGINT UNSIGNED NULL,
  probleme        TEXT NOT NULL,
  statut          ENUM('RECU','DIAGNOSTIC','ATTENTE_PIECES','REPARATION','PRET','LIVRE','ANNULE')
                  NOT NULL DEFAULT 'RECU',
  priorite        ENUM('BASSE','NORMALE','HAUTE','URGENTE') NOT NULL DEFAULT 'NORMALE',
  date_creation   DATETIME NOT NULL,
  date_livraison  DATETIME NULL,
  cout_estime     DECIMAL(10,2) NOT NULL DEFAULT 0,
  main_doeuvre    DECIMAL(10,2) NOT NULL DEFAULT 0,
  cout_final      DECIMAL(10,2) NULL,
  created_at      TIMESTAMP NULL,
  updated_at      TIMESTAMP NULL,
  PRIMARY KEY (id),
  CONSTRAINT tickets_appareil_id_foreign
    FOREIGN KEY (appareil_id) REFERENCES appareils (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT tickets_technicien_id_foreign
    FOREIGN KEY (technicien_id) REFERENCES techniciens (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE ticket_pieces (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ticket_id      BIGINT UNSIGNED NOT NULL,
  piece_id       BIGINT UNSIGNED NOT NULL,
  quantite       INT UNSIGNED NOT NULL,
  prix_unitaire  DECIMAL(10,2) NOT NULL,             -- prix copié à l'ajout
  created_at     TIMESTAMP NULL,
  updated_at     TIMESTAMP NULL,
  PRIMARY KEY (id),
  UNIQUE KEY ticket_pieces_ticket_id_piece_id_unique (ticket_id, piece_id),
  CONSTRAINT ticket_pieces_ticket_id_foreign
    FOREIGN KEY (ticket_id) REFERENCES tickets (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT ticket_pieces_piece_id_foreign
    FOREIGN KEY (piece_id) REFERENCES pieces (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE historique_statuts (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  ticket_id        BIGINT UNSIGNED NOT NULL,
  ancien_statut    ENUM('RECU','DIAGNOSTIC','ATTENTE_PIECES','REPARATION','PRET','LIVRE','ANNULE') NULL,
  nouveau_statut   ENUM('RECU','DIAGNOSTIC','ATTENTE_PIECES','REPARATION','PRET','LIVRE','ANNULE') NOT NULL,
  date_changement  DATETIME NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT historique_statuts_ticket_id_foreign
    FOREIGN KEY (ticket_id) REFERENCES tickets (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

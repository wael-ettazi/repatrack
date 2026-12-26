// Génère db.json (données de test). Usage : npm run db:reset
// Les dates sont calculées par rapport à aujourd'hui, ou à la date donnée en paramètre :
//   node scripts/genererDb.js 2026-11-08T20:00:12   (données des captures du rapport)
const fs = require("fs");
const path = require("path");

const ORDRE = ["RECU", "DIAGNOSTIC", "ATTENTE_PIECES", "REPARATION", "PRET", "LIVRE"];

const clients = [
  ["Amine El Idrissi", "0661234501", "amine.elidrissi@gmail.com", "Client fidèle"],
  ["Fatima Zahra Bennani", "0662345602", "fz.bennani@gmail.com", ""],
  ["Youssef Alaoui", "0663456703", "y.alaoui@hotmail.com", "Préfère être appelé après 17h"],
  ["Khadija Tazi", "0664567804", "khadija.tazi@gmail.com", ""],
  ["Omar Benjelloun", "0665678905", "omar.benj@yahoo.fr", "Revendeur, remise possible"],
  ["Salma Chraibi", "0666789006", "salma.chraibi@gmail.com", ""],
  ["Mehdi Lahlou", "0667890107", "mehdi.lahlou@gmail.com", ""],
  ["Imane Berrada", "0668901208", "imane.berrada@gmail.com", "Étudiante"],
].map((c, i) => ({ id: i + 1, nom: c[0], telephone: c[1], email: c[2], notes: c[3] }));

const appareils = [
  [1, "Smartphone", "Apple", "iPhone 12", "F17Z8K2LQ1"],
  [1, "Smartphone", "Samsung", "Galaxy A52", "R58N30ABCDE"],
  [2, "Smartphone", "Xiaomi", "Redmi Note 11", "XM11N0045678"],
  [3, "Smartphone", "Apple", "iPhone 11", "DX3H7P9QK2"],
  [4, "Smartphone", "Huawei", "P30 Lite", "HW30L7788990"],
  [5, "Smartphone", "Samsung", "Galaxy S21", "R5CR20FGHIJ"],
  [5, "Tablette", "Apple", "iPad 9", "DMPX4Q1RL3"],
  [6, "Smartphone", "Oppo", "Reno 6", "OP6R0099123"],
  [7, "Smartphone", "Apple", "iPhone 13", "G6V2M8TNW4"],
  [8, "Smartphone", "Xiaomi", "Poco X3", "PX3N0067890"],
].map((a, i) => ({ id: i + 1, clientId: a[0], type: a[1], marque: a[2], modele: a[3], numeroSerie: a[4] }));

const techniciens = [
  ["Youssef Mansouri", "Écrans et vitres"],
  ["Karim Ouazzani", "Cartes mères et micro-soudure"],
  ["Salma Idrissi", "Batteries et connecteurs"],
].map((t, i) => ({ id: i + 1, nom: t[0], specialite: t[1] }));

const utilisateurs = [
  { id: 1, nom: "Administrateur", email: "admin@repatrack.ma", motDePasse: "admin123", role: "ADMIN", technicienId: null },
  { id: 2, nom: "Youssef Mansouri", email: "youssef@repatrack.ma", motDePasse: "tech123", role: "TECHNICIEN", technicienId: 1 },
];

const pieces = [
  ["Écran iPhone 12 OLED", "ECR-IP12", 6, 900, 3],
  ["Écran iPhone 11 LCD", "ECR-IP11", 2, 550, 3],
  ["Écran iPhone 13 OLED", "ECR-IP13", 4, 1100, 2],
  ["Écran Samsung A52", "ECR-SA52", 5, 650, 3],
  ["Écran Redmi Note 11", "ECR-RN11", 1, 380, 2],
  ["Batterie iPhone 11", "BAT-IP11", 12, 250, 4],
  ["Batterie Samsung S21", "BAT-SS21", 7, 300, 3],
  ["Batterie Huawei P30 Lite", "BAT-HP30", 3, 180, 3],
  ["Batterie Poco X3", "BAT-PX3", 8, 200, 3],
  ["Connecteur de charge USB-C", "CON-USBC", 20, 60, 5],
  ["Connecteur Lightning", "CON-LIGHT", 15, 70, 5],
  ["Caméra arrière Reno 6", "CAM-OR6", 0, 320, 2],
].map((p, i) => ({ id: i + 1, nom: p[0], reference: p[1], stock: p[2], prixUnitaire: p[3], seuilAlerte: p[4] }));

// [appareilId, technicienId|null, probleme, statut, priorite, joursAvant, coutEstime, mainDoeuvre, coutFinal|null, [[pieceId, qte]]]
const defTickets = [
  [1, 1, "Écran cassé après une chute", "LIVRE", "NORMALE", 9, 1000, 100, 1000, [[1, 1]]],
  [2, 1, "Batterie qui se vide très vite", "LIVRE", "BASSE", 7, 350, 50, 350, [[7, 1]]],
  [3, 3, "Ne charge plus", "LIVRE", "NORMALE", 5, 130, 70, 130, [[10, 1]]],
  [4, 1, "Écran noir, téléphone allumé", "PRET", "HAUTE", 9, 650, 100, 650, [[2, 1]]],
  [5, 3, "Batterie gonflée", "PRET", "URGENTE", 7, 280, 100, 280, [[8, 1]]],
  [6, 2, "Téléphone tombé dans l'eau", "REPARATION", "HAUTE", 6, 400, 400, null, []],
  [9, 1, "Vitre arrière et écran fissurés", "REPARATION", "NORMALE", 5, 1250, 150, null, [[3, 1]]],
  [8, 2, "Caméra arrière floue", "ATTENTE_PIECES", "NORMALE", 5, 420, 100, null, []],
  [10, 1, "Écran tactile qui ne répond plus", "ATTENTE_PIECES", "HAUTE", 4, 480, 100, null, []],
  [7, 2, "Bouton power bloqué", "DIAGNOSTIC", "BASSE", 3, 150, 150, null, []],
  [3, 3, "Redémarrages intempestifs", "DIAGNOSTIC", "NORMALE", 2, 200, 200, null, []],
  [1, null, "Haut-parleur sans son", "RECU", "NORMALE", 1, 120, 120, null, []],
  [4, null, "Face ID ne fonctionne plus", "RECU", "HAUTE", 1, 300, 300, null, []],
  [2, null, "Écran avec lignes vertes", "RECU", "URGENTE", 0, 700, 100, null, []],
  [5, 1, "Réparation refusée par le client (trop cher)", "ANNULE", "BASSE", 14, 600, 0, null, []],
];

const AUJ = process.argv[2] ? new Date(process.argv[2]) : new Date();
// Heure locale, comme maintenantISO() dans src/utils/format.js
const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
const ajouterJours = (d, n) => new Date(d.getTime() + n * 86400000);

const tickets = [];
const ticketPieces = [];
const historiqueStatuts = [];

defTickets.forEach((t, i) => {
  const id = i + 1;
  const creation = ajouterJours(AUJ, -t[5]);
  const statut = t[3];
  // Livré : date de livraison = aujourd hui (quelques heures avant), donc dans le mois courant
  const dateLivraison = statut === "LIVRE" ? iso(new Date(AUJ.getTime() - id * 3600000)) : null;

  // Chemin de statuts parcouru (ANNULE : arrêt au diagnostic)
  const chemin = statut === "ANNULE" ? ["RECU", "DIAGNOSTIC", "ANNULE"] : ORDRE.slice(0, ORDRE.indexOf(statut) + 1);
  let precedent = null;
  chemin.forEach((s, k) => {
    historiqueStatuts.push({
      id: historiqueStatuts.length + 1,
      ticketId: id,
      ancienStatut: precedent,
      nouveauStatut: s,
      dateChangement: s === "LIVRE" ? dateLivraison : iso(ajouterJours(creation, k * Math.min(2, t[5] / chemin.length))),
    });
    precedent = s;
  });


  tickets.push({
    id,
    appareilId: t[0],
    technicienId: t[1],
    probleme: t[2],
    statut,
    priorite: t[4],
    dateCreation: iso(creation),
    dateLivraison,
    coutEstime: t[6],
    mainDoeuvre: t[7],
    coutFinal: t[8],
  });

  t[9].forEach(([pieceId, quantite]) => {
    // Prix copié sur la ligne : il ne change plus si le prix de la pièce est modifié
    const prixUnitaire = pieces.find((p) => p.id === pieceId).prixUnitaire;
    ticketPieces.push({ id: ticketPieces.length + 1, ticketId: id, pieceId, quantite, prixUnitaire });
  });
});

const db = { utilisateurs, clients, appareils, techniciens, tickets, pieces, ticketPieces, historiqueStatuts };
fs.writeFileSync(path.join(__dirname, "..", "db.json"), JSON.stringify(db, null, 2), "utf8");
console.log("db.json généré :", Object.entries(db).map(([k, v]) => `${k}=${v.length}`).join(", "));

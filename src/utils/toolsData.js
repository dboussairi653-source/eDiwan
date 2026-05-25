export const TOOLS_DATA = {
  // DAI - Affaires Intérieures
  'associations': {
    title: "Registre Provincial des Associations",
    headers: ["Nom Association", "Domaine", "Dernier PV"],
    items: [
      { name: "Assoc. Sportive Doukkala", meta: "Sport", sub: "10/01/2024", status: "Conforme" },
      { name: "Croissant Rouge El Jadida", meta: "Social", sub: "Renouvellement", status: "En cours" },
      { name: "Amicale des Commerçants", meta: "Pro", sub: "Dossier Incomplet", status: "À traiter" }
    ]
  },
  'securite': {
    title: "Journal de Sécurité & Vigilance",
    headers: ["Type d'Alerte", "Localisation", "Gravité"],
    items: [
      { name: "Patrouille Port", meta: "Zone Portuaire", sub: "Normale", status: "Validé" },
      { name: "Vigilance Météo", meta: "Province", sub: "Orange", status: "Alerte" },
      { name: "Incident Manifestation", meta: "Place Mohammed V", sub: "Basse", status: "Clôturé" }
    ]
  },
  'decisions': {
    title: "Registre des Arrêtés & Décisions",
    headers: ["N° de Décision", "Objet", "Signataire"],
    items: [
      { name: "Décision 2024/128", meta: "Nomination Chef", sub: "Gouverneur", status: "Signé" },
      { name: "Arrêté Préfectoral 45/A", meta: "Interdiction Circul.", sub: "SG", status: "Publié" },
      { name: "Circulaire 03", meta: "Horaires Ramadan", sub: "Cabinet", status: "Enregistré" }
    ]
  },

  // DCT - Collectivités Territoriales
  'communes': {
    title: "Tutelle & Suivi des Communes",
    headers: ["Commune", "Acte", "Statut Tutelle"],
    items: [
      { name: "Urbaine El Jadida", meta: "Budget 2024", sub: "Validé Province", status: "Terminé" },
      { name: "Rurale Moulay Abdallah", meta: "Aménagement", sub: "En examen", status: "En cours" },
      { name: "Haouzia", meta: "Convention", sub: "Attente Signature", status: "À traiter" }
    ]
  },
  'elections': {
    title: "Listes Électorales",
    headers: ["Circonscription", "Opération", "Mise à jour"],
    items: [
      { name: "Bureau N°12", meta: "Révision", sub: "+125 Inscrits", status: "Clôturé" },
      { name: "Circonscription A", meta: "Radiation", sub: "Vérif CNI", status: "En cours" }
    ]
  },
  'finances': {
    title: "Finances Locales",
    headers: ["Code Budgétaire", "Désignation", "Crédits"],
    items: [
      { name: "Fonc. 2024", meta: "Collectivité DCT", sub: "12.500.000 DH", status: "Engagé" },
      { name: "Equip. Rural", meta: "TVA", sub: "3.200.000 DH", status: "En cours" }
    ]
  },

  // DAA - Affaires Administratives
  'actes': {
    title: "Actes Administratifs",
    headers: ["Type d'Acte", "Demandeur", "Date"],
    items: [
      { name: "Légalisation", meta: "M. Khalid", sub: "12/05", status: "Signé" },
      { name: "Copie Conforme", meta: "Sté X", sub: "11/05", status: "Prêt" }
    ]
  },
  'archives': {
    title: "Archives Centrales",
    headers: ["Référence", "Boîte", "Année"],
    items: [
      { name: "ARC-2010-01", meta: "B-45", sub: "2010", status: "Archivé" },
      { name: "ARC-2022-12", meta: "B-02", sub: "2022", status: "En Boîte" }
    ]
  },

  // DAS - Action Sociale (INDH)
  'aide': {
    title: "Dossiers d'Aide Sociale",
    headers: ["Bénéficiaire", "Besoin", "Statut Aide"],
    items: [
      { name: "Famille Bensaleh", meta: "Scolarité", sub: "Validé", status: "Payé" },
      { name: "Mme Zahra", meta: "Santé", sub: "Enquête", status: "En cours" }
    ]
  },
  'ramed': {
    title: "Registre RAMED/AMO",
    headers: ["Nom", "CNI", "Validité"],
    items: [
      { name: "M. Ahmed", meta: "M12345", sub: "2025", status: "Actif" },
      { name: "Mme Fatima", meta: "M98765", sub: "Expiré", status: "À Renouv." }
    ]
  },

  // DUE - Urbanisme
  'permis': {
    title: "Permis de Construire",
    headers: ["N° Dossier", "Demandeur", "Avis"],
    items: [
      { name: "Villa-2024-01", meta: "M. Driss", sub: "Favorable", status: "Délivré" },
      { name: "Immeuble R+4", meta: "Immo Mazagan", sub: "Réserve", status: "En cours" }
    ]
  },
  'infractions': {
    title: "Infractions Urbanisme",
    headers: ["Site", "Nature", "Sanction"],
    items: [
      { name: "Lot. Al Amal", meta: "Sursurfaces", sub: "Amende", status: "Notifié" },
      { name: "Ancienne Médina", meta: "Démolition", sub: "Arrêt Chantier", status: "Urgent" }
    ]
  },

  // DBF - Budget & Finances
  'marches': {
    title: "Marchés Publics",
    headers: ["N° Marché", "Objet", "Montant"],
    items: [
      { name: "12/2024", meta: "Eclairage", sub: "2.4M DH", status: "Ouvert" },
      { name: "05/2024", meta: "Fourniture", sub: "450k DH", status: "Signé" }
    ]
  },

  // DRH - Ressources Humaines
  'conges': {
    title: "Gestion des Congés",
    headers: ["Agent", "Type", "Reste"],
    items: [
      { name: "Khalid (DAI)", meta: "Annuel", sub: "12 jours", status: "Accordé" },
      { name: "Mina (DCT)", meta: "Maladie", sub: "3 jours", status: "En cours" }
    ]
  },
  'mutations': {
    title: "Mutations & Affectations",
    headers: ["Agent", "De", "Vers"],
    items: [
      { name: "M. Samir", meta: "DCT", sub: "DAI", status: "Validé" }
    ]
  },

  // DSI - Informatique
  'tickets': {
    title: "Tickets Support IT",
    headers: ["Service", "Problème", "Délai"],
    items: [
      { name: "RH", meta: "Imprimante", sub: "2h", status: "Ouvert" },
      { name: "Comptabilité", meta: "Gid", sub: "Immédiat", status: "En cours" }
    ]
  },

  // DEJ - Juridique
  'contentieux': {
    title: "Affaires Contentieuses",
    headers: ["Partie adverse", "Tribunal", "Phase"],
    items: [
      { name: "Sté Travaux X", meta: "T. Adm", sub: "Appel", status: "En cours" }
    ]
  },

  // DEE - Equipement
  'travaux': {
    title: "Chantiers & Travaux",
    headers: ["Localisation", "Projet", "Avancement"],
    items: [
      { name: "Sidi Bouzid", meta: "Route Côtière", sub: "85%", status: "En cours" }
    ]
  },

  // DAE - Economie
  'investissements': {
    title: "Projets Investissement",
    headers: ["Porteur", "Secteur", "Statut"],
    items: [
      { name: "Hotel Mazagan", meta: "Tourisme", sub: "Extension", status: "Validé" }
    ]
  },

  // DTC - Transport
  'autorisations': {
    title: "Autorisations Transport",
    headers: ["N° Agrément", "Propriétaire", "Type"],
    items: [
      { name: "TAXI-125", meta: "M. Ahmed", sub: "Grand Taxi", status: "Valide" }
    ]
  },

  // DSE - Santé/Educ
  'etablissements': {
    title: "Etablissements Scolaires",
    headers: ["Nom", "Zone", "Effectif"],
    items: [
      { name: "Lycée Al Khawarizmi", meta: "Urbaine", sub: "1250", status: "OK" }
    ]
  },

  // DAP - Appro
  'stocks': {
    title: "Gestion des Stocks",
    headers: ["Article", "Quantité", "Seuil"],
    items: [
      { name: "Papier A4", meta: "500 rames", sub: "100", status: "Stock OK" }
    ]
  },

  // DCM - Communication
  'communiques': {
    title: "Communiqués Presse",
    headers: ["Titre", "Date Diffusion", "Média"],
    items: [
      { name: "Lancement INDH", meta: "12/05", sub: "Journal Officiel", status: "Diffusé" }
    ]
  },

  // DCU - Culture
  'evenements': {
    title: "Agenda Culturel",
    headers: ["Evénement", "Lieu", "Date"],
    items: [
      { name: "Festival Malhoun", meta: "Parc Mohammed V", sub: "15/06", status: "Préparation" }
    ]
  },

  // DCO - Coopération
  'conventions': {
    title: "Conventions & Accords",
    headers: ["Partenaire", "Objet", "Année"],
    items: [
      { name: "Région PACA", meta: "Agriculture", sub: "2023", status: "Actif" }
    ]
  },

  // DPT - Patrimoine
  'inventaire': {
    title: "Patrimoine Immobilier",
    headers: ["Bien", "Localisation", "Valeur Est."],
    items: [
      { name: "Bâtiment Admin B", meta: "Centre Ville", sub: "12M DH", status: "Propriété" }
    ]
  }
};

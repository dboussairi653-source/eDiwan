// Configuration des 18 divisions avec leurs espaces et fonctionnalités propres
export const DIVISIONS_CONFIG = [
  {
    code: 'DAI',
    name: 'Affaires Intérieures',
    fullName: 'DAI - Affaires Intérieures',
    email: 'chef.dai@diwan.ma',
    color: '#3b82f6',
    bgColor: 'bg-blue-500',
    lightColor: 'bg-blue-50',
    textColor: 'text-blue-600',
    borderColor: 'border-blue-200',
    features: [
      { id: 'associations', label: 'Registre des Associations', icon: 'Users', desc: 'Suivi des dossiers et agréments' },
      { id: 'securite', label: 'Sécurité Publique', icon: 'Shield', desc: 'Rapports et incidents' },
      { id: 'decisions', label: 'Décisions Préfectorales', icon: 'FileCheck', desc: 'Suivi des décisions officielles' },
    ]
  },
  {
    code: 'DCT',
    name: 'Collectivités Territoriales',
    fullName: 'DCT - Collectivités Territoriales',
    email: 'chef.dct@diwan.ma',
    color: '#8b5cf6',
    bgColor: 'bg-violet-500',
    lightColor: 'bg-violet-50',
    textColor: 'text-violet-600',
    borderColor: 'border-violet-200',
    features: [
      { id: 'communes', label: 'Suivi des Communes', icon: 'Building2', desc: 'Tutelle et contrôle' },
      { id: 'elections', label: 'Registre Electoral', icon: 'Vote', desc: 'Données électorales' },
      { id: 'finances', label: 'Finances Locales', icon: 'TrendingUp', desc: 'Budgets des collectivités' },
    ]
  },
  {
    code: 'DAA',
    name: 'Affaires Administratives',
    fullName: 'DAA - Affaires Administratives',
    email: 'chef.daa@diwan.ma',
    color: '#06b6d4',
    bgColor: 'bg-cyan-500',
    lightColor: 'bg-cyan-50',
    textColor: 'text-cyan-600',
    borderColor: 'border-cyan-200',
    features: [
      { id: 'actes', label: 'Actes Administratifs', icon: 'Stamp', desc: 'Légalisations et certifications' },
      { id: 'archives', label: 'Archives Centrales', icon: 'Archive', desc: 'Gestion documentaire' },
      { id: 'personnel', label: 'Suivi du Personnel', icon: 'UserCog', desc: 'Dossiers administratifs' },
    ]
  },
  {
    code: 'DAS',
    name: 'Action Sociale',
    fullName: 'DAS - Action Sociale',
    email: 'chef.das@diwan.ma',
    color: '#ec4899',
    bgColor: 'bg-pink-500',
    lightColor: 'bg-pink-50',
    textColor: 'text-pink-600',
    borderColor: 'border-pink-200',
    features: [
      { id: 'aide', label: 'Dossiers d\'Aide Sociale', icon: 'Heart', desc: 'Familles en situation précaire' },
      { id: 'ramed', label: 'Registre RAMED', icon: 'CreditCard', desc: 'Couverture médicale' },
      { id: 'programmes', label: 'Programmes Sociaux', icon: 'BookOpen', desc: 'Initiatives et projets' },
    ]
  },
  {
    code: 'DUE',
    name: 'Urbanisme & Environnement',
    fullName: 'DUE - Urbanisme & Environnement',
    email: 'chef.due@diwan.ma',
    color: '#10b981',
    bgColor: 'bg-emerald-500',
    lightColor: 'bg-emerald-50',
    textColor: 'text-emerald-600',
    borderColor: 'border-emerald-200',
    features: [
      { id: 'permis', label: 'Permis de Construire', icon: 'HardHat', desc: 'Autorisations et refus' },
      { id: 'infractions', label: 'Infractions Urbanistiques', icon: 'AlertTriangle', desc: 'Suivi des infractions' },
      { id: 'plans', label: "Plans d'Aménagement", icon: 'Map', desc: 'Documents cartographiques' },
    ]
  },
  {
    code: 'DBF',
    name: 'Budget & Finances',
    fullName: 'DBF - Budget & Finances',
    email: 'chef.dbf@diwan.ma',
    color: '#f59e0b',
    bgColor: 'bg-amber-500',
    lightColor: 'bg-amber-50',
    textColor: 'text-amber-600',
    borderColor: 'border-amber-200',
    features: [
      { id: 'budget', label: 'Budget Prévisionnel', icon: 'PieChart', desc: 'Suivi des enveloppes' },
      { id: 'marches', label: 'Marchés Publics', icon: 'FileText', desc: 'Appels d\'offres et contrats' },
      { id: 'ordo', label: 'Ordonnancement', icon: 'CheckSquare', desc: 'Paiements et dépenses' },
    ]
  },
  {
    code: 'DRH',
    name: 'Ressources Humaines',
    fullName: 'DRH - Ressources Humaines',
    email: 'chef.drh@diwan.ma',
    color: '#ef4444',
    bgColor: 'bg-red-500',
    lightColor: 'bg-red-50',
    textColor: 'text-red-600',
    borderColor: 'border-red-200',
    features: [
      { id: 'conges', label: 'Gestion des Congés', icon: 'Calendar', desc: 'Planning et absences' },
      { id: 'mutations', label: 'Mutations & Affectations', icon: 'ArrowRightLeft', desc: 'Mobilité du personnel' },
      { id: 'evaluations', label: 'Évaluations Annuelles', icon: 'Star', desc: 'Notation et performance' },
    ]
  },
  {
    code: 'DSI',
    name: "Systèmes d'Information",
    fullName: "DSI - Systèmes d'Information",
    email: 'chef.dsi@diwan.ma',
    color: '#6366f1',
    bgColor: 'bg-indigo-500',
    lightColor: 'bg-indigo-50',
    textColor: 'text-indigo-600',
    borderColor: 'border-indigo-200',
    features: [
      { id: 'tickets', label: 'Tickets Techniques', icon: 'Wrench', desc: 'Incidents et pannes' },
      { id: 'parc', label: 'Parc Informatique', icon: 'Monitor', desc: 'Inventaire matériel' },
      { id: 'maintenance', label: 'Planning Maintenance', icon: 'Settings', desc: 'Interventions planifiées' },
    ]
  },
  {
    code: 'DEJ',
    name: 'Affaires Juridiques',
    fullName: 'DEJ - Affaires Juridiques',
    email: 'chef.dej@diwan.ma',
    color: '#14b8a6',
    bgColor: 'bg-teal-500',
    lightColor: 'bg-teal-50',
    textColor: 'text-teal-600',
    borderColor: 'border-teal-200',
    features: [
      { id: 'contentieux', label: 'Contentieux Actifs', icon: 'Scale', desc: 'Affaires en cours' },
      { id: 'consultations', label: 'Consultations Juridiques', icon: 'MessageSquare', desc: 'Avis et opinions' },
      { id: 'textes', label: 'Veille Juridique', icon: 'BookOpen', desc: 'Textes et réglementations' },
    ]
  },
  {
    code: 'DEE',
    name: 'Équipement & Eau',
    fullName: 'DEE - Équipement & Eau',
    email: 'chef.dee@diwan.ma',
    color: '#0ea5e9',
    bgColor: 'bg-sky-500',
    lightColor: 'bg-sky-50',
    textColor: 'text-sky-600',
    borderColor: 'border-sky-200',
    features: [
      { id: 'travaux', label: 'Chantiers & Travaux', icon: 'HardHat', desc: 'Suivi des projets' },
      { id: 'eau', label: 'Réseau Hydraulique', icon: 'Droplets', desc: 'Infrastructure eau' },
      { id: 'infra', label: 'Équipements Publics', icon: 'Building', desc: 'Bâtiments et routes' },
    ]
  },
  {
    code: 'DAE',
    name: 'Affaires Économiques',
    fullName: 'DAE - Affaires Économiques',
    email: 'chef.dae@diwan.ma',
    color: '#84cc16',
    bgColor: 'bg-lime-500',
    lightColor: 'bg-lime-50',
    textColor: 'text-lime-600',
    borderColor: 'border-lime-200',
    features: [
      { id: 'investissements', label: 'Projets d\'Investissement', icon: 'TrendingUp', desc: 'Suivi CRI et IDE' },
      { id: 'entreprises', label: 'Registre Entreprises', icon: 'Briefcase', desc: 'Entreprises locales' },
      { id: 'emploi', label: 'Emploi & Formation', icon: 'GraduationCap', desc: 'Indicateurs emploi' },
    ]
  },
  {
    code: 'DTC',
    name: 'Transport & Communications',
    fullName: 'DTC - Transport & Communications',
    email: 'chef.dtc@diwan.ma',
    color: '#f97316',
    bgColor: 'bg-orange-500',
    lightColor: 'bg-orange-50',
    textColor: 'text-orange-600',
    borderColor: 'border-orange-200',
    features: [
      { id: 'autorisations', label: 'Autorisations Transport', icon: 'Truck', desc: 'Licences et permis' },
      { id: 'routes', label: 'Réseau Routier', icon: 'Route', desc: 'État et entretien' },
      { id: 'telecom', label: 'Infrastructure Télécom', icon: 'Wifi', desc: 'Couverture réseau' },
    ]
  },
  {
    code: 'DSE',
    name: 'Santé & Éducation',
    fullName: 'DSE - Santé & Éducation',
    email: 'chef.dse@diwan.ma',
    color: '#a855f7',
    bgColor: 'bg-purple-500',
    lightColor: 'bg-purple-50',
    textColor: 'text-purple-600',
    borderColor: 'border-purple-200',
    features: [
      { id: 'etablissements', label: 'Établissements Scolaires', icon: 'School', desc: 'Suivi et inspections' },
      { id: 'sante', label: 'Structures de Santé', icon: 'Hospital', desc: 'Hôpitaux et centres' },
      { id: 'scolarite', label: 'Taux de Scolarité', icon: 'BarChart2', desc: 'Statistiques scolaires' },
    ]
  },
  {
    code: 'DAP',
    name: 'Approvisionnement',
    fullName: 'DAP - Approvisionnement',
    email: 'chef.dap@diwan.ma',
    color: '#d97706',
    bgColor: 'bg-yellow-600',
    lightColor: 'bg-yellow-50',
    textColor: 'text-yellow-700',
    borderColor: 'border-yellow-200',
    features: [
      { id: 'commandes', label: 'Bons de Commande', icon: 'ShoppingCart', desc: 'Achats et commandes' },
      { id: 'stocks', label: 'Gestion des Stocks', icon: 'Package', desc: 'Inventaire et sorties' },
      { id: 'fournisseurs', label: 'Fichier Fournisseurs', icon: 'Truck', desc: 'Partenaires commerciaux' },
    ]
  },
  {
    code: 'DCM',
    name: 'Communication',
    fullName: 'DCM - Communication',
    email: 'chef.dcm@diwan.ma',
    color: '#64748b',
    bgColor: 'bg-slate-500',
    lightColor: 'bg-slate-50',
    textColor: 'text-slate-600',
    borderColor: 'border-slate-200',
    features: [
      { id: 'communiques', label: 'Communiqués de Presse', icon: 'Newspaper', desc: 'Publications officielles' },
      { id: 'medias', label: 'Relations Médias', icon: 'Tv', desc: 'Contacts et partenaires' },
      { id: 'evenements', label: 'Agenda Officiel', icon: 'Calendar', desc: 'Événements provinciaux' },
    ]
  },
  {
    code: 'DCU',
    name: 'Culture & Sport',
    fullName: 'DCU - Culture & Sport',
    email: 'chef.dcu@diwan.ma',
    color: '#c026d3',
    bgColor: 'bg-fuchsia-600',
    lightColor: 'bg-fuchsia-50',
    textColor: 'text-fuchsia-600',
    borderColor: 'border-fuchsia-200',
    features: [
      { id: 'evenements', label: 'Manifestations Culturelles', icon: 'Music', desc: 'Festivals et événements' },
      { id: 'sport', label: 'Clubs Sportifs', icon: 'Trophy', desc: 'Associations et compétitions' },
      { id: 'patrimoine', label: 'Patrimoine Culturel', icon: 'Landmark', desc: 'Sites et monuments' },
    ]
  },
  {
    code: 'DCO',
    name: 'Coopération',
    fullName: 'DCO - Coopération',
    email: 'chef.dco@diwan.ma',
    color: '#0284c7',
    bgColor: 'bg-sky-600',
    lightColor: 'bg-sky-50',
    textColor: 'text-sky-700',
    borderColor: 'border-sky-200',
    features: [
      { id: 'conventions', label: 'Conventions & Accords', icon: 'Handshake', desc: 'Partenariats signés' },
      { id: 'projets', label: 'Projets Internationaux', icon: 'Globe', desc: 'Coopération décentralisée' },
      { id: 'delegations', label: 'Délégations & Visites', icon: 'Plane', desc: 'Échanges officiels' },
    ]
  },
  {
    code: 'DPT',
    name: 'Patrimoine',
    fullName: 'DPT - Patrimoine',
    email: 'chef.dpt@diwan.ma',
    color: '#92400e',
    bgColor: 'bg-amber-800',
    lightColor: 'bg-amber-50',
    textColor: 'text-amber-800',
    borderColor: 'border-amber-200',
    features: [
      { id: 'inventaire', label: 'Inventaire Immobilier', icon: 'Home', desc: 'Biens de la province' },
      { id: 'entretien', label: 'Entretien Bâtiments', icon: 'Wrench', desc: 'Maintenance et réparations' },
      { id: 'foncier', label: 'Dossiers Fonciers', icon: 'Map', desc: 'Terrains et titres' },
    ]
  },
];

export const getDivisionByCode = (code) => DIVISIONS_CONFIG.find(d => d.code === code);

import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Home, Inbox, Send, FileText, Settings, LogOut, Shield,
  LayoutGrid, Users, Clock, AlertTriangle, Archive,
  CheckCircle, BookOpen, BarChart2, UserCheck, Briefcase
} from 'lucide-react';
import { useAuth, ROLE_LABELS } from '../../contexts/AuthContext';

// ============================================================
// MENUS PAR RÔLE — Configuration centralisée
// ============================================================
const ROLE_MENUS = {
  admin: [
    { section: 'Tableau de bord', items: [
      { title: 'Dashboard', path: '/', icon: <Home size={18} />, exact: true },
    ]},
    { section: 'Administration', items: [
      { title: 'Utilisateurs', path: '/admin', icon: <Users size={18} /> },
      { title: '18 Divisions', path: '/divisions', icon: <LayoutGrid size={18} /> },
    ]},
    { section: 'Courriers', items: [
      { title: 'Tous les courriers', path: '/courriers-entrants', icon: <Inbox size={18} /> },
    ]},
  ],

  bureau_ordre: [
    { section: 'Tableau de bord', items: [
      { title: 'Accueil', path: '/', icon: <Home size={18} />, exact: true },
    ]},
    { section: 'Registre', items: [
      { title: "Courriers Entrants", path: '/courriers-entrants', icon: <Inbox size={18} /> },
      { title: 'Courriers Sortants', path: '/courriers-sortants', icon: <Send size={18} /> },
      { title: 'Courriers Internes', path: '/courriers-internes', icon: <FileText size={18} /> },
    ]},
    { section: 'Gestion', items: [
      { title: 'Archives', path: '/archives', icon: <Archive size={18} /> },
    ]},
  ],

  sg: [
    { section: 'Tableau de bord', items: [
      { title: 'Vue Générale', path: '/', icon: <Home size={18} />, exact: true },
    ]},
    { section: 'Supervision', items: [
      { title: 'Tous les courriers', path: '/courriers-entrants', icon: <Inbox size={18} /> },
      { title: 'En attente SG', path: '/courriers-entrants?step=sg', icon: <Clock size={18} /> },
      { title: 'Retards & Alertes', path: '/courriers-entrants?sla=retard', icon: <AlertTriangle size={18} /> },
    ]},
    { section: 'Divisions', items: [
      { title: '18 Divisions', path: '/divisions', icon: <LayoutGrid size={18} /> },
    ]},
  ],

  gouverneur: [
    { section: 'Tableau de bord', items: [
      { title: 'Accueil', path: '/', icon: <Home size={18} />, exact: true },
    ]},
    { section: 'Dossiers', items: [
      { title: 'Dossiers Critiques', path: '/courriers-entrants?priority=tres_urgent', icon: <AlertTriangle size={18} /> },
      { title: 'Décisions en attente', path: '/courriers-entrants?step=gouverneur', icon: <CheckCircle size={18} /> },
    ]},
  ],

  chef_division: (serviceId) => [
    { section: 'Tableau de bord', items: [
      { title: 'Mon Espace Division', path: '/', icon: <Home size={18} />, exact: true },
    ]},
    { section: 'Ma Division', items: [
      { title: 'Courriers reçus', path: '/courriers-entrants', icon: <Inbox size={18} /> },
      { title: 'À transférer', path: '/courriers-entrants?step=chef_division', icon: <Send size={18} /> },
      { title: 'Réponses à valider', path: '/courriers-entrants?step=validé_service', icon: <CheckCircle size={18} /> },
    ]},
    { section: 'Mon équipe', items: [
      { title: 'Ma Division (Espace)', path: `/division/${serviceId}`, icon: <Users size={18} /> },
    ]},
  ],

  chef: [  // rétrocompat
    { section: 'Tableau de bord', items: [
      { title: 'Mon Espace Division', path: '/', icon: <Home size={18} />, exact: true },
    ]},
    { section: 'Ma Division', items: [
      { title: 'Courriers reçus', path: '/courriers-entrants', icon: <Inbox size={18} /> },
      { title: 'À transférer', path: '/courriers-entrants?step=chef_division', icon: <Send size={18} /> },
    ]},
  ],

  chef_service: [
    { section: 'Tableau de bord', items: [
      { title: 'Accueil', path: '/', icon: <Home size={18} />, exact: true },
    ]},
    { section: 'Mon Service', items: [
      { title: 'Tâches du service', path: '/courriers-entrants', icon: <Briefcase size={18} /> },
      { title: 'Assigner aux agents', path: '/courriers-entrants?step=en_service', icon: <UserCheck size={18} /> },
    ]},
  ],

  agent: [
    { section: 'Tableau de bord', items: [
      { title: 'Mes tâches', path: '/', icon: <Home size={18} />, exact: true },
    ]},
    { section: 'Dossiers', items: [
      { title: 'En traitement', path: '/courriers-entrants?agent=me', icon: <BookOpen size={18} /> },
      { title: 'Urgents', path: '/courriers-entrants?priority=urgent', icon: <AlertTriangle size={18} /> },
    ]},
  ],
};

// Couleur accent par rôle
const ROLE_COLORS = {
  admin:         '#6366f1',
  bureau_ordre:  '#0ea5e9',
  sg:            '#f59e0b',
  gouverneur:    '#dc2626',
  chef_division: '#10b981',
  chef:          '#10b981',
  chef_service:  '#14b8a6',
  agent:         '#64748b',
};

const Sidebar = () => {
  const { logout, profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const role = profile?.role || 'agent';
  const accentColor = ROLE_COLORS[role] || '#10b981';
  // chef_division menu is a function that takes serviceId
  const rawMenu = ROLE_MENUS[role];
  const menus = typeof rawMenu === 'function'
    ? rawMenu(profile?.service_id)
    : (rawMenu || ROLE_MENUS['agent']);
  const roleLabel = ROLE_LABELS[role] || 'Utilisateur';

  // Compare full path + search params for active state
  const isItemActive = (itemPath, exact) => {
    const [pathname, search] = itemPath.split('?');
    const itemSearch = search ? '?' + search : '';
    
    if (exact) {
      return location.pathname === pathname && location.search === itemSearch;
    }
    // If item has query params, match both pathname AND search
    if (itemSearch) {
      return location.pathname === pathname && location.search === itemSearch;
    }
    // If item has no query params, only active if current URL also has no query params
    return location.pathname === pathname && !location.search;
  };

  return (
    <div className="w-64 bg-slate-950 text-white h-screen fixed left-0 top-0 flex flex-col shadow-2xl border-r border-white/5 z-50">
      
      {/* Logo */}
      <div className="flex items-center gap-3 p-6 pb-4">
        <img src="/assets/logo-morocco.svg" alt="Armoiries du Maroc" className="w-10 h-10 object-contain flex-shrink-0" />
        <div className="overflow-hidden">
          <h1 className="text-lg font-black text-white leading-none">eDiwan</h1>
          <p className="text-[9px] font-bold uppercase tracking-widest mt-0.5 truncate" style={{ color: accentColor }}>
            Province d'El Jadida
          </p>
        </div>
      </div>

      {/* Badge rôle */}
      <div className="mx-4 mb-4 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest text-center"
           style={{ backgroundColor: `${accentColor}20`, color: accentColor }}>
        {roleLabel}
      </div>

      {/* Navigation par sections */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-4 pb-4 slim-scroll">
        {menus.map((section) => (
          <div key={section.section}>
            <p className="text-[8px] font-black text-slate-600 uppercase tracking-[0.2em] px-3 mb-1.5">
              {section.section}
            </p>
            <div className="space-y-0.5">
              {section.items.map(item => {
                const active = isItemActive(item.path, item.exact);
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-bold text-sm ${
                      active
                        ? 'text-white shadow-lg'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                    style={active ? { backgroundColor: accentColor } : {}}
                  >
                    {item.icon}
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Profil & Déconnexion */}
      <div className="border-t border-white/5 p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center font-black text-white text-sm flex-shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            {profile?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate leading-tight">
              {profile?.full_name || 'Chargement...'}
            </p>
            <p className="text-[9px] text-slate-500 uppercase tracking-widest truncate">
              {profile?.services?.name || profile?.poste || roleLabel}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all font-bold text-sm"
        >
          <LogOut size={18} /> Déconnexion
        </button>
      </div>
    </div>
  );
};

export default Sidebar;

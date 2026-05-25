import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, ArrowRight, TrendingUp, Mail, Search, ChevronRight } from 'lucide-react';
import { DIVISIONS_CONFIG } from '../utils/divisionsConfig';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const DivisionPortal = () => {
  const navigate = useNavigate();
  const { profile, isChefDivision } = useAuth();
  const [services, setServices] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // 🔒 Garde d'accès : un Chef de Division ne doit pas voir le portail global
  // Il est redirigé directement vers son propre espace de division
  useEffect(() => {
    if (isChefDivision && profile?.service_id) {
      navigate(`/division/${profile.service_id}`, { replace: true });
    }
  }, [isChefDivision, profile, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${API_URL}/api/services`);
        const svcData = await res.json();
        setServices(svcData);

        // Récupérer les stats globales
        const statsRes = await fetch(`${API_URL}/api/stats`);
        const globalStats = await statsRes.json();
        setStats({ global: globalStats });

        // Récupérer les stats par division
        const divStats = {};
        await Promise.all(svcData.map(async (svc) => {
          try {
            const r = await fetch(`${API_URL}/api/stats?service_id=${svc.id}`);
            const d = await res.ok ? await r.json() : { total: 0 };
            divStats[svc.id] = d;
          } catch {}
        }));
        setStats({ global: globalStats, byDiv: divStats });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filtered = services.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.code || '').toLowerCase().includes(search.toLowerCase())
  );

  const getDivConfig = (code) => DIVISIONS_CONFIG.find(d => d.code === code) || DIVISIONS_CONFIG[0];

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="bg-slate-900 rounded-[2rem] p-10 text-white relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-emerald-400 font-black text-[10px] uppercase tracking-[0.3em] mb-3">Administration Centrale</p>
          <h1 className="text-4xl font-black tracking-tight mb-2">Portail des Divisions</h1>
          <p className="text-slate-400 font-medium">Province d'El Jadida — {services.length} espaces administratifs actifs</p>
        </div>
        {/* Stats rapides */}
        <div className="flex gap-8 mt-8 relative z-10">
          <div>
            <p className="text-3xl font-black text-white">{stats.global?.total || 0}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Courriers Total</p>
          </div>
          <div className="w-px bg-white/10" />
          <div>
            <p className="text-3xl font-black text-emerald-400">{stats.global?.traite || 0}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Traités</p>
          </div>
          <div className="w-px bg-white/10" />
          <div>
            <p className="text-3xl font-black text-amber-400">{stats.global?.enCours || 0}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">En Cours</p>
          </div>
          <div className="w-px bg-white/10" />
          <div>
            <p className="text-3xl font-black text-white">{services.length}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Divisions</p>
          </div>
        </div>
        {/* Déco */}
        <Building2 size={300} className="absolute -right-10 -top-10 text-white/3" />
      </div>

      {/* Barre de recherche */}
      <div className="relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Rechercher une division..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-14 pr-6 py-4 bg-white border border-slate-100 rounded-2xl shadow-sm text-slate-900 font-bold placeholder:font-medium placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-sm"
        />
      </div>

      {/* Grille des 18 divisions */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((svc, idx) => {
            const config = getDivConfig(svc.code);
            const divStat = stats.byDiv?.[svc.id] || {};
            const taux = divStat.total > 0 ? Math.round((divStat.traite / divStat.total) * 100) : 0;

            return (
              <div
                key={svc.id}
                onClick={() => navigate(`/division/${svc.id}`)}
                className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 cursor-pointer group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
                style={{ '--div-color': config.color }}
              >
                {/* Top accent bar */}
                <div className="absolute top-0 left-0 right-0 h-1 rounded-t-[2rem]" style={{ backgroundColor: config.color }} />

                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-lg"
                    style={{ backgroundColor: config.color }}
                  >
                    {svc.code?.slice(0, 2)}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg" style={{ backgroundColor: config.color + '15', color: config.color }}>
                    Actif
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-lg font-black text-slate-900 mb-1 group-hover:transition-colors" style={{ '--hover-color': config.color }}>
                  {svc.name}
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-6">{svc.code}</p>

                {/* Stats inline */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="text-center p-3 rounded-xl" style={{ backgroundColor: config.color + '10' }}>
                    <p className="text-xl font-black" style={{ color: config.color }}>{divStat.total || 0}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Total</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-emerald-50">
                    <p className="text-xl font-black text-emerald-600">{divStat.traite || 0}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Traités</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-amber-50">
                    <p className="text-xl font-black text-amber-600">{divStat.enCours || 0}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">En cours</p>
                  </div>
                </div>

                {/* Features preview */}
                <div className="space-y-1.5 mb-6">
                  {config.features?.slice(0, 2).map(f => (
                    <div key={f.id} className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                      <div className="w-1 h-1 rounded-full" style={{ backgroundColor: config.color }} />
                      {f.label}
                    </div>
                  ))}
                  {config.features?.length > 2 && (
                    <div className="text-[11px] text-slate-400 font-medium pl-3">+{config.features.length - 2} autres outils...</div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-5 border-t border-slate-50">
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${taux}%`, backgroundColor: config.color }} />
                    </div>
                    <span className="text-[10px] font-black" style={{ color: config.color }}>{taux}%</span>
                  </div>
                  <div className="flex items-center gap-1 font-black text-xs" style={{ color: config.color }}>
                    Gérer <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>

                {/* Decoration */}
                <Building2 size={100} className="absolute -right-4 -bottom-4 opacity-[0.04]" style={{ color: config.color }} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DivisionPortal;

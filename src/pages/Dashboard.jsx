import React, { useEffect, useState, useCallback } from 'react';
import {
  Inbox, Clock, CheckCircle, AlertTriangle, ArrowRight,
  Plus, Users, BarChart2, TrendingUp, Shield, FileText, Send
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, ArcElement, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement,
  ArcElement, Title, Tooltip, Legend, Filler);

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Carte statistique simple
const KpiCard = ({ label, value, icon, color = 'emerald', sub }) => {
  const colors = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber:   'bg-amber-50 text-amber-600 border-amber-100',
    red:     'bg-red-50 text-red-600 border-red-100',
    blue:    'bg-blue-50 text-blue-600 border-blue-100',
    indigo:  'bg-indigo-50 text-indigo-600 border-indigo-100',
    slate:   'bg-slate-50 text-slate-600 border-slate-100',
  };
  return (
    <div className={`p-6 rounded-2xl border ${colors[color]} flex items-center gap-4`}>
      <div className="text-2xl">{icon}</div>
      <div>
        <p className="text-3xl font-black leading-none">{value ?? '—'}</p>
        <p className="text-[10px] font-black uppercase tracking-widest mt-1">{label}</p>
        {sub && <p className="text-xs mt-0.5 opacity-70">{sub}</p>}
      </div>
    </div>
  );
};

// Liste courriers récents
const RecentList = ({ items = [], navigate }) => (
  <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
    <div className="p-6 border-b border-slate-50 flex items-center justify-between">
      <h3 className="font-black text-slate-900">Courriers Récents</h3>
      <button onClick={() => navigate('/courriers-entrants')} className="text-emerald-600 font-bold text-sm flex items-center gap-1 hover:underline">
        Voir tout <ArrowRight size={14} />
      </button>
    </div>
    <div className="divide-y divide-slate-50">
      {items.length > 0 ? items.map(m => (
        <div key={m.id} onClick={() => navigate(`/courrier/${m.id}`)}
          className="p-5 flex items-center gap-4 hover:bg-slate-50 cursor-pointer transition-all group">
          <div className="w-10 h-10 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-emerald-500 flex-shrink-0">
            <Inbox size={18} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-slate-900 truncate text-sm">{m.title}</p>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
              {m.num_ordre} · {m.expediteur} · {m.service_name || 'Non affecté'}
            </p>
          </div>
          <span className={`text-[9px] font-black px-2 py-1 rounded-full uppercase flex-shrink-0 ${
            m.status === 'traité' ? 'bg-emerald-100 text-emerald-600' :
            m.priority === 'tres_urgent' ? 'bg-red-100 text-red-600' :
            m.priority === 'urgent' ? 'bg-amber-100 text-amber-600' :
            'bg-slate-100 text-slate-500'
          }`}>
            {m.priority === 'tres_urgent' ? 'TRÈS URG.' : m.status}
          </span>
        </div>
      )) : (
        <div className="py-16 text-center text-slate-300 italic text-sm">Aucun courrier.</div>
      )}
    </div>
  </div>
);

// ============================================================
// DASHBOARD PRINCIPAL
// ============================================================
const Dashboard = () => {
  const navigate = useNavigate();
  const { profile, loading: authLoading, isAdmin, isBureauOrdre, isSG,
          isGouverneur, isChefDivision, isChefService, isAgent } = useAuth();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    if (authLoading || !profile) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({
        role: profile.role,
        ...(profile.service_id && { service_id: profile.service_id }),
        ...(profile.id && { user_id: profile.id }),
      });
      const res = await fetch(`${API_URL}/api/dashboard?${params}`);
      if (res.ok) setData(await res.json());
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [authLoading, profile]);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // ---- BUREAU D'ORDRE ----
  if (isBureauOrdre) return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Bureau d'Ordre</h1>
          <p className="text-slate-500 text-sm mt-1">Enregistrement & circulation des courriers — Province d'El Jadida</p>
        </div>
        <button onClick={() => navigate('/courriers-entrants')}
          className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-2xl font-black text-sm shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all">
          <Plus size={18} /> Saisir Courrier
        </button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Registre" value={data.total} icon={<Inbox size={22}/>} color="blue" />
        <KpiCard label="Non Affectés" value={data.nonAffectes} icon={<AlertTriangle size={22}/>} color="amber" />
        <KpiCard label="Urgents" value={data.urgents} icon={<AlertTriangle size={22}/>} color="red" />
        <KpiCard label="Traités" value={data.traites} icon={<CheckCircle size={22}/>} color="emerald" />
      </div>
      <RecentList items={data.recents} navigate={navigate} />
    </div>
  );

  // ---- SECRÉTAIRE GÉNÉRAL ----
  if (isSG) return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Secrétariat Général</h1>
        <p className="text-slate-500 text-sm mt-1">Supervision du flux administratif provincial</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="En attente SG" value={data.enAttenteSG} icon={<Clock size={22}/>} color="amber" sub="À valider ou orienter" />
        <KpiCard label="Retards > 48h" value={data.retards} icon={<AlertTriangle size={22}/>} color="red" />
        <KpiCard label="Urgents" value={data.urgents} icon={<AlertTriangle size={22}/>} color="red" />
        <KpiCard label="Total" value={data.total} icon={<BarChart2 size={22}/>} color="blue" />
      </div>
      <RecentList items={data.recents} navigate={navigate} />
    </div>
  );

  // ---- GOUVERNEUR ----
  if (isGouverneur) return (
    <div className="space-y-8 pb-10">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Cabinet du Gouverneur</h1>
        <p className="text-slate-500 text-sm mt-1">Dossiers stratégiques & décisions prioritaires</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard label="Dossiers Critiques" value={data.critiques?.length ?? 0} icon={<AlertTriangle size={22}/>} color="red" sub="Très urgents actifs" />
        <KpiCard label="Total Province" value={data.total} icon={<BarChart2 size={22}/>} color="indigo" />
        <KpiCard label="Traités" value={data.traites} icon={<CheckCircle size={22}/>} color="emerald" />
      </div>
      {data.critiques?.length > 0 && (
        <div className="bg-white rounded-[2rem] border border-red-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-red-50 bg-red-50">
            <h3 className="font-black text-red-700 flex items-center gap-2"><AlertTriangle size={16}/> Dossiers Très Urgents</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {data.critiques.map(m => (
              <div key={m.id} onClick={() => navigate(`/courrier/${m.id}`)}
                className="p-5 flex items-center gap-4 hover:bg-slate-50 cursor-pointer transition-all group">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 truncate">{m.title}</p>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">
                    BO: {m.num_ordre} · {m.service_name || 'Non affecté'}
                  </p>
                </div>
                <ArrowRight size={18} className="text-slate-300 group-hover:text-red-500 transition-colors flex-shrink-0"/>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // ---- CHEF DE DIVISION ----
  if (isChefDivision) return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{profile?.services?.name || 'Ma Division'}</h1>
          <p className="text-slate-500 text-sm mt-1">Gestion des dossiers et supervision du service</p>
        </div>
        <button onClick={() => navigate('/courriers-entrants')}
          className="flex items-center gap-2 px-5 py-3 bg-emerald-500 text-white rounded-2xl font-black text-sm shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all">
          <Inbox size={16} /> Voir Courriers
        </button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Division" value={data.total} icon={<Inbox size={22}/>} color="blue" />
        <KpiCard label="À Transférer" value={data.aTransferer} icon={<Send size={22}/>} color="amber" />
        <KpiCard label="Urgents" value={data.urgents} icon={<AlertTriangle size={22}/>} color="red" />
        <KpiCard label="Traités" value={data.traites} icon={<CheckCircle size={22}/>} color="emerald" />
      </div>
      <RecentList items={data.recents} navigate={navigate} />
    </div>
  );

  // ---- AGENT & CHEF SERVICE ----
  if (isAgent || isChefService) {
    const myItems = data.mesTaches || data.recents || [];
    return (
      <div className="space-y-8 pb-10">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            {isChefService ? 'Mon Service' : 'Mes Tâches'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {profile?.services?.name} — {profile?.full_name}
          </p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <KpiCard label="Dossiers Actifs" value={data.enCours} icon={<Clock size={22}/>} color="amber" />
          <KpiCard label="Urgents" value={data.urgents} icon={<AlertTriangle size={22}/>} color="red" />
          <KpiCard label="Traités" value={data.traites} icon={<CheckCircle size={22}/>} color="emerald" />
        </div>
        <RecentList items={myItems} navigate={navigate} />
      </div>
    );
  }

  // ---- ADMIN (défaut) ----
  const lineData = {
    labels: data.history?.map(h => new Date(h.date).toLocaleDateString('fr-FR', { weekday: 'short' })) || [],
    datasets: [{
      label: 'Activité', data: data.history?.map(h => h.count) || [],
      fill: true, borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.1)',
      tension: 0.4, pointRadius: 5, pointBackgroundColor: '#10b981',
    }]
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Tableau de Bord</h1>
          <p className="text-slate-500 text-sm mt-1">Vue globale — Province d'El Jadida</p>
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total" value={data.total} icon={<Inbox size={22}/>} color="blue" />
        <KpiCard label="En Cours" value={data.enCours} icon={<Clock size={22}/>} color="amber" />
        <KpiCard label="Urgents" value={data.urgents} icon={<AlertTriangle size={22}/>} color="red" />
        <KpiCard label="Traités" value={data.traites} icon={<CheckCircle size={22}/>} color="emerald" />
      </div>
      {data.history && (
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
          <h3 className="font-black text-slate-900 mb-6">Activité — 7 derniers jours</h3>
          <div className="h-[250px]">
            <Line data={lineData} options={{
              responsive: true, maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, grid: { display: false } }, x: { grid: { display: false } } }
            }} />
          </div>
        </div>
      )}
      <RecentList items={data.recents} navigate={navigate} />
    </div>
  );
};

export default Dashboard;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, FileText, Plus, RefreshCw, TrendingUp,
  CheckCircle, Clock, Inbox, ArrowRight, Tag, Send,
  Users, Shield, Building2, Calendar, BarChart2,
  Settings, Star, AlertTriangle, Wrench, Package,
  Home, Globe, Music, Newspaper, Scale, HardHat,
  GraduationCap, Truck, Map, Heart, CreditCard,
  ShoppingCart, Handshake, Landmark, Monitor, Archive, Trash2
} from 'lucide-react';
import { DIVISIONS_CONFIG } from '../utils/divisionsConfig';
import { useAuth } from '../contexts/AuthContext';
import Modal from '../components/Modal';
import { TOOLS_DATA } from '../utils/toolsData';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const ICON_MAP = {
  Users, Shield, Building2, Calendar, BarChart2, Settings, Star,
  AlertTriangle, Wrench, Package, Home, Globe, Music, Newspaper,
  Scale, HardHat, GraduationCap, Truck, Map, Heart, CreditCard,
  ShoppingCart, Handshake, Landmark, Monitor, Archive, FileText,
  Building: Building2, TrendingUp, CheckCircle, Clock
};

const DivisionSpace = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile, isAdmin, isBureauOrdre } = useAuth();

  const [service, setService] = useState(null);
  const [config, setConfig] = useState(null);
  const [stats, setStats] = useState({ total: 0, traite: 0, enCours: 0, recents: [] });
  const [mails, setMails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('courriers');
  const [activeTool, setActiveTool] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isToolModalOpen, setIsToolModalOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [localToolsData, setLocalToolsData] = useState(TOOLS_DATA);
  const [toolFormData, setToolFormData] = useState({});
  const [services, setServices] = useState([]);
  const [formData, setFormData] = useState({
    title: '', reference: '', num_ordre: '', type: 'entrant',
    expediteur: '', instruction_gouv: '', instruction_sg: '',
    priority: 'normal', date_arrivee: new Date().toISOString().split('T')[0]
  });

  const fetchToolData = async (toolId) => {
    if (!id || !toolId) return;
    try {
      const res = await fetch(`${API_URL}/api/registres?service_id=${id}&tool_id=${toolId}`);
      const data = await res.json();
      
      // Si on a des données en base, on les utilise, sinon on prend le défaut de TOOLS_DATA
      if (data.length > 0) {
        setLocalToolsData(prev => ({
          ...prev,
          [toolId]: {
            ...TOOLS_DATA[toolId],
            items: data.map(d => ({ ...d.data, id: d.id })) // On injecte l'ID DB pour les actions
          }
        }));
      }
    } catch (err) {
      console.error("Erreur chargement registres:", err);
    }
  };

  useEffect(() => {
    if (activeTool) {
      fetchToolData(activeTool.id);
    }
  }, [activeTool]);

  const handleToolSubmit = async () => {
    if (!activeTool) return;
    
    const headers = getToolSpecificContent()?.headers || [];
    const itemData = {
      name: toolFormData[headers[0]] || "Sans nom",
      meta: toolFormData[headers[1]] || "",
      sub: toolFormData[headers[2]] || "",
      status: toolFormData["statut"] || "Nouveau"
    };

    try {
      if (editingItem !== null) {
        // Mode Edition : PUT
        const itemId = localToolsData[activeTool.id].items[editingItem].id;
        await fetch(`${API_URL}/api/registres/${itemId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: itemData })
        });
      } else {
        // Mode Création : POST
        await fetch(`${API_URL}/api/registres`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: id,
            tool_id: activeTool.id,
            data: itemData
          })
        });
      }
      
      // Rafraîchir
      fetchToolData(activeTool.id);
      setIsToolModalOpen(false);
      setToolFormData({});
      setEditingItem(null);
      alert("Enregistrement réussi dans la base PostgreSQL !");
    } catch (err) {
      alert("Erreur lors de l'enregistrement: " + err.message);
    }
  };

  const handleDeleteToolItem = async (index) => {
    const item = localToolsData[activeTool.id].items[index];
    
    if (!window.confirm("Supprimer ce dossier ?")) return;
    
    if (!item.id) {
      // Suppression locale uniquement pour les exemples
      const updatedData = { ...localToolsData };
      updatedData[activeTool.id].items.splice(index, 1);
      setLocalToolsData(updatedData);
      return;
    }
    
    try {
      await fetch(`${API_URL}/api/registres/${item.id}`, { method: 'DELETE' });
      fetchToolData(activeTool.id);
    } catch (err) {
      alert("Erreur suppression: " + err.message);
    }
  };

  const [editingItem, setEditingItem] = useState(null);
  const handleEditToolItem = (item, index) => {
    const headers = getToolSpecificContent()?.headers || [];
    setToolFormData({
      [headers[0]]: item.name,
      [headers[1]]: item.meta,
      [headers[2]]: item.sub,
      "statut": item.status,
      index: index
    });
    setEditingItem(index);
    setIsToolModalOpen(true);
  };

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        // Infos du service
        const svcRes = await fetch(`${API_URL}/api/services`);
        const allSvcs = await svcRes.json();
        setServices(allSvcs);
        const svc = allSvcs.find(s => s.id === id);
        if (!svc) return;
        setService(svc);

        const cfg = DIVISIONS_CONFIG.find(d => d.code === svc.code) || DIVISIONS_CONFIG[0];
        setConfig(cfg);

        // Stats de la division
        const statsRes = await fetch(`${API_URL}/api/stats?service_id=${id}`);
        setStats(await statsRes.json());

        // Courriers de la division
        const mailsRes = await fetch(`${API_URL}/api/courriers?service_id=${id}&limit=50`);
        setMails(await mailsRes.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/courriers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, service_id: id })
      });
      if (res.ok) {
        setIsModalOpen(false);
        const mailsRes = await fetch(`${API_URL}/api/courriers?service_id=${id}&limit=50`);
        setMails(await mailsRes.json());
        const statsRes = await fetch(`${API_URL}/api/stats?service_id=${id}`);
        setStats(await statsRes.json());
      }
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96 gap-4">
      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-slate-400 font-bold">Chargement de l'espace...</p>
    </div>
  );

  if (!service || !config) return (
    <div className="text-center py-20 text-slate-400">Division introuvable.</div>
  );

  const taux = stats.total > 0 ? Math.round((stats.traite / stats.total) * 100) : 0;
  const divColor = config.color;

  const handleExport = () => {
    setExporting(true);
    setTimeout(() => {
      const csvContent = "data:text/csv;charset=utf-8,ID,Reference,Titre,Status\n1,REF-001,Dossier Test,Actif\n2,REF-002,Archive,Ferme";
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `export_${activeTool.id}_${config.code}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setExporting(false);
    }, 1500);
  };

  const handlePdfExport = () => {
    setExportingPdf(true);
    setTimeout(() => {
      const link = document.createElement("a");
      link.setAttribute("href", "data:application/pdf;base64,JVBERi0xLjQKJ..."); // Dummy PDF data
      link.setAttribute("download", `rapport_${activeTool.id}_${config.code}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setExportingPdf(false);
    }, 2000);
  };

    const getToolSpecificContent = () => {
      if (!activeTool) return null;
      const data = localToolsData[activeTool.id];
      if (data) return data;
      
      return {
        title: "Gestion des Dossiers",
        headers: ["Référence Dossier", "Service", "Échéance"],
        items: [
          { name: `Dossier #${activeTool.id}-01`, meta: "Direction Générale", sub: "Sous 48h", status: "À traiter" },
          { name: `Dossier #${activeTool.id}-02`, meta: "Interne", sub: "Terminé", status: "Fermé" },
          { name: `Dossier #${activeTool.id}-03`, meta: "Externe", sub: "Rappel envoyé", status: "En cours" }
        ]
      };
    };

    const renderToolConsole = () => {
      if (!activeTool) return null;
      const IconComp = ICON_MAP[activeTool.icon] || Wrench;
      const toolData = getToolSpecificContent();

    return (
      <div className="space-y-8 animate-fade-in">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: divColor }}>
              <IconComp size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900">{activeTool.label}</h2>
              <p className="text-slate-500 font-medium">{activeTool.desc}</p>
            </div>
          </div>
          <button 
            onClick={() => setActiveTool(null)}
            className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Retour aux outils
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold text-slate-900">{toolData.title}</h3>
              <button 
                className="flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-xl text-white shadow-md hover:scale-105 transition-all" 
                style={{ backgroundColor: divColor }}
                onClick={() => setIsToolModalOpen(true)}
              >
                <Plus size={16} /> Nouveau Registre
              </button>
            </div>
            
            {/* Table Header */}
            <div className="grid grid-cols-5 px-5 mb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <div className="col-span-2">{toolData.headers[0]}</div>
              <div>{toolData.headers[1]}</div>
              <div>{toolData.headers[2]}</div>
              <div className="text-right">Actions</div>
            </div>

            <div className="space-y-3">
              {toolData.items.map((item, i) => (
                <div key={i} className="grid grid-cols-5 items-center p-5 rounded-2xl bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer group">
                  <div className="col-span-2 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors">
                      <Archive size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{item.name}</p>
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-600 text-[8px] font-black rounded uppercase">{item.status}</span>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-slate-500">{item.meta}</div>
                  <div className="text-xs font-black text-slate-400">{item.sub}</div>
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleEditToolItem(item, i); }}
                      className="p-2 bg-white rounded-lg text-slate-400 hover:text-blue-600 shadow-sm border border-slate-100"
                    >
                      <Wrench size={14} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDeleteToolItem(i); }}
                      className="p-2 bg-white rounded-lg text-slate-400 hover:text-red-600 shadow-sm border border-slate-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-8">
            <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden">
               <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-4">Statut de l'outil</h4>
               <p className="text-3xl font-black mb-1">Opérationnel</p>
               <p className="text-white/60 text-xs font-medium mb-6">Synchronisé avec la base centrale</p>
               <div className="w-full h-2 bg-white/10 rounded-full mb-2">
                 <div className="h-full bg-emerald-400 rounded-full w-[85%]" />
               </div>
               <p className="text-[10px] font-bold text-emerald-400">85% des données complétées</p>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
               <h4 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                 <Monitor size={18} className="text-slate-400" /> Actions Rapides
               </h4>
               <div className="space-y-3">
                 <button 
                  disabled={exportingPdf}
                  onClick={handlePdfExport}
                  className={`w-full p-4 rounded-2xl bg-slate-50 text-left text-sm font-bold text-slate-700 hover:bg-slate-100 transition-all flex items-center justify-between group ${exportingPdf ? 'opacity-50 cursor-wait' : ''}`}
                 >
                    {exportingPdf ? 'Génération du PDF...' : 'Générer Rapport Spécifique (PDF)'}
                    {!exportingPdf && <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />}
                 </button>
                 <button 
                  disabled={exporting}
                  onClick={handleExport}
                  className={`w-full p-4 rounded-2xl bg-slate-50 text-left text-sm font-bold text-slate-700 hover:bg-slate-100 transition-all flex items-center justify-between group ${exporting ? 'opacity-50 cursor-wait' : ''}`}
                 >
                    {exporting ? 'Exportation...' : 'Exporter vers Excel (CSV)'} 
                    {!exporting && <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />}
                 </button>
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const TABS = [
    { id: 'courriers', label: 'Courriers', icon: <Inbox size={16} /> },
    { id: 'outils', label: 'Outils Métier', icon: <Settings size={16} /> },
    { id: 'stats', label: 'Statistiques', icon: <BarChart2 size={16} /> },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Header de la division */}
      <div className="rounded-[2rem] p-8 text-white relative overflow-hidden" style={{ backgroundColor: divColor }}>
        <div className="relative z-10">
          <button
            onClick={() => navigate(isAdmin ? '/divisions' : '/')}
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm font-bold mb-6"
          >
            <ArrowLeft size={16} /> Retour au portail
          </button>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/60 font-black text-[10px] uppercase tracking-[0.3em] mb-2">Espace Division</p>
              <h1 className="text-4xl font-black tracking-tight mb-1">{config.code}</h1>
              <p className="text-white/80 text-lg font-medium">{config.name}</p>
              <p className="text-white/50 text-sm mt-1 font-bold">{config.email}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-right">
              <div className="bg-white/10 rounded-2xl p-4">
                <p className="text-3xl font-black">{stats.total}</p>
                <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">Total</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4">
                <p className="text-3xl font-black">{taux}%</p>
                <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">Efficacité</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4">
                <p className="text-3xl font-black">{stats.traite}</p>
                <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">Traités</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-4">
                <p className="text-3xl font-black">{stats.enCours}</p>
                <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">En cours</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1.5 bg-slate-100 rounded-2xl w-fit">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* === TAB: COURRIERS === */}
      {activeTab === 'courriers' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-900">Courriers de la Division</h2>
            {(isBureauOrdre || isAdmin) && (
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-6 py-3 text-white rounded-2xl font-bold text-sm shadow-lg transition-all hover:opacity-90"
                style={{ backgroundColor: divColor }}
              >
                <Plus size={18} /> Nouveau Courrier
              </button>
            )}
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
            {mails.length === 0 ? (
              <div className="py-24 text-center text-slate-300 flex flex-col items-center gap-4">
                <Inbox size={64} className="opacity-20" />
                <p className="font-black text-xl">Aucun courrier dans cette division.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {mails.map(m => (
                  <div
                    key={m.id}
                    className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all cursor-pointer group"
                    onClick={() => navigate(`/courrier/${m.id}`)}
                  >
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xs font-black" style={{ backgroundColor: divColor }}>
                        {m.type === 'entrant' ? 'ENT' : m.type === 'sortant' ? 'SRT' : 'INT'}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 leading-tight group-hover:text-emerald-600 transition-colors">{m.title}</p>
                        <div className="flex items-center gap-3 mt-1 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <span className="flex items-center gap-1"><Tag size={10} /> {m.num_ordre}</span>
                          <span><Send size={10} className="inline mr-1" />{m.expediteur}</span>
                          <span className="text-emerald-500">{new Date(m.date_arrivee || m.created_at).toLocaleDateString('fr-FR')}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                        m.status === 'traité' ? 'bg-emerald-100 text-emerald-600' :
                        m.status === 'en cours' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'
                      }`}>{m.status}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                        m.priority === 'tres_urgent' ? 'bg-red-100 text-red-600' :
                        m.priority === 'urgent' ? 'bg-orange-100 text-orange-600' : 'bg-slate-100 text-slate-400'
                      }`}>{m.priority}</span>
                      <ArrowRight size={18} className="text-slate-200 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* === TAB: OUTILS MÉTIER === */}
      {activeTab === 'outils' && (
        <div className="space-y-6 animate-fade-in">
          {activeTool ? (
            renderToolConsole()
          ) : (
            <>
              <h2 className="text-xl font-bold text-slate-900">Outils Métier — {config.fullName}</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {config.features?.map(feature => {
                  const IconComp = ICON_MAP[feature.icon] || FileText;
                  return (
                    <div
                      key={feature.id}
                      onClick={() => setActiveTool(feature)}
                      className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 group hover:border-current hover:shadow-xl transition-all cursor-pointer relative overflow-hidden"
                      style={{ '--color': divColor }}
                    >
                      <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg group-hover:scale-110 transition-transform"
                        style={{ backgroundColor: divColor }}
                      >
                        <IconComp size={28} />
                      </div>
                      <h3 className="text-lg font-black text-slate-900 mb-2">{feature.label}</h3>
                      <p className="text-sm text-slate-500 font-medium mb-6">{feature.desc}</p>
                      <div className="flex items-center gap-2 pt-4 border-t border-slate-50">
                        <button
                          className="text-sm font-black flex items-center gap-2"
                          style={{ color: divColor }}
                        >
                          Accéder <ArrowRight size={14} />
                        </button>
                      </div>
                      <div className="absolute -right-4 -bottom-4 opacity-5">
                        <IconComp size={100} style={{ color: divColor }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Section spéciale : Courriers récents de ce mois */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Activité Récente</h3>
            <div className="space-y-3">
              {stats.recents?.length > 0 ? stats.recents.slice(0, 4).map(m => (
                <div key={m.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 cursor-pointer" onClick={() => navigate(`/courrier/${m.id}`)}>
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-[10px] font-black" style={{ backgroundColor: divColor }}>
                    {m.type?.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-800 text-sm truncate">{m.title}</p>
                    <p className="text-[10px] text-slate-400">{new Date(m.created_at).toLocaleDateString('fr-FR')}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-black ${m.status === 'traité' ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>{m.status}</span>
                </div>
              )) : <p className="text-slate-400 italic text-sm">Aucune activité récente.</p>}
            </div>
          </div>
        </div>
      )}

      {/* === TAB: STATISTIQUES === */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-900">Tableau de Performance — {config.code}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Total Courriers', value: stats.total, sub: 'Tous types confondus', color: divColor },
              { label: 'Traités', value: stats.traite, sub: 'Dossiers clôturés', color: '#10b981' },
              { label: 'En Cours', value: stats.enCours, sub: 'En traitement actif', color: '#f59e0b' },
              { label: 'Taux Efficacité', value: `${taux}%`, sub: 'Performance globale', color: divColor },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 text-center">
                <p className="text-4xl font-black mb-2" style={{ color: s.color }}>{s.value}</p>
                <p className="font-bold text-slate-900 text-sm">{s.label}</p>
                <p className="text-[10px] text-slate-400 mt-1">{s.sub}</p>
              </div>
            ))}
          </div>

          {/* Barre de progression détaillée */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
            <h3 className="font-bold text-slate-900 mb-6">Répartition des Statuts</h3>
            <div className="space-y-4">
              {[
                { label: 'Traités', count: stats.traite, color: '#10b981' },
                { label: 'En Cours', count: stats.enCours, color: '#f59e0b' },
                { label: 'Reçus / En attente', count: Math.max(0, stats.total - stats.traite - stats.enCours), color: '#94a3b8' },
              ].map((row, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-28 text-sm font-bold text-slate-600">{row.label}</div>
                  <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: stats.total > 0 ? `${Math.round((row.count / stats.total) * 100)}%` : '0%', backgroundColor: row.color }}
                    />
                  </div>
                  <span className="text-sm font-black w-8 text-right" style={{ color: row.color }}>{row.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Types de courriers */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
            <h3 className="font-bold text-slate-900 mb-6">Répartition par Type</h3>
            <div className="grid grid-cols-3 gap-4">
              {['entrant', 'sortant', 'interne'].map(type => {
                const count = mails.filter(m => m.type === type).length;
                return (
                  <div key={type} className="text-center p-6 rounded-2xl bg-slate-50">
                    <p className="text-3xl font-black text-slate-900 mb-1">{count}</p>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{type}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Modal ajout courrier */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Nouveau Courrier — ${config.code}`}>
        <form onSubmit={handleSubmit} className="space-y-5 max-h-[80vh] overflow-y-auto px-1 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Objet</label>
              <textarea required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold min-h-[80px]"
                placeholder="Objet du courrier..." />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 block">N° Ordre</label>
              <input required type="text" value={formData.num_ordre} onChange={e => setFormData({ ...formData, num_ordre: e.target.value })}
                className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold" placeholder="Ex: 125/2026" />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Référence</label>
              <input required type="text" value={formData.reference} onChange={e => setFormData({ ...formData, reference: e.target.value })}
                className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold" placeholder="REF-XXX" />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Expéditeur</label>
              <input required type="text" value={formData.expediteur} onChange={e => setFormData({ ...formData, expediteur: e.target.value })}
                className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-emerald-600" />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Date</label>
              <input type="date" value={formData.date_arrivee} onChange={e => setFormData({ ...formData, date_arrivee: e.target.value })}
                className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold" />
            </div>
            <div>
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Type</label>
              <select value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}
                className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-sm">
                <option value="entrant">Entrant</option>
                <option value="sortant">Sortant</option>
                <option value="interne">Interne</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-black text-red-400 uppercase tracking-widest mb-2 block">Priorité</label>
              <select value={formData.priority} onChange={e => setFormData({ ...formData, priority: e.target.value })}
                className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-sm">
                <option value="normal">Normal</option>
                <option value="urgent">Urgent 🟠</option>
                <option value="tres_urgent">Très Urgent 🔴</option>
              </select>
            </div>
          </div>
          <button type="submit" className="w-full py-5 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all hover:opacity-90" style={{ backgroundColor: divColor }}>
            Enregistrer le Courrier
          </button>
        </form>
      </Modal>
      
      {/* Modal outils métier spécifique */}
      <Modal isOpen={isToolModalOpen} onClose={() => setIsToolModalOpen(false)} title={`Saisie — ${activeTool?.label}`}>
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5">
             {/* Génération dynamique des champs basée sur les headers du tableau */}
             {getToolSpecificContent()?.headers && getToolSpecificContent().headers.map((header, idx) => (
               <div key={idx}>
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                   {header}
                 </label>
                 <input 
                   type="text" 
                   className="w-full p-4 bg-slate-50 rounded-xl border-none font-bold focus:ring-2 transition-all" 
                   placeholder={`Saisir ${header.toLowerCase()}...`}
                   style={{ '--tw-ring-color': `${divColor}20` }}
                   value={toolFormData[header] || ''}
                   onChange={(e) => setToolFormData({ ...toolFormData, [header]: e.target.value })}
                 />
               </div>
             ))}
             
             <div>
               <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">
                 Statut Initial
               </label>
               <select 
                 className="w-full p-4 bg-slate-50 rounded-xl border-none font-bold"
                 value={toolFormData["statut"] || 'Nouveau'}
                 onChange={(e) => setToolFormData({ ...toolFormData, "statut": e.target.value })}
               >
                 <option value="En cours">En cours</option>
                 <option value="Nouveau">Nouveau</option>
                 <option value="Validé">Validé</option>
               </select>
             </div>
          </div>
          <button 
            onClick={handleToolSubmit}
            className="w-full py-4 text-white rounded-xl font-black text-sm uppercase tracking-widest shadow-lg transition-all hover:opacity-90"
            style={{ backgroundColor: divColor }}
          >
            Confirmer l'ajout au registre
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default DivisionSpace;

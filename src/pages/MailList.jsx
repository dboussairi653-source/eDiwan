import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus, ArrowRight, Clock, AlertCircle, RefreshCw, 
  FileText, Send, Bookmark, Calendar, Building2, Tag, Download
} from 'lucide-react';
import Modal from '../components/Modal';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const MailList = ({ type }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile } = useAuth();
  const [mails, setMails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [services, setServices] = useState([]);

  const stepFilter = searchParams.get('step');
  const slaFilter = searchParams.get('sla');
  const priorityFilter = searchParams.get('priority');
  const agentFilter = searchParams.get('agent');

  const filteredMails = mails.filter(m => {
    if (stepFilter && m.current_step !== stepFilter && m.status !== stepFilter) return false;
    if (priorityFilter && m.priority !== priorityFilter) return false;
    if (agentFilter === 'me' && profile && m.agent_id !== profile.id) return false;
    if (slaFilter === 'retard') {
      if (m.status === 'traité' || m.status === 'archivé') return false;
      const created = new Date(m.created_at);
      const now = new Date();
      const diffHours = Math.ceil(Math.abs(now - created) / (1000 * 60 * 60));
      if (diffHours <= 48) return false;
    }
    return true;
  });

  const getSLAIndicator = (createdAt, status) => {
    if (status === 'traité') return { color: 'bg-emerald-500', text: 'Traité dans les temps', pulse: false };
    
    const created = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now - created);
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    
    if (diffHours <= 24) {
      return { color: 'bg-emerald-500', text: 'Moins de 24h - Optimal', pulse: false };
    } else if (diffHours <= 48) {
      return { color: 'bg-amber-500', text: '24h-48h - À traiter rapidement', pulse: true };
    } else {
      return { color: 'bg-red-500', text: 'Plus de 48h - Retard Critique !', pulse: true };
    }
  };

  const handleExportCSV = async () => {
    if (mails.length === 0) {
      alert("Aucune donnée à exporter.");
      return;
    }
    
    const headers = [
      "Num d'Ordre",
      "Référence",
      "Objet / Titre",
      "Type",
      "Expéditeur",
      "Priorité",
      "Date d'Arrivée",
      "Statut"
    ];
    
    const rows = mails.map(m => [
      m.num_ordre || '',
      m.reference || '',
      (m.title || '').replace(/\n/g, ' '),
      m.type || '',
      m.expediteur || '',
      m.priority || 'normal',
      new Date(m.date_arrivee || m.created_at).toLocaleDateString(),
      m.status || 'reçu'
    ]);
    
    const csvContent = "\uFEFF" 
      + [headers.join(';'), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(';'))].join('\n');
      
    const filename = `Registre_Courriers_El_Jadida_${new Date().toISOString().split('T')[0]}.csv`;

    try {
      // 🚀 SOLUTION ULTIME : Utilisation de l'API native du système de fichiers
      // Cela ouvre directement la fenêtre "Enregistrer Sous" de Windows avec le bon nom !
      // Impossible pour IDM ou Chrome de l'intercepter ou de lui donner un UUID.
      if (window.showSaveFilePicker) {
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{
            description: 'Fichier Excel CSV',
            accept: {'text/csv': ['.csv']},
          }],
        });
        const writable = await handle.createWritable();
        await writable.write(csvContent);
        await writable.close();
        return; // Téléchargement réussi
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error("Erreur de sauvegarde native:", err);
      }
      return; // Annulé par l'utilisateur
    }

    // Fallback pour les anciens navigateurs
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 100);
  };
  
  const [formData, setFormData] = useState({
    title: '', reference: '', num_ordre: '',
    type: type || 'entrant', expediteur: '',
    instruction_gouv: '', instruction_sg: '',
    service_id: '', priority: 'normal',
    date_arrivee: new Date().toISOString().split('T')[0]
  });

  const fetchData = useCallback(async () => {
    const timeout = setTimeout(() => {
      setLoading(prev => { if (prev) setError("Serveur inaccessible."); return false; });
    }, 5000);

    try {
      setLoading(true);
      setError(null);

      // Build URL with filters adaptés au rôle
      let url = `${API_URL}/api/courriers?`;
      if (type && type !== 'all') url += `type=${type}&`;

      // Filtrage par rôle : seuls les rôles division/service/agent filtrent par service_id
      const role = profile?.role;
      if (role && ['chef_division','chef','chef_service','agent'].includes(role) && profile.service_id) {
        url += `service_id=${profile.service_id}&`;
      }
      // bureau_ordre, sg, gouverneur, admin → voient TOUS les courriers

      url += 'limit=100';

      const res = await fetch(url);
      if (!res.ok) throw new Error('Erreur serveur');
      let data = await res.json();

      // Filtrage supplémentaire côté client selon le rôle
      if (role === 'agent' && profile?.id) {
        // L'agent ne voit que ses courriers assignés
        data = data.filter(m => m.agent_id === profile.id);
      } else if (role === 'gouverneur') {
        // Le gouverneur ne voit que les dossiers urgents ou en attente de son intervention
        data = data.filter(m => m.priority === 'tres_urgent' || m.priority === 'urgent' || m.status === 'soumis_sg');
      }

      setMails(data);

      // Fetch services for the form
      const svcRes = await fetch(`${API_URL}/api/services`);
      if (svcRes.ok) setServices(await svcRes.json());
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message);
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }, [type, profile]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/courriers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, service_id: formData.service_id || null })
      });
      if (!res.ok) throw new Error('Erreur lors de la création');

      setIsModalOpen(false);
      setFormData({
        title: '', reference: '', num_ordre: '',
        type: type || 'entrant', expediteur: '',
        instruction_gouv: '', instruction_sg: '',
        service_id: '', priority: 'normal',
        date_arrivee: new Date().toISOString().split('T')[0]
      });
      fetchData();
      alert("Courrier enregistré avec succès !");
    } catch (err) {
      alert("Erreur: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
        <div className="flex items-center gap-4">
           <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl shadow-slate-900/10">
              <FileText size={28} />
           </div>
           <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight capitalize">
                {type === 'entrant' ? "Bureau d'Ordre" : type === 'sortant' ? "Départs / Sortants" : "Archives"}
              </h1>
              <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.2em] mt-1">Province d'El Jadida</p>
           </div>
        </div>
        <div className="flex items-center gap-3">
           {/* Export — visible pour BO, SG, Admin */}
           {(profile?.role === 'bureau_ordre' || profile?.role === 'sg' || profile?.role === 'admin') && (
             <button 
               onClick={handleExportCSV} 
               title="Télécharger Registre (Excel/CSV)"
               className="px-5 py-4 border border-slate-200 text-slate-700 hover:text-emerald-500 hover:bg-emerald-50/50 rounded-2xl font-bold flex items-center gap-2 transition-all active:scale-95 text-xs uppercase tracking-wider"
             >
                <Download size={16} /> Exporter Registre
             </button>
           )}
           <button onClick={fetchData} className="p-4 text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-2xl transition-all">
              <RefreshCw size={22} className={loading ? 'animate-spin' : ''} />
           </button>
           {/* Nouveau Courrier — UNIQUEMENT Bureau d'Ordre */}
           {profile?.role === 'bureau_ordre' && (
             <button 
               onClick={() => setIsModalOpen(true)}
               className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 shadow-xl shadow-emerald-500/20 transition-all hover:-translate-y-0.5 active:translate-y-0 text-sm"
             >
                <Plus size={20} /> NOUVEAU COURRIER
             </button>
           )}
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm min-h-[500px]">
        {loading ? (
          <div className="py-32 flex flex-col items-center justify-center gap-4 italic text-slate-400">
             <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
             <p className="font-black text-xs uppercase tracking-widest">Récupération des dossiers...</p>
          </div>
        ) : filteredMails.length > 0 ? (
          <div className="divide-y divide-slate-50">
            {filteredMails.map(m => {
              const sla = getSLAIndicator(m.created_at, m.status);
              return (
                <div 
                  key={m.id} 
                  className="p-8 flex items-center justify-between group hover:bg-slate-50 transition-all cursor-pointer"
                  onClick={() => navigate(`/courrier/${m.id}`)}
                >
                  <div className="flex items-center gap-6">
                     <div className="relative">
                        <div className="w-14 h-14 bg-white rounded-2xl border border-slate-100 flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors shadow-sm font-bold text-xs">
                           BO
                        </div>
                        <span 
                          title={sla.text}
                          className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${sla.color} ${sla.pulse ? 'animate-ping' : ''}`}
                        />
                        {sla.pulse && (
                          <span 
                            title={sla.text}
                            className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${sla.color}`}
                          />
                        )}
                     </div>
                     <div>
                        <h3 className="font-extrabold text-slate-900 text-lg leading-tight group-hover:text-emerald-600 transition-colors">{m.title}</h3>
                      <div className="flex items-center gap-4 mt-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                         <span className="flex items-center gap-1"><Tag size={12}/> {m.num_ordre}</span>
                         <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                         <span className="flex items-center gap-1"><Send size={12}/> {m.expediteur}</span>
                         <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                         <span className="text-emerald-500">{new Date(m.date_arrivee || m.created_at).toLocaleDateString()}</span>
                      </div>
                   </div>
                </div>
                <div className="flex items-center gap-4">
                   <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${m.priority === 'urgent' || m.priority === 'tres_urgent' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>{m.priority === 'tres_urgent' ? 'TRÈS URGENT' : (m.priority || 'NORMAL').toUpperCase()}</span>
                   <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                     m.status === 'reçu' ? 'bg-blue-100 text-blue-600' :
                     m.status === 'soumis_sg' ? 'bg-amber-100 text-amber-600' :
                     m.status === 'en_division' || m.status === 'en_service' ? 'bg-indigo-100 text-indigo-600' :
                     m.status === 'en_traitement' ? 'bg-orange-100 text-orange-600' :
                     m.status === 'traité' || m.status === 'archivé' ? 'bg-emerald-100 text-emerald-600' :
                     'bg-slate-100 text-slate-500'
                   }`}>{m.status}</span>
                   <ArrowRight size={22} className="text-slate-200 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                </div>
              </div>
            );
          })}
          </div>
        ) : (
          <div className="py-32 text-center text-slate-300 flex flex-col items-center gap-4">
             <Clock size={64} className="opacity-10" />
             <p className="font-black italic text-xl">Journal du courrier vide.</p>
          </div>
        )}
      </div>

      {/* Form Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Enregistrement Complet Bureau d'Ordre">
        <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] overflow-y-auto px-2 pb-4 slim-scroll">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                 <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">Objet du Courrier</label>
                 <textarea required value={formData.title}
                    className="w-full p-5 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-slate-900 min-h-[100px] placeholder:font-medium"
                    placeholder="Saisir l'objet détaillé..."
                    onChange={(e) => setFormData({...formData, title: e.target.value})} />
              </div>
              <div>
                 <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">N° d'Ordre (BO)</label>
                 <input type="text" required value={formData.num_ordre}
                    className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-black"
                    placeholder="Ex: 1245/2026"
                    onChange={(e) => setFormData({...formData, num_ordre: e.target.value})} />
              </div>
              <div>
                 <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">Référence</label>
                 <input type="text" required value={formData.reference}
                    className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-black"
                    placeholder="Ex: REF-AB-01"
                    onChange={(e) => setFormData({...formData, reference: e.target.value})} />
              </div>
              <div>
                 <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">Expéditeur / Source</label>
                 <input type="text" required value={formData.expediteur}
                    className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-black text-emerald-600"
                    placeholder="Nom ou Institution"
                    onChange={(e) => setFormData({...formData, expediteur: e.target.value})} />
              </div>
              <div>
                 <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 block">Date d'arrivée</label>
                 <input type="date" required value={formData.date_arrivee}
                    className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-black"
                    onChange={(e) => setFormData({...formData, date_arrivee: e.target.value})} />
              </div>
              <div>
                 <label className="text-[11px] font-black text-red-400 uppercase tracking-[0.2em] mb-2 block">Priorité du Dossier</label>
                 <select value={formData.priority}
                    className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-black text-sm"
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}>
                    <option value="normal">NORMAL</option>
                    <option value="urgent">URGENT 🟠</option>
                    <option value="tres_urgent">TRÈS URGENT 🔴</option>
                 </select>
              </div>
              <div>
                 <label className="text-[11px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-2 block">Division Affectée</label>
                 <select value={formData.service_id}
                    className="w-full p-4 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500/20 font-black text-sm"
                    onChange={(e) => setFormData({...formData, service_id: e.target.value})}>
                    <option value="">-- Choisir une Division --</option>
                    {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                 </select>
              </div>
              <div className="md:col-span-2 bg-slate-50 p-4 rounded-2xl">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">ℹ️ Les instructions du Gouverneur et du SG seront ajoutées automatiquement lors du passage en Secrétariat Général.</p>
              </div>
           </div>
           <button type="submit" disabled={loading}
              className="w-full py-6 bg-slate-900 text-white rounded-3xl font-black text-sm uppercase tracking-[0.3em] shadow-2xl hover:bg-emerald-600 transition-all active:scale-95 disabled:opacity-50">
              {loading ? "TRANSFERT EN COURS..." : "VALIDER L'ENREGISTREMENT"}
           </button>
        </form>
      </Modal>
    </div>
  );
};

export default MailList;

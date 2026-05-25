import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Clock, 
  Building, 
  FileText, 
  Download, 
  CheckCircle,
  AlertCircle,
  Save,
  MessageSquare,
  User,
  Send,
  Check,
  Archive,
  CornerDownRight,
  TrendingUp
} from 'lucide-react';
import { useAuth, ROLE_LABELS } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const MailDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile, isAdmin, isBureauOrdre, isSG, isGouverneur, isChefDivision, isChefService, isAgent } = useAuth();
  
  const [mail, setMail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');
  const [isEditing, setIsEditing] = useState(false);
  const [services, setServices] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // États locaux de saisie pour transition
  const [actionComment, setActionComment] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [instrGouv, setInstrGouv] = useState('');
  const [instrSg, setInstrSg] = useState('');
  const [instrDiv, setInstrDiv] = useState('');
  const [draftResponse, setDraftResponse] = useState('');

  const statusRef = useRef();
  const actionsRef = useRef();
  const observationsRef = useRef();
  const serviceRef = useRef();
  const fileInputRef = useRef();
  const [scanFile, setScanFile] = useState(null);
  const [logs, setLogs] = useState([]);
  const [routingData, setRoutingData] = useState({
    instructions: [],
    destinations: [],
    divisions: [],
    actions: [],
    observations: ""
  });

  const toggleRoutingItem = (category, item) => {
    setRoutingData(prev => {
      const currentList = prev[category] || [];
      const newList = currentList.includes(item)
        ? currentList.filter(i => i !== item)
        : [...currentList, item];
      return { ...prev, [category]: newList };
    });
  };

  const reloadAllData = async () => {
    try {
      const mailRes = await fetch(`${API_URL}/api/courriers/${id}`);
      if (mailRes.ok) {
        const mailData = await mailRes.json();
        if (mailData.service_name) mailData.services = { name: mailData.service_name };
        setMail(mailData);
        setInstrGouv(mailData.instruction_gouv || '');
        setInstrSg(mailData.instruction_sg || '');
        setInstrDiv(mailData.instruction_division || '');
        setDraftResponse(mailData.reponse_redaction || '');
        setSelectedServiceId(mailData.service_id || '');
        setSelectedAgentId(mailData.agent_id || '');
        if (mailData.routing_data) {
          setRoutingData({
            instructions: mailData.routing_data.instructions || [],
            destinations: mailData.routing_data.destinations || [],
            divisions: mailData.routing_data.divisions || [],
            actions: mailData.routing_data.actions || [],
            observations: mailData.routing_data.observations || ""
          });
        }
      }
      
      const svcRes = await fetch(`${API_URL}/api/services`);
      if (svcRes.ok) setServices(await svcRes.json());

      const logsRes = await fetch(`${API_URL}/api/courriers/${id}/logs`);
      if (logsRes.ok) setLogs(await logsRes.json());

      const usersRes = await fetch(`${API_URL}/api/profiles`);
      if (usersRes.ok) setAllUsers(await usersRes.json());
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await reloadAllData();
      setLoading(false);
    };
    init();
  }, [id]);

  const handleAdvanceWorkflow = async (nextStatus, nextStep, commentText, extras = {}) => {
    setLoading(true);
    setSaveSuccess(false);
    try {
      // 1. Sauvegarde des instructions/affectations via PUT classique
      const putPayload = {
        ...extras,
      };
      if (Object.keys(putPayload).length > 0) {
        const putRes = await fetch(`${API_URL}/api/courriers/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(putPayload)
        });
        if (!putRes.ok) throw new Error('Erreur de mise à jour des champs');
      }

      // 2. Avancement du workflow via POST
      const res = await fetch(`${API_URL}/api/courriers/${id}/advance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'status_change',
          user_name: profile?.full_name || 'Utilisateur',
          user_role: profile?.role || 'agent',
          next_step: nextStep,
          new_status: nextStatus,
          comment: commentText || `Etape passée à: ${nextStatus}`,
          agent_id: extras.agent_id || null,
          service_id: extras.service_id || null,
        })
      });

      if (!res.ok) throw new Error('Erreur lors du changement d\'étape');

      // Réinitialiser les champs de saisie locale
      setActionComment('');
      
      await reloadAllData();
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Workflow transition error:", err);
      alert("Erreur: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!mail) return;
    setLoading(true);
    setSaveSuccess(false);
    try {
      const updateData = {
        status: statusRef.current?.value || mail.status,
        actions_entreprises: actionsRef.current?.value || mail.actions_entreprises,
        observations: observationsRef.current?.value || mail.observations,
        service_id: serviceRef.current?.value || mail.service_id,
        routing_data: routingData,
      };

      const updateRes = await fetch(`${API_URL}/api/courriers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      if (!updateRes.ok) throw new Error('Erreur lors de la mise à jour');

      setIsEditing(false);
      // Rechargement des données fraîches
      const reloadRes = await fetch(`${API_URL}/api/courriers/${id}`);
      if (reloadRes.ok) {
        const data = await reloadRes.json();
        if (data.service_name) data.services = { name: data.service_name };
        setMail(data);
      }

      const logsRes = await fetch(`${API_URL}/api/courriers/${id}/logs`);
      if (logsRes.ok) setLogs(await logsRes.json());

      // Afficher le message de succès visuel pendant 3 secondes
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      
    } catch (err) {
      console.error("Save error:", err);
      alert("Erreur: " + (err.message || "Une erreur inconnue est survenue"));
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading && !mail) return (
    <div className="h-96 flex flex-col items-center justify-center p-20">
      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-slate-500 font-bold italic">Synchronisation du dossier...</p>
    </div>
  );
  
  if (!mail) return <div className="p-20 text-center font-bold text-red-500 bg-red-50 rounded-3xl m-10">Dossier introuvable.</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-fade-in">
      {/* Top Navigation */}
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center bg-white rounded-xl shadow-sm border border-slate-200 hover:text-emerald-500 transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Courrier BO-{mail.num_ordre}</h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2">
               REF: {mail.reference} <span className="text-emerald-500">•</span> {mail.type}
            </p>
          </div>
        </div>
        <div className="flex gap-3 print:hidden">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-900 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all"
          >
            <Download size={18} /> Imprimer la Fiche
          </button>
          {['bureau_ordre', 'sg', 'admin'].includes(profile?.role) && (
            <button 
              onClick={isEditing ? handleSave : () => setIsEditing(true)}
              disabled={loading}
              className={`flex items-center gap-2 px-8 py-3 ${isEditing ? 'bg-slate-900' : 'bg-emerald-500'} text-white rounded-2xl font-bold text-sm shadow-xl transition-all hover:-translate-y-0.5 active:translate-y-0`}
            >
              {isEditing ? <Save size={18} /> : <CheckCircle size={18} />}
              {isEditing ? 'Valider les changements' : 'Modifier le Suivi'}
            </button>
          )}
        </div>
      </div>

      {/* Workflow Stepper */}
      <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm print:hidden">
        <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
          <TrendingUp size={16} className="text-emerald-500" />
          Suivi du Workflow Provincial
        </h2>
        <div className="flex items-center justify-between overflow-x-auto gap-4 py-2">
          {[
            { status: 'reçu', label: 'Saisie BO' },
            { status: 'soumis_sg', label: 'Cabinet/SG' },
            { status: 'en_division', label: 'Division' },
            { status: 'en_service', label: 'Service' },
            { status: 'en_traitement', label: 'Traitement' },
            { status: 'validé_service', label: 'Visé Service' },
            { status: 'validé_division', label: 'Visé Division' },
            { status: 'traité', label: 'Traité' },
            { status: 'archivé', label: 'Archivé' }
          ].map((step, idx, arr) => {
            const isPast = arr.findIndex(s => s.status === mail.status) >= idx;
            const isCurrent = mail.status === step.status;
            return (
              <React.Fragment key={step.status}>
                <div className="flex flex-col items-center gap-2 relative min-w-[80px]">
                  <div className={`w-10 h-10 rounded-2xl border-2 flex items-center justify-center font-black text-sm transition-all ${
                    isCurrent ? 'bg-indigo-500 border-indigo-500 text-white scale-110 shadow-lg shadow-indigo-500/20' :
                    isPast ? 'bg-emerald-500 border-emerald-500 text-white' :
                    'bg-slate-50 border-slate-200 text-slate-400'
                  }`}>
                    {isPast && !isCurrent ? '✓' : idx + 1}
                  </div>
                  <span className={`text-[10px] font-black uppercase tracking-wider text-center mt-1 whitespace-nowrap ${
                    isCurrent ? 'text-indigo-600 font-extrabold' : isPast ? 'text-emerald-600' : 'text-slate-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
                {idx < arr.length - 1 && (
                  <div className={`flex-1 h-[2px] min-w-[20px] mx-2 transition-all ${
                    arr.findIndex(s => s.status === mail.status) > idx ? 'bg-emerald-500' : 'bg-slate-200'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Actionable Workflow Panel */}
      {(() => {
        const stepsArr = [
          { status: 'reçu', label: 'Saisie BO' },
          { status: 'soumis_sg', label: 'Cabinet/SG' },
          { status: 'en_division', label: 'Division' },
          { status: 'en_service', label: 'Service' },
          { status: 'en_traitement', label: 'Traitement' },
          { status: 'validé_service', label: 'Visé Service' },
          { status: 'validé_division', label: 'Visé Division' },
          { status: 'traité', label: 'Traité' },
          { status: 'archivé', label: 'Archivé' }
        ];
        
        const currentStepIdx = stepsArr.findIndex(s => s.status === mail.status);
        
        let canAct = false;
        if (isAdmin) canAct = true;
        else if (mail.status === 'reçu' && isBureauOrdre) canAct = true;
        else if (mail.status === 'soumis_sg' && (isSG || isGouverneur)) canAct = true;
        else if (mail.status === 'en_division' && isChefDivision && profile?.service_id === mail.service_id) canAct = true;
        else if (mail.status === 'en_service' && isChefService && profile?.service_id === mail.service_id) canAct = true;
        else if (mail.status === 'en_traitement' && (isAgent || isChefService) && profile?.service_id === mail.service_id) canAct = true;
        else if (mail.status === 'validé_service' && isChefService && profile?.service_id === mail.service_id) canAct = true;
        else if (mail.status === 'validé_division' && isChefDivision && profile?.service_id === mail.service_id) canAct = true;
        else if (mail.status === 'traité' && (isBureauOrdre || isSG)) canAct = true;

        if (!canAct) return null;

        const divisionUsers = allUsers.filter(u => u.service_id === mail.service_id);

        return (
          <div className="bg-slate-50 border border-slate-100 rounded-[2rem] p-8 space-y-6 print:hidden">
            <div className="flex items-center gap-2 border-b border-slate-200 pb-4">
              <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                <CornerDownRight size={16} />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-sm">Action requise pour votre rôle ({ROLE_LABELS[profile?.role] || profile?.role})</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Instruction et avancement de l'étape courante</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* ÉTAPE : NOUVEAU (BO) */}
              {mail.status === 'reçu' && (
                <div className="md:col-span-2 space-y-4">
                  <p className="text-sm font-medium text-slate-600">Transmettre le courrier fraîchement enregistré au secrétariat général pour orientation administrative.</p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleAdvanceWorkflow('soumis_sg', 'sg', 'Transmis au Secrétariat Général par le Bureau d\'Ordre.')}
                      className="px-6 py-3.5 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/10"
                    >
                      <Send size={14} /> Transmettre au SG / Cabinet
                    </button>
                  </div>
                </div>
              )}

              {/* ÉTAPE : SOUMIS SG — SG oriente vers une division */}
              {mail.status === 'soumis_sg' && isSG && (
                <div className="md:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">1. Sélectionner la division destinataire</label>
                      <select
                        value={selectedServiceId}
                        onChange={(e) => setSelectedServiceId(e.target.value)}
                        className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="">Sélectionner une division...</option>
                        {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">2. Votre instruction (Secrétaire Général)</label>
                      <textarea
                        value={instrSg}
                        onChange={(e) => setInstrSg(e.target.value)}
                        placeholder="ex: Aux fins demandées, M'en parler..."
                        className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/20"
                        rows="2"
                      />
                    </div>
                  </div>

                  {mail.instruction_gouv && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                      <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Instruction de Mr. le Gouverneur</p>
                      <p className="text-sm font-bold text-amber-800 italic">"{mail.instruction_gouv}"</p>
                    </div>
                  )}

                  <button
                    disabled={!selectedServiceId}
                    onClick={() => {
                      const sName = services.find(s => s.id === selectedServiceId)?.name;
                      handleAdvanceWorkflow(
                        'en_division', 
                        'chef_division', 
                        `Orienté vers la division '${sName}' par le Secrétaire Général.`,
                        { service_id: selectedServiceId, instruction_sg: instrSg }
                      );
                    }}
                    className="px-6 py-3.5 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send size={14} /> Orienter et Transmettre à la division
                  </button>
                </div>
              )}

              {/* ÉTAPE : SOUMIS SG — Le Gouverneur peut ajouter ses instructions */}
              {mail.status === 'soumis_sg' && isGouverneur && (
                <div className="md:col-span-2 space-y-6">
                  <p className="text-sm font-medium text-slate-600">Saisir vos instructions pour ce dossier avant l'orientation par le Secrétaire Général.</p>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Instruction de Mr. le Gouverneur</label>
                    <textarea
                      value={instrGouv}
                      onChange={(e) => setInstrGouv(e.target.value)}
                      placeholder="ex: Faire le nécessaire, Urgent, M'en parler..."
                      className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/20"
                      rows="2"
                    />
                  </div>
                  <button
                    disabled={!instrGouv}
                    onClick={() => {
                      handleAdvanceWorkflow(
                        'soumis_sg',
                        'sg',
                        `Instruction du Gouverneur ajoutée: "${instrGouv}"`,
                        { instruction_gouv: instrGouv }
                      );
                    }}
                    className="px-6 py-3.5 bg-red-600 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-red-700 transition-all flex items-center gap-2 shadow-lg shadow-red-600/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Check size={14} /> Valider mon instruction
                  </button>
                </div>
              )}

              {/* ÉTAPE : EN DIVISION (Chef Division doit assigner) */}
              {mail.status === 'en_division' && (
                <div className="md:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">1. Assigner à un agent / responsable de la division</label>
                      <select
                        value={selectedAgentId}
                        onChange={(e) => setSelectedAgentId(e.target.value)}
                        className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/20"
                      >
                        <option value="">Sélectionner un collaborateur...</option>
                        {divisionUsers.map(u => <option key={u.id} value={u.id}>{u.full_name} ({ROLE_LABELS[u.role] || u.role})</option>)}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">2. Instruction de Division (facultatif)</label>
                      <input
                        type="text"
                        value={instrDiv}
                        onChange={(e) => setInstrDiv(e.target.value)}
                        placeholder="ex: Traiter en priorité..."
                        className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>

                  <button
                    disabled={!selectedAgentId}
                    onClick={() => {
                      const uName = allUsers.find(u => u.id === selectedAgentId)?.full_name;
                      handleAdvanceWorkflow(
                        'en_traitement', 
                        'agent', 
                        `Assigné à l'agent ${uName} par le Chef de Division.`,
                        { agent_id: selectedAgentId, instruction_division: instrDiv }
                      );
                    }}
                    className="px-6 py-3.5 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send size={14} /> Assigner à l'agent
                  </button>
                </div>
              )}

              {/* ÉTAPE : EN TRAITEMENT (Rapport agent) */}
              {mail.status === 'en_traitement' && (
                <div className="md:col-span-2 space-y-6">
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">1. Rédaction de la réponse / Actions entreprises</label>
                      <textarea
                        value={draftResponse}
                        onChange={(e) => setDraftResponse(e.target.value)}
                        placeholder="Saisir la proposition de réponse, le rapport technique ou les actions réalisées..."
                        className="w-full p-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500/20"
                        rows="3"
                      />
                    </div>
                  </div>

                  <button
                    disabled={!draftResponse}
                    onClick={() => {
                      handleAdvanceWorkflow(
                        'validé_service', 
                        'chef_service', 
                        `Proposition de réponse rédigée et soumise pour validation.`,
                        { reponse_redaction: draftResponse, actions_entreprises: draftResponse }
                      );
                    }}
                    className="px-6 py-3.5 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/10 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Check size={14} /> Soumettre la réponse pour validation
                  </button>
                </div>
              )}

              {/* ÉTAPE : VALIDÉ SERVICE (Validation Chef Service) */}
              {mail.status === 'validé_service' && (
                <div className="md:col-span-2 space-y-4">
                  <p className="text-sm font-medium text-slate-600">Veuillez vérifier et valider la proposition de réponse rédigée par l'agent avant transmission.</p>
                  <button
                    onClick={() => handleAdvanceWorkflow('validé_division', 'chef_division', 'Réponse visée par le Chef de Service.')}
                    className="px-6 py-3.5 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/10"
                  >
                    <Check size={14} /> Viser et Transmettre au Chef de Division
                  </button>
                </div>
              )}

              {/* ÉTAPE : VALIDÉ DIVISION (Validation Chef Division) */}
              {mail.status === 'validé_division' && (
                <div className="md:col-span-2 space-y-4">
                  <p className="text-sm font-medium text-slate-600">Veuillez apposer le visa de division final sur cette réponse administrative.</p>
                  <button
                    onClick={() => handleAdvanceWorkflow('traité', 'chef_division', 'Réponse visée définitivement par le Chef de Division. Dossier marqué traité.')}
                    className="px-6 py-3.5 bg-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-600/10"
                  >
                    <Check size={14} /> Viser définitivement & Marquer Traité
                  </button>
                </div>
              )}

              {/* ÉTAPE : TRAITÉ (En attente d'archivage) */}
              {mail.status === 'traité' && (
                <div className="md:col-span-2 space-y-4">
                  <p className="text-sm font-medium text-slate-600">Le dossier est traité. Archiver physiquement et numériquement ce courrier.</p>
                  <button
                    onClick={() => handleAdvanceWorkflow('archivé', 'bureau_ordre', 'Courrier classé et archivé définitivement.')}
                    className="px-6 py-3.5 bg-slate-900 text-white font-black text-xs uppercase tracking-widest rounded-xl hover:bg-slate-800 transition-all flex items-center gap-2 shadow-lg shadow-slate-900/10"
                  >
                    <Archive size={14} /> Archiver définitivement
                  </button>
                </div>
              )}

            </div>
          </div>
        );
      })()}

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit print:hidden">
        {['general', 'suivi', 'scans', 'circulation'].map(tab => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              {tab === 'circulation' ? '📋 Fiche de Circulation' : tab}
            </button>
        ))}
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Main Content (Changes based on tab) */}
        <div className="lg:col-span-2 space-y-8">
            
            <div className={activeTab === 'general' ? 'block animate-in fade-in slide-in-from-bottom-4 duration-500' : 'hidden'}>
              <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-2 mb-8 text-emerald-600 font-bold border-b border-slate-50 pb-4">
                    <Building size={18} />
                    <h2 className="uppercase tracking-[0.2em] text-[10px] font-black">Informations Bureau d'Ordre</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="col-span-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Objet du Courrier</label>
                        <p className="text-slate-900 font-bold bg-slate-50 p-4 rounded-2xl border border-slate-100 leading-relaxed font-serif italic text-lg">
                            "{mail.title}"
                        </p>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Expéditeur</label>
                        <p className="font-bold text-slate-900">{mail.expediteur || 'Inconnu'}</p>
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Division Assignée</label>
                        <p className="font-bold text-emerald-600 uppercase text-xs">{mail.services?.name || 'En attente'}</p>
                    </div>
                  </div>
              </div>
            </div>

            <div className={activeTab === 'suivi' ? 'block animate-in fade-in slide-in-from-bottom-4 duration-500' : 'hidden'}>
              <div className={`p-8 rounded-[2rem] border transition-all ${isEditing ? 'bg-amber-50/50 border-amber-200' : 'bg-white border-slate-100'} shadow-sm`}>
                  <div className="flex items-center justify-between mb-8 border-b border-slate-50 pb-4">
                    <div className="flex items-center gap-2 text-slate-900 font-bold">
                      <Clock size={18} className="text-emerald-500" />
                      <h2 className="uppercase tracking-[0.2em] text-[10px] font-black">Suivi Division & Exécution</h2>
                    </div>
                    <div className="flex items-center gap-4">
                        {isEditing && (
                            <select ref={serviceRef} defaultValue={mail.service_id} className="bg-white border-slate-200 text-[10px] font-bold rounded-lg px-3 py-1">
                                <option value="">Ré-assigner division...</option>
                                {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        )}
                        <select 
                        ref={statusRef} 
                        disabled={!isEditing}
                        defaultValue={mail.status}
                        className="bg-slate-100 border-none text-[10px] font-black uppercase tracking-widest rounded-lg px-3 py-1 cursor-pointer focus:ring-0"
                        >
                            <option value="reçu">🔴 Nouveau</option>
                            <option value="en cours">🟠 En Cours</option>
                            <option value="traité">🟢 Traité</option>
                        </select>
                    </div>
                  </div>
                  <div className="space-y-6">
                      <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Actions entreprises</label>
                          <textarea 
                              ref={actionsRef}
                              readOnly={!isEditing}
                              defaultValue={mail.actions_entreprises}
                              placeholder="Aucune action saisie..."
                              className={`w-full p-6 rounded-2xl font-medium text-sm transition-all ${isEditing ? 'bg-white border-2 border-emerald-500/20 ring-4 ring-emerald-500/5' : 'bg-slate-50 border-none cursor-default'}`}
                              rows="3"
                          />
                      </div>
                      <div>
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Observations finales</label>
                          <textarea 
                              ref={observationsRef}
                              readOnly={!isEditing}
                              defaultValue={mail.observations}
                              placeholder="Observations au besoin..."
                              className={`w-full p-6 rounded-2xl font-medium text-sm transition-all ${isEditing ? 'bg-white border-2 border-emerald-500/20 ring-4 ring-emerald-500/5' : 'bg-slate-50 border-none cursor-default'}`}
                              rows="2"
                          />
                      </div>
                  </div>
                  
                  {/* Timeline d'Activité / Audit Log */}
                  <div className="mt-8 border-t border-slate-100 pt-8">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                       <Clock size={14} className="text-emerald-500" />
                       Historique d'Instruction & Traçabilité (SLA)
                    </h3>
                    
                    <div className="relative border-l-2 border-slate-100 pl-6 ml-3 space-y-6">
                      {logs.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">Aucun historique d'activité disponible.</p>
                      ) : (
                        logs.map(log => {
                          const logDate = new Date(log.created_at);
                          const formattedTime = logDate.toLocaleDateString() + ' à ' + logDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                          return (
                            <div key={log.id} className="relative animate-in fade-in slide-in-from-left-4 duration-300">
                              {/* Pulsing pastille */}
                              <span className="absolute -left-[31px] top-1 bg-white border-2 border-slate-100 rounded-full w-4 h-4 flex items-center justify-center shadow-sm">
                                <span className={`w-2 h-2 rounded-full ${
                                  log.action_type === 'creation' ? 'bg-blue-500' :
                                  log.action_type === 'status_change' ? 'bg-amber-500' : 'bg-emerald-500'
                                }`} />
                              </span>
                              <div>
                                <p className="text-xs font-bold text-slate-800 leading-none">
                                  {log.description}
                                </p>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">
                                  Par : {log.user_name} • le {formattedTime}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
              </div>
            </div>

            <div className={activeTab === 'scans' ? 'block animate-in fade-in slide-in-from-bottom-4 duration-500' : 'hidden'}>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) setScanFile(URL.createObjectURL(file));
                }} 
                className="hidden" 
                accept="image/*,application/pdf"
              />
              
              {!scanFile ? (
                <div className="bg-white p-12 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-300">
                      <FileText size={48} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Aucun document numérisé</h3>
                    <p className="text-slate-500 text-sm max-w-xs mt-2">Le scan de ce courrier n'a pas encore été importé dans le système.</p>
                    <button 
                      onClick={() => fileInputRef.current.click()}
                      className="mt-8 px-6 py-3 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-lg shadow-slate-900/10"
                    >
                      Importer un scan
                    </button>
                </div>
              ) : (
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-emerald-500" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Aperçu du document numérisé</span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setScanFile(null)}
                        className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-red-500 hover:bg-red-50 transition-colors"
                      >
                        Supprimer
                      </button>
                      <button 
                        onClick={() => fileInputRef.current.click()}
                        className="px-3 py-1.5 bg-slate-900 rounded-lg text-[10px] font-bold text-white hover:bg-slate-800 transition-colors"
                      >
                        Remplacer
                      </button>
                    </div>
                  </div>
                  <div className="aspect-[1/1.4] bg-slate-200 relative group overflow-hidden">
                    <iframe 
                      src={scanFile} 
                      className="w-full h-full border-none"
                      title="Aperçu du scan"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                       <p className="text-white font-black uppercase text-[10px] tracking-widest border border-white/20 px-4 py-2 rounded-full backdrop-blur-md">Mode Prévisualisation</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className={activeTab === 'circulation' ? 'block animate-in fade-in slide-in-from-bottom-4 duration-500' : 'hidden'}>
              <div className="space-y-6">
                {/* BLOC GOUVERNEUR */}
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-bl-[4rem] -mr-8 -mt-8 opacity-50 flex items-center justify-center pt-8 pr-8">
                     <span className="text-xs font-black text-slate-200">CAB</span>
                  </div>
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <span className="w-2 h-2 bg-slate-900 rounded-full"></span> 1. Instruction de Mr. le Gouverneur
                  </h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {['Faire le nécessaire', 'Réponse', 'Fiche (Etude & Avis)', 'Aux fins demandées', 'Urgent', "M'en parler", 'Visa', 'A programmer'].map(opt => {
                      const isActive = routingData.instructions.includes(opt);
                      return (
                        <button 
                          key={opt} 
                          onClick={() => toggleRoutingItem('instructions', opt)}
                          className={`p-4 border rounded-2xl text-[11px] font-bold transition-all text-left flex items-center gap-2 group ${isActive ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-600 hover:border-slate-400'}`}
                        >
                          <div className={`w-4 h-4 border-2 rounded transition-colors ${isActive ? 'bg-emerald-500 border-emerald-500' : 'border-slate-200 group-hover:border-slate-400'}`}></div>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* BLOC DESTINATIONS PRINCIPALES */}
                <div className="flex gap-4">
                    {['SG', 'DAI', 'CAB', 'DPN'].map(pole => {
                      const isActive = routingData.destinations.includes(pole);
                      return (
                        <button 
                          key={pole} 
                          onClick={() => toggleRoutingItem('destinations', pole)}
                          className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg ${isActive ? 'bg-emerald-500 text-white scale-105 ring-4 ring-emerald-500/20' : 'bg-slate-900 text-white/50 hover:text-white'}`}
                        >
                          {pole}
                        </button>
                      );
                    })}
                </div>

                {/* BLOC SG / DAI - DIVISIONS */}
                <div className="bg-emerald-950 p-8 rounded-[2rem] text-white shadow-xl">
                  <h3 className="text-[10px] font-black text-emerald-400/60 uppercase tracking-[0.2em] mb-8">
                    2. Suivi de Mr le S.G. ou DAI — Ventilation Divisions
                  </h3>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {['D.E.I', 'DAEC', 'D.U.E', 'DAA', 'D.C.L', 'D.A.R', 'D.A.S', 'Autres'].map(div => {
                      const isActive = routingData.divisions.includes(div);
                      return (
                        <button 
                          key={div} 
                          onClick={() => toggleRoutingItem('divisions', div)}
                          className={`p-4 border rounded-2xl text-[11px] font-black transition-all ${isActive ? 'bg-emerald-500 border-emerald-400 shadow-xl shadow-emerald-500/20' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                        >
                          {div}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 border-t border-white/10">
                    {["M'en parler", 'Etude & avis', 'Information', 'Action/Réponse', 'Suivi', 'Visa'].map(act => {
                      const isActive = routingData.actions.includes(act);
                      return (
                        <button 
                          key={act} 
                          onClick={() => toggleRoutingItem('actions', act)}
                          className={`p-3 border rounded-xl text-[10px] font-bold transition-all flex items-center gap-2 ${isActive ? 'bg-emerald-500 border-emerald-400 text-white' : 'border-white/10 text-emerald-200/50 hover:border-emerald-400'}`}
                        >
                          <div className={`w-3 h-3 border rounded-sm transition-colors ${isActive ? 'bg-white border-white' : 'border-emerald-400/40'}`}></div>
                          {act}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* OBSERVATIONS */}
                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">Observations du Cabinet / S.G.</label>
                   <textarea 
                     value={routingData.observations}
                     onChange={(e) => setRoutingData(prev => ({ ...prev, observations: e.target.value }))}
                     className="w-full p-6 bg-slate-50 rounded-2xl border-none text-sm font-medium italic font-serif focus:ring-2 focus:ring-emerald-500/10 transition-all" 
                     placeholder="Saisir les observations de suivi ici..."
                     rows="3"
                   ></textarea>
                </div>

                {/* BOUTON SAUVEGARDE DÉDIÉ */}
                <div className="flex justify-end pt-4 print:hidden">
                   <button 
                     onClick={handleSave}
                     disabled={loading || saveSuccess}
                     className={`flex items-center gap-3 px-10 py-4 text-white rounded-2xl font-black text-sm shadow-xl transition-all ${saveSuccess ? 'bg-emerald-600 shadow-emerald-500/40 translate-y-0 scale-95' : 'bg-emerald-500 shadow-emerald-500/20 hover:bg-emerald-600 hover:-translate-y-1 active:translate-y-0'}`}
                   >
                     {loading ? (
                       <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                     ) : saveSuccess ? (
                       <CheckCircle size={20} className="text-white" />
                     ) : (
                       <Save size={20} />
                     )}
                     {saveSuccess ? 'Enregistrement Réussi !' : 'Enregistrer la Fiche de Circulation'}
                   </button>
                </div>
              </div>
            </div>
        </div>

        {/* --- SECTION DÉDIÉE À L'IMPRESSION (Invisible à l'écran) --- */}
        <div className="hidden print:block fixed inset-0 bg-white p-10 z-[9999] text-black font-serif leading-tight">
             <div className="flex justify-between items-start mb-8 border-b-2 border-black pb-4">
                <div className="text-sm font-bold flex items-start gap-4">
                   <img 
                     src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(window.location.href)}`} 
                     alt="QR Code de Suivi" 
                     className="w-16 h-16 border border-black p-1 bg-white"
                   />
                   <div>
                      PROVINCE EL JADIDA<br/>
                      CABINET
                   </div>
                </div>
               <div className="text-right">
                  <p className="text-xs">Date d'impression: {new Date().toLocaleDateString()}</p>
                  <p className="font-bold underline">FICHE DE CIRCULATION - BO-{mail.num_ordre}</p>
               </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-8">
               {['SG', 'DAI', 'CAB', 'DPN'].map(p => (
                 <div key={p} className={`border-2 border-black p-3 text-center font-bold ${routingData.destinations.includes(p) ? 'bg-slate-200' : ''}`}>
                    [ {routingData.destinations.includes(p) ? 'X' : '  '} ] {p}
                 </div>
               ))}
            </div>

            <div className="border-2 border-black p-6 mb-8">
               <h4 className="font-bold underline mb-4">- Instruction de Mr. le Gouverneur :</h4>
               <div className="grid grid-cols-2 gap-y-2 text-sm">
                  {['Faire le nécessaire', 'Réponse', 'Fiche (Etude & Avis)', 'Aux fins demandées', 'Urgent', "M'en parler", 'Visa', 'A programmer'].map(opt => (
                    <div key={opt} className="flex items-center gap-2">
                       <span className="w-4 h-4 border border-black inline-block text-center leading-[14px]">
                          {routingData.instructions.includes(opt) ? 'X' : ''}
                       </span>
                       {opt}
                    </div>
                  ))}
               </div>
               <div className="mt-8 border-t border-dotted border-black pt-4 italic">
                  Observations Cabinet: {routingData.observations || "..........................................................................."}
               </div>
            </div>

            <div className="border-2 border-black p-6">
               <h4 className="font-bold underline mb-4">- Suivi de Mr le S.G. ou DAI :</h4>
               <div className="grid grid-cols-4 gap-4 mb-6">
                  {['D.E.I', 'DAEC', 'D.U.E', 'DAA', 'D.C.L', 'D.A.R', 'D.A.S', 'Autres'].map(div => (
                    <div key={div} className={`border border-black p-2 text-center text-xs font-bold ${routingData.divisions.includes(div) ? 'bg-slate-200' : ''}`}>
                       {div} {routingData.divisions.includes(div) ? '(X)' : ''}
                    </div>
                  ))}
               </div>
               <div className="grid grid-cols-2 gap-y-2 text-sm">
                  {["M'en parler", 'Etude & avis', 'Information', 'Action/Réponse', 'Suivi', 'Visa'].map(act => (
                    <div key={act} className="flex items-center gap-2">
                       <span className="w-4 h-4 border border-black inline-block text-center leading-[14px]">
                          {routingData.actions.includes(act) ? 'X' : ''}
                       </span>
                       {act}
                    </div>
                  ))}
               </div>
            </div>

            <div className="mt-12 flex justify-between">
               <div className="text-xs">Date d'arrivée: {new Date(mail.created_at).toLocaleDateString()}</div>
               <div className="text-xs border-t border-black px-10 pt-2">Signature & Cachet</div>
            </div>
        </div>

        {/* Right Column - Instructions (visible uniquement après passage SG/Gouverneur) */}
        <div className="space-y-8">
            {(mail.instruction_gouv || mail.instruction_sg || ['en_division','en_service','en_traitement','validé_service','validé_division','traité','archivé'].includes(mail.status)) && (
            <div className="bg-slate-950 p-8 rounded-[2rem] text-white shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <MessageSquare size={120} />
                </div>
                <div className="relative z-10">
                    {/* Instruction Gouverneur — visible seulement si renseignée */}
                    {mail.instruction_gouv && (
                      <>
                        <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
                            <AlertCircle className="text-red-400" size={18} />
                            <h2 className="uppercase tracking-[0.2em] text-[10px] font-black">Instructions de Mr. le Gouverneur</h2>
                        </div>
                        <div className="bg-white/5 p-6 rounded-2xl border border-white/10 italic text-sm text-slate-300 leading-relaxed font-serif mb-8">
                           "{mail.instruction_gouv}"
                        </div>
                      </>
                    )}

                    {/* Instruction SG — visible seulement si renseignée */}
                    {mail.instruction_sg && (
                      <>
                        <div className="flex items-center gap-2 mb-6 border-b border-white/10 pb-4">
                            <MessageSquare className="text-blue-400" size={18} />
                            <h2 className="uppercase tracking-[0.2em] text-[10px] font-black">Instructions du Secrétaire Général</h2>
                        </div>
                        <div className="bg-white/5 p-6 rounded-2xl border border-white/10 italic text-sm text-slate-300 leading-relaxed font-serif mb-8">
                           "{mail.instruction_sg}"
                        </div>
                      </>
                    )}

                    {/* Message si aucune instruction n'a été saisie mais le courrier est passé par le SG */}
                    {!mail.instruction_gouv && !mail.instruction_sg && (
                      <div className="bg-white/5 p-6 rounded-2xl border border-white/10 text-sm text-slate-500 italic">
                        Aucune instruction hiérarchique n'a été saisie pour ce dossier.
                      </div>
                    )}

                    <p className="mt-8 text-[9px] text-slate-500 uppercase font-black tracking-widest">
                       Province d'El Jadida • Cabinet
                    </p>
                </div>
            </div>
            )}

            <div className="bg-emerald-50/50 p-8 rounded-[2rem] border border-emerald-100">
                <h3 className="text-xs font-black text-emerald-800 uppercase tracking-widest mb-6 border-b border-emerald-100 pb-4">Fiche Technique</h3>
                <div className="space-y-4">
                    <div className="flex justify-between text-sm py-1">
                        <span className="text-slate-400">Date d'arrivée</span>
                        <span className="font-bold text-slate-900">{new Date(mail.created_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between text-sm py-1">
                        <span className="text-slate-400">Priorité Dossier</span>
                        <span className={`font-black uppercase text-[10px] ${mail.priority === 'urgent' ? 'text-red-500' : 'text-emerald-600'}`}>{mail.priority || 'Normal'}</span>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MailDetails;

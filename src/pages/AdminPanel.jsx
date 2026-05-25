import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Building, 
  Plus, 
  Shield, 
  Trash2, 
  Edit3,
  Search,
  Mail,
  User,
  AtSign,
  Briefcase
} from 'lucide-react';
import Modal from '../components/Modal';
import { ROLE_LABELS } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    role: 'agent',
    service_id: '',
    poste: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profRes, svcRes] = await Promise.all([
        fetch(`${API_URL}/api/profiles`),
        fetch(`${API_URL}/api/services`)
      ]);
      if (profRes.ok) setUsers(await profRes.json());
      if (svcRes.ok) setServices(await svcRes.json());
    } catch (err) {
      console.error("AdminPanel fetch exception:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce compte ?')) {
      try {
        const res = await fetch(`${API_URL}/api/profiles/${id}`, { method: 'DELETE' });
        if (res.ok) setUsers(users.filter(u => u.id !== id));
        else alert("Erreur lors de la suppression");
      } catch (err) {
        alert("Erreur réseau");
      }
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      full_name: user.full_name,
      email: user.email,
      role: user.role,
      service_id: user.service_id || '',
      poste: user.poste || ''
    });
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setEditingUser(null);
    setFormData({
      full_name: '',
      email: '',
      role: 'agent',
      service_id: '',
      poste: ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const url = editingUser
        ? `${API_URL}/api/profiles/${editingUser.id}`
        : `${API_URL}/api/profiles`;
      const method = editingUser ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Erreur serveur');
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error("Error saving user:", err);
      alert("Erreur lors de l'enregistrement");
    }
  };

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96 gap-4">
      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-slate-500 font-medium italic animate-pulse">Chargement du configurateur...</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Configuration Province</h1>
          <p className="text-slate-500 font-medium italic">Gérez les axes administratifs et les accès du personnel.</p>
        </div>
        <button 
          onClick={handleAddNew}
          className="bg-emerald-500 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-xl shadow-emerald-500/20 transition-all hover:bg-emerald-600 hover:-translate-y-0.5"
        >
          <Plus size={20} />
          Ajouter un compte
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-xl shadow-slate-900/20 relative overflow-hidden group">
          <div className="relative z-10">
            <p className="text-4xl font-black mb-2">{users.length}</p>
            <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em]">Utilisateurs actifs</p>
          </div>
          <Users size={64} className="absolute -right-4 -bottom-4 text-white/5 group-hover:scale-110 transition-transform" />
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6 group hover:border-emerald-500 transition-all">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-3xl flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
            <Building size={32} />
          </div>
          <div>
            <p className="text-3xl font-black text-slate-900">{services.length}</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Divisions & Services</p>
          </div>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-6">
          <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-3xl flex items-center justify-center">
            <Shield size={32} />
          </div>
          <div>
            <p className="text-3xl font-black text-slate-900">Actif</p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Sécurité des Dossiers</p>
          </div>
        </div>
      </div>

      <div className="flex gap-1 p-1 bg-slate-100 rounded-2xl w-fit mb-4">
        <button 
          onClick={() => setActiveTab('users')}
          className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'users' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Gestion des Comptes
        </button>
        <button 
          onClick={() => setActiveTab('services')}
          className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'services' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Organigramme (Divisions)
        </button>
      </div>

      {activeTab === 'users' ? (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden animate-fade-in">
          <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
               <Shield size={20} className="text-emerald-500" />
               Contrôle d'Accès
            </h2>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Rechercher un membre..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 min-w-[300px]" 
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white">
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Identité</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Rôle Système</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Affectation</th>
                  <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 text-slate-600 flex items-center justify-center text-lg font-black capitalize">
                          {u.full_name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{u.full_name}</p>
                          <p className="text-xs text-slate-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest border ${
                        u.role === 'admin' ? 'bg-red-50 text-red-600 border-red-100' : 
                        u.role === 'gouverneur' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                        u.role === 'sg' ? 'bg-amber-50 text-amber-600 border-amber-100' :
                        u.role === 'bureau_ordre' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                        u.role === 'chef_division' || u.role === 'chef' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        u.role === 'chef_service' ? 'bg-teal-50 text-teal-600 border-teal-100' :
                        'bg-slate-50 text-slate-600 border-slate-200'
                      }`}>
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2 font-bold text-slate-600">
                        {u.services?.name || 'Non rattaché'}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex justify-end gap-2 pr-2">
                        <button 
                          onClick={() => handleEdit(u)}
                          className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(u.id)}
                          className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
           {services.map(s => (
             <div key={s.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm group hover:border-emerald-500 transition-all hover:shadow-xl hover:shadow-emerald-500/5">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 mb-6 group-hover:bg-emerald-500 group-hover:text-white transition-all">
                   <Building size={24} />
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-2">{s.name}</h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-6">{s.code || 'PROVINCE'}</p>
                <div className="flex justify-between items-center pt-6 border-t border-slate-50">
                   <span className="text-[10px] font-bold text-slate-400 opacity-60">Accès restreint</span>
                   <button className="text-emerald-500 text-xs font-bold hover:underline">Gérer</button>
                </div>
             </div>
           ))}
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? "Modifier le compte" : "Ajouter un nouveau compte"}
      >
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <User size={14} /> Nom complet
              </label>
              <input 
                required
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-slate-900"
                placeholder="ex: Ahmed Alami"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <AtSign size={14} /> Email professionnel
              </label>
              <input 
                required
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-slate-900"
                placeholder="ex: a.alami@diwan.ma"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Shield size={14} /> Rôle système
              </label>
              <select 
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-slate-900"
              >
                <option value="admin">Administrateur Système</option>
                <option value="bureau_ordre">Bureau d'Ordre</option>
                <option value="sg">Secrétaire Général</option>
                <option value="gouverneur">Gouverneur</option>
                <option value="chef_division">Chef de Division</option>
                <option value="chef_service">Chef de Service</option>
                <option value="agent">Agent Administratif</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Briefcase size={14} /> Division d'affectation
              </label>
              <select 
                value={formData.service_id}
                onChange={(e) => setFormData({...formData, service_id: e.target.value})}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-slate-900"
              >
                <option value="">Sélectionner une division (si applicable)</option>
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <User size={14} /> Poste / Titre Administratif
              </label>
              <input 
                type="text"
                value={formData.poste}
                onChange={(e) => setFormData({...formData, poste: e.target.value})}
                className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-emerald-500/20 font-bold text-slate-900"
                placeholder="ex: Inspecteur divisionnaire, Chargé de la coordination..."
              />
            </div>
          </div>
          
          <div className="flex gap-4 pt-4">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-8 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
            >
              Annuler
            </button>
            <button 
              type="submit"
              className="flex-1 px-8 py-4 bg-emerald-500 text-white rounded-2xl font-bold shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminPanel;

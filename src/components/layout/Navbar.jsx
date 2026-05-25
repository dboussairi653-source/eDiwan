import React, { useState, useEffect } from 'react';
import { Search, Bell, HelpCircle, FileText, ArrowRight, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Navbar = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const navigate = useNavigate();

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const { profile, isAdmin } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const fetchNotifications = async () => {
    try {
      const serviceId = isAdmin ? '' : (profile?.service_id || '');
      const res = await fetch(`${API_URL}/api/notifications?service_id=${serviceId}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error("Erreur notifications fetch:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 10000);
    return () => clearInterval(interval);
  }, [profile, isAdmin]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const handleMarkAsRead = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/notifications/${id}/read`, {
        method: 'PUT'
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAll = async () => {
    try {
      const serviceId = isAdmin ? null : profile?.service_id;
      const res = await fetch(`${API_URL}/api/notifications/clear`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: serviceId })
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const searchMails = async () => {
      if (query.trim().length < 2) {
        setResults([]);
        setIsSearching(false);
        return;
      }
      
      setIsSearching(true);
      try {
        const res = await fetch(`${API_URL}/api/search?q=${query}`);
        const data = await res.json();
        setResults(data);
        setShowResults(true);
      } catch (err) {
        console.error("Erreur recherche:", err);
      } finally {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(searchMails, 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-50 font-sans">
      <div className="flex items-center gap-4 w-1/3">
        <div className="relative w-full max-w-sm group">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            {isSearching ? (
              <RefreshCw className="text-emerald-500 animate-spin" size={16} />
            ) : (
              <Search className="text-slate-400 group-focus-within:text-emerald-500 transition-colors" size={18} />
            )}
          </div>
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowResults(true)}
            onBlur={() => setTimeout(() => setShowResults(false), 200)}
            placeholder="Rechercher un dossier, une réf..." 
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />

          {showResults && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 shadow-2xl rounded-2xl overflow-hidden animate-fade-in z-[100]">
              <div className="p-2 space-y-1">
                {results.map(r => (
                  <div 
                    key={r.id}
                    onClick={() => {
                      navigate(`/courrier/${r.id}`);
                      setShowResults(false);
                      setQuery('');
                    }}
                    className="p-3 flex items-center justify-between hover:bg-slate-50 cursor-pointer rounded-xl group transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-500">
                        <FileText size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 leading-tight">{r.title}</p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">Réf: {r.reference} | {r.expediteur}</p>
                      </div>
                    </div>
                    <ArrowRight size={14} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {showResults && query.length >= 2 && results.length === 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 shadow-xl rounded-2xl p-4 text-center text-xs text-slate-400 font-medium">
              Aucun dossier trouvé pour "{query}"
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 relative">
        <button 
          onClick={() => setShowNotifications(!showNotifications)}
          className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors relative"
        >
          <Bell size={20} className={unreadCount > 0 ? 'text-emerald-500' : ''} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-red-500 text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white animate-pulse">
              {unreadCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-white/95 backdrop-blur-md border border-slate-100 shadow-2xl rounded-2xl overflow-hidden z-[110] animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="p-4 border-b border-slate-50 flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Alertes & Assignations</span>
              {unreadCount > 0 && (
                <button 
                  onClick={handleClearAll}
                  className="text-[9px] font-bold text-emerald-600 hover:underline"
                >
                  Tout marquer lu
                </button>
              )}
            </div>
            
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-50">
              {notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  Aucune notification
                </div>
              ) : (
                notifications.map(n => (
                  <div 
                    key={n.id} 
                    onClick={() => {
                      handleMarkAsRead(n.id);
                      setShowNotifications(false);
                    }}
                    className={`p-3.5 text-left transition-colors cursor-pointer hover:bg-slate-50 flex items-start gap-2.5 ${!n.is_read ? 'bg-slate-50/50 border-l-2 border-emerald-500' : ''}`}
                  >
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.is_read ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                    <div className="space-y-0.5">
                      <p className={`text-xs leading-tight ${!n.is_read ? 'font-bold text-slate-800' : 'text-slate-500'}`}>{n.title}</p>
                      <p className="text-[10px] text-slate-400 leading-snug">{n.message}</p>
                      <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest pt-1">{new Date(n.created_at).toLocaleDateString()} {new Date(n.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
          <HelpCircle size={20} />
        </button>
        
        <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
        
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Province de</p>
            <p className="text-sm font-black text-slate-900 leading-none">El Jadida</p>
          </div>
          <img 
            src="/assets/logo-morocco.svg" 
            alt="Morocco Coat of Arms" 
            className="h-10 w-auto object-contain"
          />
        </div>
      </div>
    </header>
  );
};

export default Navbar;

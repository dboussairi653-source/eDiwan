import React, { useState, useEffect } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const Diagnostic = () => {
    const [status, setStatus] = useState({
        api: 'Vérification...',
        db: 'Vérification...',
        auth: 'Vérification...'
    });

    useEffect(() => {
        const check = async () => {
            // Test 1 : API accessible ?
            let apiStatus = 'Erreur ❌';
            try {
                const res = await fetch(`${API_URL}/api/services`);
                apiStatus = res.ok ? 'Connecté ✅' : `Erreur ${res.status} ❌`;
            } catch (e) { apiStatus = `Hors ligne ❌ (${e.message})`; }

            // Test 2 : Base de données (via courriers)
            let dbStatus = 'Erreur ❌';
            try {
                const res = await fetch(`${API_URL}/api/courriers?limit=1`);
                if (res.ok) {
                    const data = await res.json();
                    dbStatus = `Accessible ✅ (${data.length} résultat(s))`;
                } else {
                    dbStatus = `Erreur ${res.status} ❌`;
                }
            } catch (e) { dbStatus = e.message; }

            // Test 3 : Session locale
            let authStatus = 'Aucune session ❓';
            try {
                const saved = localStorage.getItem('diwan_session');
                if (saved) {
                    const session = JSON.parse(saved);
                    authStatus = session?.user?.email ? `Connecté: ${session.user.email} ✅` : 'Session invalide ❌';
                }
            } catch (e) { authStatus = 'Erreur lecture session ❌'; }

            setStatus({ api: apiStatus, db: dbStatus, auth: authStatus });
        };
        check();
    }, []);

    return (
        <div className="space-y-4 mt-6">
            <h2 className="text-lg font-black text-slate-900 mb-4">Diagnostic Système — PostgreSQL Local</h2>
            <div className="flex justify-between p-4 bg-slate-50 rounded-xl">
                <span className="font-bold">API Express (:{API_URL.split(':').pop()}) :</span>
                <span>{status.api}</span>
            </div>
            <div className="flex justify-between p-4 bg-slate-50 rounded-xl">
                <span className="font-bold">Base PostgreSQL :</span>
                <span>{status.db}</span>
            </div>
            <div className="flex justify-between p-4 bg-slate-50 rounded-xl">
                <span className="font-bold">Session Auth :</span>
                <span>{status.auth}</span>
            </div>
            <p className="text-xs text-slate-400 italic mt-6">
                API URL : {API_URL}
            </p>
        </div>
    );
};

export default Diagnostic;

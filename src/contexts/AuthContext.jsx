import React, { createContext, useContext, useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const AuthContext = createContext({});

export const ROLE_LABELS = {
  admin: 'Administrateur Système',
  bureau_ordre: "Bureau d'Ordre",
  sg: 'Secrétaire Général',
  gouverneur: 'Gouverneur',
  chef_division: 'Chef de Division',
  chef_service: 'Chef de Service',
  agent: 'Agent Administratif',
  chef: 'Chef de Division', // rétrocompat
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  async function fetchProfile(userId) {
    try {
      const res = await fetch(`${API_URL}/api/profiles/${userId}`);
      if (!res.ok) throw new Error('Profil introuvable');
      const data = await res.json();
      if (data.service_name) data.services = { name: data.service_name };
      setProfile(data);
    } catch (err) {
      console.error("Profile fetch error:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const initAuth = async () => {
      try {
        const saved = localStorage.getItem('diwan_session');
        if (saved) {
          const session = JSON.parse(saved);
          if (session?.user) {
            setUser(session.user);
            await fetchProfile(session.user.id);
            return;
          }
        }
      } catch (err) {
        console.error("Auth init error:", err);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const login = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) return { data: null, error: data };
      const session = { ...data.session, user: data.user };
      localStorage.setItem('diwan_session', JSON.stringify(session));
      setUser(data.user);
      await fetchProfile(data.user.id);
      return { data: { user: data.user, session }, error: null };
    } catch (err) {
      return { data: null, error: { message: err.message } };
    }
  };

  const logout = () => {
    localStorage.removeItem('diwan_session');
    setUser(null);
    setProfile(null);
    window.location.href = '/login';
  };

  const role = profile?.role;

  const value = {
    user,
    profile,
    loading,
    login,
    logout,
    // --- Rôles principaux (7 acteurs provinciaux) ---
    isAdmin:        role === 'admin',
    isBureauOrdre:  role === 'bureau_ordre',
    isSG:           role === 'sg',
    isGouverneur:   role === 'gouverneur',
    isChefDivision: role === 'chef_division' || role === 'chef',
    isChefService:  role === 'chef_service',
    isAgent:        role === 'agent',
    // --- Rétrocompat ancienne logique ---
    isChef: role === 'chef_division' || role === 'chef',
    // --- Helpers pratiques ---
    canSeeDivision:      ['chef_division', 'chef', 'chef_service', 'agent'].includes(role),
    canAdvanceWorkflow:  ['bureau_ordre','sg','gouverneur','chef_division','chef','chef_service','agent'].includes(role),
    isSupervisor:        ['admin','sg','gouverneur','bureau_ordre'].includes(role),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

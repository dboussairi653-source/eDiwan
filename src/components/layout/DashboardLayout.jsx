import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '../../contexts/AuthContext';

const DashboardLayout = () => {
  const { user, loading } = useAuth();

  // On n'affiche plus de chargement global pour éviter de rester bloqué
  if (loading) return null; // On rend "rien" pendant une fraction de seconde
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      <div className="print:hidden">
        <Sidebar />
      </div>
      <div className="flex-1 ml-64 print:ml-0 flex flex-col">
        <div className="print:hidden">
          <Navbar />
        </div>
        <main className="p-8 print:p-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

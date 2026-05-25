import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MailList from './pages/MailList';
import MailDetails from './pages/MailDetails';
import AdminPanel from './pages/AdminPanel';
import DivisionPortal from './pages/DivisionPortal';
import DivisionSpace from './pages/DivisionSpace';
import Diagnostic from './pages/Diagnostic';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="courriers-entrants" element={<MailList type="entrant" />} />
            <Route path="courriers-sortants" element={<MailList type="sortant" />} />
            <Route path="courriers-internes" element={<MailList type="interne" />} />
            <Route path="courrier/:id" element={<MailDetails />} />
            <Route path="admin" element={<AdminPanel />} />
            <Route path="divisions" element={<DivisionPortal />} />
            <Route path="division/:id" element={<DivisionSpace />} />
            <Route path="debug" element={<div className="p-10 bg-white rounded-3xl"><h2 className="text-2xl font-bold">Diagnostic</h2><Diagnostic /></div>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

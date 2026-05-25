-- ============================================================
-- eDiwan — Province d'El Jadida
-- Script de création COMPLET pour PostgreSQL local
-- VERSION 2.0 — Workflow Réel Province Marocaine
-- ============================================================

-- 0. NETTOYAGE COMPLET (dans l'ordre des dépendances)
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS courriers CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TABLE IF EXISTS services CASCADE;

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 2. TABLE DES DIVISIONS (services = divisions provinciales)
-- ============================================================
CREATE TABLE IF NOT EXISTS services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT UNIQUE NOT NULL,
    code TEXT UNIQUE,
    description TEXT,
    color TEXT DEFAULT '#10b981',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- 3. TABLE DES COURRIERS (Registre Central)
-- ============================================================
CREATE TABLE IF NOT EXISTS courriers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Identification
    num_ordre TEXT,
    reference TEXT,
    title TEXT NOT NULL,
    type TEXT CHECK (type IN ('entrant', 'sortant', 'interne')) NOT NULL DEFAULT 'entrant',
    
    -- Expéditeur / Destinataire
    expediteur TEXT,
    destinataire TEXT,
    
    -- Dates
    date_arrivee DATE DEFAULT CURRENT_DATE,
    date_echeance DATE,
    
    -- Classification
    priority TEXT CHECK (priority IN ('normal', 'urgent', 'tres_urgent', 'confidentiel')) DEFAULT 'normal',
    categorie TEXT DEFAULT 'general',
    
    -- Workflow — ÉTAPES RÉELLES DE CIRCULATION
    -- reçu → soumis_sg → en_division → en_service → en_traitement → validé_service → validé_division → traité → archivé
    status TEXT CHECK (status IN (
        'reçu',
        'soumis_sg',
        'en_division',
        'en_service',
        'en_traitement',
        'validé_service',
        'validé_division',
        'traité',
        'archivé',
        'rejeté'
    )) DEFAULT 'reçu',
    
    current_step TEXT DEFAULT 'bureau_ordre', -- acteur actuellement responsable
    
    -- Affectation
    service_id UUID REFERENCES services(id),       -- Division assignée
    agent_id UUID,                                  -- Agent traitant (FK ajoutée après création de profiles)
    
    -- Instructions hiérarchiques
    instruction_gouv TEXT,
    instruction_sg TEXT,
    instruction_division TEXT,
    
    -- Traitement
    actions_entreprises TEXT,
    observations TEXT,
    reponse_redaction TEXT,
    
    -- Données de circulation (fiche de route)
    routing_data JSONB DEFAULT '{
        "instructions": [],
        "destinations": [],
        "divisions": [],
        "actions": [],
        "observations": ""
    }'::jsonb,
    
    -- Scan / Pièces jointes
    scan_url TEXT,
    has_attachment BOOLEAN DEFAULT FALSE,
    
    -- Méta
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- 4. TABLE DES PROFILS UTILISATEURS (RBAC Complet)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    
    -- RBAC — 7 rôles selon hiérarchie provinciale réelle
    role TEXT CHECK (role IN (
        'admin',          -- Administrateur système
        'bureau_ordre',   -- Agent du Bureau d'Ordre
        'sg',             -- Secrétaire Général
        'gouverneur',     -- Gouverneur
        'chef_division',  -- Chef de Division
        'chef_service',   -- Chef de Service
        'agent'           -- Agent traitant
    )) DEFAULT 'agent',
    
    -- Affectation organisationnelle
    service_id UUID REFERENCES services(id),    -- Division d'appartenance
    poste TEXT,                                 -- Titre du poste
    
    -- État du compte
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP WITH TIME ZONE,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- FK différée pour agent_id sur courriers
ALTER TABLE courriers ADD CONSTRAINT fk_courrier_agent
    FOREIGN KEY (agent_id) REFERENCES profiles(id) ON DELETE SET NULL;

-- ============================================================
-- 5. TABLE DES LOGS D'ACTIVITÉ (Audit Trail Complet)
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    courrier_id UUID REFERENCES courriers(id) ON DELETE CASCADE,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    user_name TEXT NOT NULL,
    user_role TEXT,
    action_type TEXT NOT NULL,  -- 'creation', 'status_change', 'assignment', 'instruction', 'validation', 'rejection', 'archiving'
    old_status TEXT,
    new_status TEXT,
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- 6. TABLE DES NOTIFICATIONS (Par Utilisateur)
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    service_id UUID REFERENCES services(id) ON DELETE CASCADE,
    courrier_id UUID REFERENCES courriers(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info',   -- 'assignment', 'relance', 'validation', 'info'
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================================
-- 7. INDEX POUR PERFORMANCES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_courriers_status ON courriers(status);
CREATE INDEX IF NOT EXISTS idx_courriers_service_id ON courriers(service_id);
CREATE INDEX IF NOT EXISTS idx_courriers_type ON courriers(type);
CREATE INDEX IF NOT EXISTS idx_courriers_priority ON courriers(priority);
CREATE INDEX IF NOT EXISTS idx_courriers_current_step ON courriers(current_step);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_service_id ON profiles(service_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_courrier ON activity_logs(courrier_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_service ON notifications(service_id);

-- ============================================================
-- 8. INSERTION DES 18 DIVISIONS OFFICIELLES
-- ============================================================
INSERT INTO services (name, code, description, color) VALUES 
('DAI - Affaires Intérieures', 'DAI', 'Gestion des affaires intérieures et sécurité', '#6366f1'),
('DCT - Collectivités Territoriales', 'DCT', 'Tutelle des collectivités locales', '#8b5cf6'),
('DAA - Affaires Administratives', 'DAA', 'Administration générale et ressources', '#0ea5e9'),
('DAS - Action Sociale', 'DAS', 'Programmes sociaux et solidarité', '#f43f5e'),
('DUE - Urbanisme & Environnement', 'DUE', 'Permis, aménagement et environnement', '#10b981'),
('DBF - Budget & Finances', 'DBF', 'Finances, budget et comptabilité', '#f59e0b'),
('DRH - Ressources Humaines', 'DRH', 'Personnel, formation et paie', '#14b8a6'),
('DSI - Systèmes d''Information', 'DSI', 'Infrastructure IT et digital', '#3b82f6'),
('DEJ - Affaires Juridiques', 'DEJ', 'Contentieux, contrats et légalité', '#a855f7'),
('DEE - Équipement & Eau', 'DEE', 'Travaux publics, eau et infrastructure', '#06b6d4'),
('DAE - Affaires Économiques', 'DAE', 'Développement économique et investissement', '#84cc16'),
('DTC - Transport & Communications', 'DTC', 'Mobilité, routes et communications', '#f97316'),
('DSE - Santé & Éducation', 'DSE', 'Coordination santé-éducation', '#ec4899'),
('DAP - Approvisionnement', 'DAP', 'Marchés publics et logistique', '#64748b'),
('DCM - Communication', 'DCM', 'Relations publiques et médias', '#eab308'),
('DCU - Culture & Sport', 'DCU', 'Culture, sport et jeunesse', '#22c55e'),
('DCO - Coopération', 'DCO', 'Coopération nationale et internationale', '#0891b2'),
('DPT - Patrimoine', 'DPT', 'Gestion du patrimoine provincial', '#dc2626')
ON CONFLICT (code) DO NOTHING;

-- ============================================================
-- 9. COMPTES UTILISATEURS — UN PAR RÔLE (mot de passe: admin123)
-- Hash bcrypt de "admin123" (10 rounds)
-- ============================================================

-- ADMINISTRATEUR SYSTÈME
INSERT INTO profiles (full_name, email, role, poste)
VALUES ('Admin Système', 'admin@diwan.ma', 'admin', 'Administrateur Système')
ON CONFLICT (email) DO NOTHING;

-- BUREAU D'ORDRE
INSERT INTO profiles (full_name, email, role, service_id, poste)
SELECT 'Bureau d''Ordre Central', 'bo@diwan.ma', 'bureau_ordre', id, 'Chef Bureau d''Ordre'
FROM services WHERE code = 'DAA' LIMIT 1
ON CONFLICT (email) DO NOTHING;

-- SECRÉTAIRE GÉNÉRAL
INSERT INTO profiles (full_name, email, role, poste)
VALUES ('M. Secrétaire Général', 'sg@diwan.ma', 'sg', 'Secrétaire Général de la Province')
ON CONFLICT (email) DO NOTHING;

-- GOUVERNEUR
INSERT INTO profiles (full_name, email, role, poste)
VALUES ('M. le Gouverneur', 'gouverneur@diwan.ma', 'gouverneur', 'Gouverneur de la Province d''El Jadida')
ON CONFLICT (email) DO NOTHING;

-- CHEFS DE DIVISION (18 divisions)
INSERT INTO profiles (full_name, email, role, service_id, poste)
SELECT 'Chef ' || code, 'chef.' || lower(code) || '@diwan.ma', 'chef_division', id, 'Chef de Division'
FROM services
ON CONFLICT (email) DO NOTHING;

-- AGENTS (un par division principale)
INSERT INTO profiles (full_name, email, role, service_id, poste)
SELECT 'Agent ' || code, 'agent.' || lower(code) || '@diwan.ma', 'agent', id, 'Agent Administratif'
FROM services
ON CONFLICT (email) DO NOTHING;

# Cahier des Charges - Projet eWatiqa

## 1. Présentation du Projet
### 1.1 Contexte
Le projet **eWatiqa** s'inscrit dans le cadre de la digitalisation de l'administration provinciale. La gestion des courriers (entrants, sortants, et internes) constitue une tâche chronophage et complexe. L'objectif est de remplacer le traitement manuel (registres papier, transfert physique) par une plateforme numérique centralisée et sécurisée.

### 1.2 Objectifs
- **Digitaliser et centraliser** l'ensemble des flux de courriers.
- **Accélérer le traitement** et faciliter le suivi des courriers avec des statuts en temps réel.
- **Sécuriser les données** et garantir l'accès basé sur les rôles (RBAC).
- **Tracer les actions** (historique des modifications, transferts).
- **Fournir des statistiques** et des indicateurs de performance aux décideurs.

### 1.3 Cible
Les utilisateurs de cette plateforme sont :
- Les agents du bureau d'ordre (enregistrement des courriers).
- Les chefs de divisions et de services (réception, traitement et transfert).
- Les administrateurs (gestion des utilisateurs et de l'application).

---

## 2. Spécifications Fonctionnelles

### 2.1 Rôles Utilisateurs
1. **Administrateur** : Accès total, gestion des utilisateurs, des services et paramétrage de l'application.
2. **Division/Service** : Consultation des courriers assignés, modification du statut (traité, en cours), transfert en interne.
3. **Agent (Bureau d'Ordre)** : Saisie des courriers, upload des pièces jointes, numérisation, assignation aux services.

### 2.2 Cas d'Utilisation Principaux (Use Cases)

```mermaid
flowchart LR
    Admin([Administrateur])
    Agent([Agent / Bureau d'Ordre])
    Division([Chef de Division])

    subgraph eWatiqa
        UC1(Gérer les utilisateurs et rôles)
        UC2(Gérer les divisions/services)
        UC3(Enregistrer un courrier entrant/sortant)
        UC4(Consulter le tableau de bord)
        UC5(Transférer / Copier un courrier)
        UC6(Traiter un courrier et changer le statut)
    end

    Admin --> UC1
    Admin --> UC2
    Admin --> UC4
    
    Agent --> UC3
    Agent --> UC4
    Agent --> UC5
    
    Division --> UC4
    Division --> UC6
```

---

## 3. Modélisation UML

### 3.1 Diagramme de Classes
Ce diagramme représente la structure de la base de données et les relations entre les différentes entités métier de l'application.

```mermaid
classDiagram
    class UserProfile {
        +UUID id
        +String email
        +String full_name
        +String role
        +Date updated_at
    }
    
    class Service {
        +UUID id
        +String name
        +String code
        +String description
        +Date created_at
    }
    
    class Courrier {
        +UUID id
        +String num_ordre
        +String reference
        +String title
        +String type
        +Date date_arrivee
        +String priority
        +String status
        +String file_url
        +Date created_at
    }
    
    class CourrierCopy {
        +UUID id
        +Date created_at
    }
    
    class HistoryLog {
        +UUID id
        +String action
        +JSONB details
        +Date created_at
    }

    UserProfile "N" --> "1" Service : appartient à
    Courrier "N" --> "1" UserProfile : créé par
    Courrier "1" --> "N" CourrierCopy : est copié pour
    CourrierCopy "N" --> "1" Service : envoyé au service
    Courrier "1" --> "N" HistoryLog : possède
    HistoryLog "N" --> "1" UserProfile : effectué par
```

### 3.2 Diagramme d'États (Cycle de vie d'un Courrier)
Ce diagramme illustre les différents statuts par lesquels passe un courrier, depuis sa réception jusqu'à son traitement final.

```mermaid
stateDiagram-v2
    [*] --> Reçu : Enregistrement BO
    Reçu --> En_cours : Prise en charge initiale
    En_cours --> Transféré : Assignation à une division
    Transféré --> En_cours : Reprise d'étude
    En_cours --> Traité : Action achevée / Clôturé
    Transféré --> Traité : Action achevée / Clôturé
    Traité --> [*]
```

### 3.3 Diagramme de Séquence (Enregistrement d'un Courrier)
Ce diagramme montre l'interaction chronologique entre l'utilisateur, l'interface et la base de données lors de l'ajout d'un courrier.

```mermaid
sequenceDiagram
    actor Agent
    participant Frontend as eWatiqa (React)
    participant Auth as Supabase Auth
    participant DB as Supabase PostgreSQL
    participant Storage as Supabase Storage
    
    Agent->>Frontend: Se connecte à la plateforme
    Frontend->>Auth: Valide les identifiants
    Auth-->>Frontend: JWT Token
    Agent->>Frontend: Remplit le formulaire du nouveau courrier
    Agent->>Frontend: Charge une pièce jointe (PDF/Image)
    Frontend->>Storage: Upload du fichier
    Storage-->>Frontend: Retourne l'URL sécurisée
    Frontend->>DB: INSERT INTO courriers (titre, type, url, etc.)
    DB-->>Frontend: 201 Created (ID du Courrier)
    Frontend->>DB: INSERT INTO history_logs (Action: Création)
    DB-->>Frontend: 201 Created
    Frontend-->>Agent: Affiche "Courrier enregistré avec succès"
```

---

## 4. Spécifications Techniques

### 4.1 Architecture et Stack Technologique
L'application adopte une architecture moderne de type **Jamstack / SPA (Single Page Application)** :
- **Frontend** : 
  - Framework : **React.js** (avec Vite pour le build).
  - Routage : **React Router DOM**.
  - Styling : **Tailwind CSS** (design premium, animations, responsive design).
  - Icônes : **Lucide React**.
- **Backend as a Service (BaaS)** : 
  - Fournisseur : **Supabase**.
  - Base de données : **PostgreSQL** (relationnelle robuste).
  - Authentification : **Supabase Auth** (Row Level Security - RLS).
  - Fichiers : **Supabase Storage** (Buckets pour les PDFs et images).

### 4.2 Sécurité et Accès
- **Authentification** : Gestion des sessions via des tokens JWT sécurisés.
- **Autorisation (RLS)** : 
  - Les agents ne peuvent consulter que les courriers pertinents ou ceux non confidentiels.
  - Seul un administrateur peut gérer la table `profiles` ou `services`.
- **Intégrité** : Maintien de l'intégrité référentielle via les clés étrangères (`ON DELETE CASCADE` ou `SET NULL`).

---

## 5. Exigences Non Fonctionnelles
1. **Interface Utilisateur (UI/UX)** : Le design doit être intuitif, premium, et accessible, minimisant le nombre de clics pour les actions courantes.
2. **Performances** : Chargement initial rapide (< 2 secondes) grâce au build optimisé de Vite et au chargement paresseux (Lazy Loading).
3. **Responsive Design** : L'interface doit être consultable sur ordinateur de bureau (format de travail principal) ainsi que sur tablettes.
4. **Fiabilité** : Tolérance aux erreurs réseau avec affichage de messages d'erreurs clairs pour l'utilisateur.

---

## 6. Livrables du Projet
1. Code source Frontend (React).
2. Scripts de configuration et schémas SQL pour Supabase.
3. La présente documentation (Cahier des charges & Architecture).
4. Déploiement de la version de production (ex: sur Vercel ou Netlify).

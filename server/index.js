const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

// Configuration de la base de données
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

app.use(cors());
app.use(express.json());

// Logger pour débugger les requêtes
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// --- ROUTES COURRIERS ---

// Recherche globale dans les courriers
app.get('/api/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    
    const query = `
      SELECT id, title, reference, expediteur, num_ordre 
      FROM courriers 
      WHERE title ILIKE $1 
         OR reference ILIKE $1 
         OR expediteur ILIKE $1 
         OR num_ordre ILIKE $1
      LIMIT 8
    `;
    const result = await pool.query(query, [`%${q}%`]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur recherche' });
  }
});

// Récupérer tous les courriers (avec filtres optionnels)
app.get('/api/courriers', async (req, res) => {
  try {
    const { type, limit, service_id } = req.query;
    let query = 'SELECT * FROM courriers WHERE 1=1';
    let params = [];
    
    if (type && type !== 'all') {
      params.push(type);
      query += ` AND type = $${params.length}`;
    }

    if (service_id) {
      params.push(service_id);
      query += ` AND service_id = $${params.length}`;
    }
    
    query += ' ORDER BY created_at DESC';
    
    if (limit) {
      params.push(parseInt(limit));
      query += ` LIMIT $${params.length}`;
    }

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============================================================
// DASHBOARD ADAPTATIF PAR RÔLE
// ============================================================
app.get('/api/dashboard', async (req, res) => {
  try {
    const { role, service_id, user_id } = req.query;

    // Stats communes
    const totalQ = await pool.query(`SELECT count(*) FROM courriers WHERE 1=1 ${service_id ? 'AND service_id = $1' : ''}`, service_id ? [service_id] : []);
    const urgentsQ = await pool.query(`SELECT count(*) FROM courriers WHERE priority IN ('urgent','tres_urgent') AND status != 'archivé' ${service_id ? 'AND service_id = $1' : ''}`, service_id ? [service_id] : []);
    const traitesQ = await pool.query(`SELECT count(*) FROM courriers WHERE status IN ('traité','archivé') ${service_id ? 'AND service_id = $1' : ''}`, service_id ? [service_id] : []);
    const enCoursQ = await pool.query(`SELECT count(*) FROM courriers WHERE status NOT IN ('traité','archivé','rejeté') ${service_id ? 'AND service_id = $1' : ''}`, service_id ? [service_id] : []);

    let extra = {};

    if (role === 'bureau_ordre') {
      const nonAffectesQ = await pool.query(`SELECT count(*) FROM courriers WHERE service_id IS NULL AND status = 'reçu'`);
      const recentQ = await pool.query(`SELECT c.*, s.name as service_name FROM courriers c LEFT JOIN services s ON c.service_id = s.id ORDER BY c.created_at DESC LIMIT 8`);
      extra = { nonAffectes: parseInt(nonAffectesQ.rows[0].count), recents: recentQ.rows };
    } else if (role === 'sg') {
      const enAttenteSGQ = await pool.query(`SELECT count(*) FROM courriers WHERE current_step = 'sg' OR status = 'soumis_sg'`);
      const retardsQ = await pool.query(`SELECT count(*) FROM courriers WHERE status NOT IN ('traité','archivé','rejeté') AND created_at < NOW() - INTERVAL '48 hours'`);
      const recentQ = await pool.query(`SELECT c.*, s.name as service_name FROM courriers c LEFT JOIN services s ON c.service_id = s.id WHERE c.status NOT IN ('archivé','rejeté') ORDER BY c.priority DESC, c.created_at DESC LIMIT 8`);
      extra = { enAttenteSG: parseInt(enAttenteSGQ.rows[0].count), retards: parseInt(retardsQ.rows[0].count), recents: recentQ.rows };
    } else if (role === 'gouverneur') {
      const critiquesQ = await pool.query(`SELECT c.*, s.name as service_name FROM courriers c LEFT JOIN services s ON c.service_id = s.id WHERE c.priority = 'tres_urgent' AND c.status != 'archivé' ORDER BY c.created_at DESC LIMIT 10`);
      extra = { critiques: critiquesQ.rows };
    } else if (role === 'chef_division') {
      const divQ = await pool.query(`SELECT c.*, s.name as service_name FROM courriers c LEFT JOIN services s ON c.service_id = s.id WHERE c.service_id = $1 AND c.status NOT IN ('archivé','rejeté') ORDER BY c.priority DESC, c.created_at DESC LIMIT 8`, [service_id]);
      const aTransfererQ = await pool.query(`SELECT count(*) FROM courriers WHERE service_id = $1 AND current_step = 'chef_division'`, [service_id]);
      extra = { recents: divQ.rows, aTransferer: parseInt(aTransfererQ.rows[0].count) };
    } else if (role === 'chef_service') {
      const mesQ = await pool.query(`SELECT c.*, s.name as service_name FROM courriers c LEFT JOIN services s ON c.service_id = s.id WHERE c.service_id = $1 AND c.status NOT IN ('archivé','rejeté') ORDER BY c.created_at DESC LIMIT 8`, [service_id]);
      extra = { recents: mesQ.rows };
    } else if (role === 'agent') {
      const mesQ = await pool.query(`SELECT c.*, s.name as service_name FROM courriers c LEFT JOIN services s ON c.service_id = s.id WHERE c.agent_id = $1 AND c.status NOT IN ('archivé','rejeté') ORDER BY c.priority DESC, c.created_at DESC LIMIT 10`, [user_id]);
      extra = { mesTaches: mesQ.rows };
    } else {
      // admin — vue globale
      const recentQ = await pool.query(`SELECT c.*, s.name as service_name FROM courriers c LEFT JOIN services s ON c.service_id = s.id ORDER BY c.created_at DESC LIMIT 8`);
      const histQ = await pool.query(`SELECT DATE(created_at) as date, COUNT(*) as count FROM courriers WHERE created_at >= CURRENT_DATE - INTERVAL '7 days' GROUP BY DATE(created_at) ORDER BY DATE(created_at) ASC`);
      extra = { recents: recentQ.rows, history: histQ.rows };
    }

    res.json({
      total: parseInt(totalQ.rows[0].count),
      urgents: parseInt(urgentsQ.rows[0].count),
      traites: parseInt(traitesQ.rows[0].count),
      enCours: parseInt(enCoursQ.rows[0].count),
      ...extra
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur dashboard' });
  }
});

// Récupérer les statistiques pour le dashboard
app.get('/api/stats', async (req, res) => {
  try {
    const { service_id } = req.query;
    let whereClause = '';
    let params = [];

    if (service_id) {
      whereClause = ' WHERE service_id = $1';
      params = [service_id];
    }

    const total = await pool.query(`SELECT count(*) FROM courriers${whereClause}`, params);
    
    const traiteWhere = service_id ? ' WHERE status = \'traité\' AND service_id = $1' : ' WHERE status = \'traité\'';
    const traite = await pool.query(`SELECT count(*) FROM courriers${traiteWhere}`, params);
    
    const enCoursWhere = service_id ? ' WHERE status NOT IN (\'traité\',\'archivé\',\'rejeté\') AND service_id = $1' : ' WHERE status NOT IN (\'traité\',\'archivé\',\'rejeté\')';
    const enCours = await pool.query(`SELECT count(*) FROM courriers${enCoursWhere}`, params);
    
    const recentsWhere = service_id ? ' WHERE service_id = $1' : '';
    const recents = await pool.query(`SELECT * FROM courriers${recentsWhere} ORDER BY created_at DESC LIMIT 5`, params);

    // Statistiques par jour pour les 7 derniers jours
    const historyQuery = `
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM courriers
      WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
      ${service_id ? 'AND service_id = $1' : ''}
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at) ASC
    `;
    const history = await pool.query(historyQuery, params);

    res.json({
      total: parseInt(total.rows[0].count),
      traite: parseInt(traite.rows[0].count),
      enCours: parseInt(enCours.rows[0].count),
      recents: recents.rows,
      history: history.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ============================================================
// AVANCEMENT DU WORKFLOW (avant la route :id générique)
// ============================================================
app.post('/api/courriers/:id/advance', async (req, res) => {
  try {
    const { id } = req.params;
    const { action, user_name, user_role, next_step, new_status, comment, agent_id, service_id } = req.body;

    const oldRes = await pool.query('SELECT status, current_step, title, priority FROM courriers WHERE id = $1', [id]);
    if (oldRes.rows.length === 0) return res.status(404).json({ error: 'Courrier non trouvé' });
    const old = oldRes.rows[0];

    // Construire la mise à jour
    const updates = { status: new_status, current_step: next_step, updated_at: new Date() };
    if (agent_id) updates.agent_id = agent_id;
    if (service_id) updates.service_id = service_id;

    const keys = Object.keys(updates);
    const vals = Object.values(updates);
    vals.push(id);
    const setClause = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
    const result = await pool.query(`UPDATE courriers SET ${setClause} WHERE id = $${vals.length} RETURNING *`, vals);

    // Log d'audit
    await pool.query(
      `INSERT INTO activity_logs (courrier_id, user_name, user_role, action_type, old_status, new_status, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, user_name, user_role, action, old.status, new_status, comment || `Statut: ${old.status} → ${new_status}`]
    );

    // Notification si service change
    if (service_id && service_id !== old.service_id) {
      await pool.query(
        `INSERT INTO notifications (service_id, courrier_id, title, message, type)
         VALUES ($1, $2, $3, $4, 'assignment')`,
        [service_id, id, `Nouveau courrier: ${old.title}`, `Priorité ${old.priority} — Action requise.`]
      );
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Advance workflow error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Ajouter un courrier
app.post('/api/courriers', async (req, res) => {
  const { title, reference, num_ordre, type, expediteur, destinataire, priority, service_id,
          instruction_gouv, instruction_sg, date_arrivee, date_echeance, categorie,
          user_name, user_role } = req.body;
  try {
    const query = `
      INSERT INTO courriers 
        (title, reference, num_ordre, type, expediteur, destinataire, priority, service_id,
         instruction_gouv, instruction_sg, date_arrivee, date_echeance, categorie,
         status, current_step)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'reçu','bureau_ordre')
      RETURNING *
    `;
    const values = [title, reference, num_ordre, type, expediteur, destinataire || null, priority,
                    service_id || null, instruction_gouv, instruction_sg, date_arrivee,
                    date_echeance || null, categorie || 'general'];
    const result = await pool.query(query, values);
    const inserted = result.rows[0];

    await pool.query(
      `INSERT INTO activity_logs (courrier_id, user_name, user_role, action_type, old_status, new_status, description)
       VALUES ($1,$2,$3,'creation',null,'reçu',$4)`,
      [inserted.id, user_name || 'Bureau d\'Ordre', user_role || 'bureau_ordre', 'Courrier enregistré au Bureau d\'Ordre.']
    );

    if (inserted.service_id) {
      await pool.query(
        `INSERT INTO notifications (service_id, courrier_id, title, message, type)
         VALUES ($1,$2,$3,$4,'assignment')`,
        [inserted.service_id, inserted.id, `Nouveau courrier: ${inserted.title}`,
         `Priorité ${inserted.priority} — Veuillez traiter ce dossier.`]
      );
    }

    res.status(201).json(inserted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Mettre à jour n'importe quel champ d'un courrier
app.put('/api/courriers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    // Récupérer l'ancien état pour journalisation
    const oldRes = await pool.query('SELECT status, service_id, observations, title, priority FROM courriers WHERE id = $1', [id]);
    const old = oldRes.rows[0];
    
    // Construction dynamique de la requête SQL
    const keys = Object.keys(updates);
    if (keys.length === 0) return res.json({ message: 'Aucune donnée' });
    
    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');
    const values = Object.values(updates);
    values.push(id);
    
    const query = `UPDATE courriers SET ${setClause} WHERE id = $${values.length} RETURNING *`;
    const result = await pool.query(query, values);
    const updated = result.rows[0];
    
    if (old && updated) {
      // 1. Si changement de statut
      if (updates.status && updates.status !== old.status) {
        await pool.query(`
          INSERT INTO activity_logs (courrier_id, user_name, action_type, description)
          VALUES ($1, 'Administrateur', 'status_change', $2)
        `, [id, `Statut modifié de '${old.status}' à '${updates.status}'`]);
      }
      
      // 2. Si ré-assignation de division/service
      if (updates.service_id && updates.service_id !== old.service_id) {
        const svcRes = await pool.query('SELECT name FROM services WHERE id = $1', [updates.service_id]);
        const svcName = svcRes.rows[0]?.name || 'Nouvelle Division';
        await pool.query(`
          INSERT INTO activity_logs (courrier_id, user_name, action_type, description)
          VALUES ($1, 'Administrateur', 'routing_update', $2)
        `, [id, `Ré-assignation à la division '${svcName}'`]);

        // Alerter la nouvelle division
        await pool.query(`
          INSERT INTO notifications (service_id, title, message)
          VALUES ($1, $2, $3)
        `, [
          updates.service_id, 
          `Courrier ré-assigné : ${old.title}`, 
          `Un courrier ré-assigné de priorité ${old.priority} vous a été affecté.`
        ]);
      }
      
      // 3. Si modification des observations ou de la fiche de suivi
      if (updates.observations && updates.observations !== old.observations) {
        await pool.query(`
          INSERT INTO activity_logs (courrier_id, user_name, action_type, description)
          VALUES ($1, 'Administrateur', 'observation_add', 'Observations et fiche de suivi mises à jour')
        `, [id]);
      }
    }
    
    res.json(updated);
  } catch (err) {
    console.error("Erreur Update:", err);
    res.status(500).json({ error: err.message });
  }
});

// --- ROUTES JOURNAL D'ACTIVITÉ & AUDIT LOG ---
app.get('/api/courriers/:id/logs', async (req, res) => {
  try {
    const { id } = req.params;
    const logs = await pool.query('SELECT * FROM activity_logs WHERE courrier_id = $1 ORDER BY created_at DESC', [id]);
    res.json(logs.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur récupération historique' });
  }
});

// Récupérer un courrier spécifique par son ID
app.get('/api/courriers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT c.*, s.name as service_name, s.code as service_code 
      FROM courriers c 
      LEFT JOIN services s ON c.service_id = s.id 
      WHERE c.id = $1
    `;
    const result = await pool.query(query, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Courrier non trouvé' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// --- ROUTES NOTIFICATIONS ---
app.get('/api/notifications', async (req, res) => {
  try {
    const { service_id } = req.query;
    let query = 'SELECT * FROM notifications';
    let params = [];
    if (service_id && service_id !== 'undefined' && service_id !== 'null') {
      query += ' WHERE service_id = $1';
      params.push(service_id);
    }
    query += ' ORDER BY created_at DESC LIMIT 50';
    const notifications = await pool.query(query, params);
    res.json(notifications.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur notifications' });
  }
});

app.put('/api/notifications/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur marquage notification' });
  }
});

app.post('/api/notifications/clear', async (req, res) => {
  try {
    const { service_id } = req.body;
    let query = 'UPDATE notifications SET is_read = TRUE';
    let params = [];
    if (service_id) {
      query += ' WHERE service_id = $1';
      params.push(service_id);
    }
    await pool.query(query, params);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur effacement notifications' });
  }
});

// --- ROUTES SERVICES ---
app.get('/api/services', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM services ORDER BY name ASC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// --- ROUTES PROFILES (ADMINISTRATION) ---
app.get('/api/profiles', async (req, res) => {
  try {
    const query = `
      SELECT p.*, s.name as service_name 
      FROM profiles p
      LEFT JOIN services s ON p.service_id = s.id
      ORDER BY p.full_name ASC
    `;
    const result = await pool.query(query);
    
    // Transformer pour correspondre au format Supabase attendu par le frontend (u.services.name)
    const profiles = result.rows.map(row => ({
      ...row,
      services: row.service_name ? { name: row.service_name } : null
    }));
    
    res.json(profiles);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Créer un profil
app.post('/api/profiles', async (req, res) => {
  try {
    const { full_name, email, role, service_id, poste } = req.body;
    const finalServiceId = service_id === '' ? null : service_id;
    
    const result = await pool.query(
      'INSERT INTO profiles (full_name, email, role, service_id, poste) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [full_name, email, role, finalServiceId, poste || null]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Récupérer un profil spécifique par ID
app.get('/api/profiles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT p.*, s.name as service_name 
      FROM profiles p
      LEFT JOIN services s ON p.service_id = s.id
      WHERE p.id = $1
    `;
    const result = await pool.query(query, [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Profil non trouvé' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Supprimer un profil
app.delete('/api/profiles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM profiles WHERE id = $1', [id]);
    res.json({ message: 'Profil supprimé avec succès' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Mettre à jour un profil
app.put('/api/profiles/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, email, role, service_id, poste } = req.body;
    const finalServiceId = service_id === '' ? null : service_id;
    
    await pool.query(
      'UPDATE profiles SET full_name = $1, email = $2, role = $3, service_id = $4, poste = $5 WHERE id = $6',
      [full_name, email, role, finalServiceId, poste || null, id]
    );
    res.json({ message: 'Profil mis à jour' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// --- AUTHENTIFICATION (BOUCLÉE SUR LA DB) ---
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    // Dans ce prototype, on vérifie si l'utilisateur existe dans profiles
    // Pour le password, on garde admin123 ou on pourrait vérifier bcrypt
    const result = await pool.query('SELECT * FROM profiles WHERE email = $1', [email]);
    
    if (result.rows.length > 0 && password === 'admin123') {
      const user = result.rows[0];
      const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET);
      res.json({ user, session: { access_token: token } });
    } else {
      res.status(401).json({ error: 'Identifiants incorrects' });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// --- ROUTES REGISTRES METIERS ---

// Récupérer les registres pour un outil et un service donnés
app.get('/api/registres', async (req, res) => {
  try {
    const { service_id, tool_id } = req.query;
    if (!service_id || !tool_id) {
      return res.status(400).json({ error: 'service_id et tool_id sont requis' });
    }
    const query = 'SELECT * FROM registres_metiers WHERE service_id = $1 AND tool_id = $2 ORDER BY created_at DESC';
    const result = await pool.query(query, [service_id, tool_id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Ajouter une entrée au registre
app.post('/api/registres', async (req, res) => {
  try {
    const { service_id, tool_id, data } = req.body;
    const query = 'INSERT INTO registres_metiers (service_id, tool_id, data) VALUES ($1, $2, $3) RETURNING *';
    const result = await pool.query(query, [service_id, tool_id, data]);
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Modifier une entrée
app.put('/api/registres/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data } = req.body;
    const query = 'UPDATE registres_metiers SET data = $1 WHERE id = $2 RETURNING *';
    const result = await pool.query(query, [data, id]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Supprimer une entrée
app.delete('/api/registres/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM registres_metiers WHERE id = $1', [id]);
    res.json({ message: 'Entrée supprimée' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`Serveur eDiwan démarré sur http://localhost:${port}`);
});

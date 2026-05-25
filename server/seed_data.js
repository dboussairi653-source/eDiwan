const { Pool } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function seed() {
  try {
    console.log("Nettoyage des anciens courriers...");
    await pool.query('DELETE FROM courriers');

    console.log("Récupération des 18 divisions...");
    const servicesRes = await pool.query('SELECT id, code, name FROM services');
    const services = servicesRes.rows;

    if (services.length === 0) {
      console.log("❌ Aucun service trouvé. Lancez d'abord init.sql");
      return;
    }

    console.log(`Génération de courriers pour ${services.length} divisions...`);

    const types = ['entrant', 'sortant', 'interne'];
    const priorities = ['normal', 'urgent', 'tres_urgent'];

    for (const svc of services) {
      // Générer 4 courriers par division pour une simulation riche
      for (let i = 1; i <= 4; i++) {
        const type = types[Math.floor(Math.random() * types.length)];
        const priority = priorities[Math.floor(Math.random() * priorities.length)];
        const date = new Date(2024, 4, 10 + Math.floor(Math.random() * 20)).toISOString().split('T')[0];
        const title = i === 1 ? `Dossier Prioritaire - ${svc.code}` : 
                     i === 2 ? `Note de service interne - ${svc.name}` :
                     i === 3 ? `Demande d'intervention technique ${svc.code}` : `Rapport d'activité mensuel ${svc.code}`;

        // Répartir les courriers sur différentes étapes du workflow
        let status, currentStep;
        if (i === 1) { status = 'traité'; currentStep = 'bureau_ordre'; }
        else if (i === 2) { status = 'reçu'; currentStep = 'bureau_ordre'; }
        else if (i === 3) { status = 'soumis_sg'; currentStep = 'sg'; }
        else { status = 'en_division'; currentStep = 'chef_division'; }

        // Répartir la date de création sur les 7 derniers jours pour avoir un graphique réaliste
        const daysAgo = Math.floor(Math.random() * 7);
        const createdAtDate = new Date();
        createdAtDate.setDate(createdAtDate.getDate() - daysAgo);
        const createdAt = createdAtDate.toISOString();

        const query = `
          INSERT INTO courriers (title, reference, num_ordre, type, expediteur, priority, service_id, date_arrivee, status, current_step, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          RETURNING id
        `;
        
        const values = [
          title,
          `REF-${svc.code}-2024-${i}`,
          `${100 + i}/${svc.code}/24`,
          type,
          i % 2 === 0 ? "Secrétariat Général" : `Partenaire Externe ${svc.code}`,
          priority,
          svc.id,
          date,
          status,
          currentStep,
          createdAt
        ];

        const res = await pool.query(query, values);
        const courrierId = res.rows[0].id;

        // 1. Ajouter le log de création
        await pool.query(`
          INSERT INTO activity_logs (courrier_id, user_name, action_type, description, created_at)
          VALUES ($1, 'Bureau d''Ordre', 'creation', 'Courrier enregistré et attribué à la division ' || $2, $3)
        `, [courrierId, svc.code, createdAt]);

        // 2. Ajouter un log de traitement/statut
        if (i === 1) {
          await pool.query(`
            INSERT INTO activity_logs (courrier_id, user_name, action_type, description, created_at)
            VALUES ($1, 'Chef de Division', 'status_change', 'Courrier traité avec succès - Observations finalisées', $2)
          `, [courrierId, createdAt]);
        } else {
          await pool.query(`
            INSERT INTO activity_logs (courrier_id, user_name, action_type, description, created_at)
            VALUES ($1, 'Chef de Division', 'status_change', 'Courrier pris en charge et mis en cours d''instruction', $2)
          `, [courrierId, createdAt]);
        }

        // 3. Créer une notification
        await pool.query(`
          INSERT INTO notifications (service_id, title, message, is_read, created_at)
          VALUES ($1, $2, $3, $4, $5)
        `, [svc.id, `Nouveau courrier : ${title}`, `Un nouveau courrier de priorité ${priority} vous a été assigné.`, i === 1, createdAt]);
      }
      console.log(`- ${svc.code} : 4 courriers (avec historique & notifications) ajoutés.`);
    }
    
    console.log("✅ Simulation terminée : 72 courriers répartis sur 18 divisions !");
  } catch (err) {
    console.error("❌ Erreur lors de la simulation :", err.message);
  } finally {
    await pool.end();
  }
}

seed();

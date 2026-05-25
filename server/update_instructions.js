const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const instructions = [
    { gouv: "À traiter en urgence extrême. Rappel des délais légaux.", sg: "Vérifier la faisabilité budgétaire avec la DB." },
    { gouv: "Pour information et classement.", sg: "Archiver une copie au Secrétariat." },
    { gouv: "Convoquer les parties concernées pour une réunion de médiation.", sg: "Préparer l'ordre du jour et la salle de réunion." },
    { gouv: "Avis favorable sous réserve de validation technique.", sg: "Transmettre à la Division Technique pour expertise." },
    { gouv: "Rejet de la demande. Motiver la réponse par écrit.", sg: "Rédiger le projet de lettre de refus." },
    { gouv: "Transmettre à la DAS pour accompagnement social.", sg: "Prendre contact avec l'association concernée." },
    { gouv: "Suivi rigoureux du dossier. Point hebdomadaire requis.", sg: "Mettre en place un tableau de bord de suivi." },
    { gouv: "Vérifier les antécédents juridiques de ce dossier.", sg: "Consulter le conseiller juridique de la Province." },
    { gouv: "Diffuser à toutes les divisions concernées.", sg: "Préparer une note de service circulaire." },
    { gouv: "À examiner lors de la prochaine commission provinciale.", sg: "Inscrire à l'ordre du jour de la commission du jeudi." }
];

async function randomizeInstructions() {
  try {
    console.log("Diversification des instructions...");
    const courriers = await pool.query('SELECT id FROM courriers');
    
    for (const row of courriers.rows) {
      const randomInst = instructions[Math.floor(Math.random() * instructions.length)];
      await pool.query(
        'UPDATE courriers SET instruction_gouv = $1, instruction_sg = $2 WHERE id = $3',
        [randomInst.gouv, randomInst.sg, row.id]
      );
    }
    
    console.log("✅ Instructions diversifiées avec succès !");
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

randomizeInstructions();

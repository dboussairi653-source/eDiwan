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

async function migrate() {
  try {
    console.log("Migration de la base de données en cours...");
    
    // Ajout de la colonne routing_data si elle n'existe pas
    await pool.query(`
      ALTER TABLE courriers ADD COLUMN IF NOT EXISTS routing_data JSONB DEFAULT '{}';
    `);
    
    console.log("Table 'registres_metiers' créée et colonne 'routing_data' ajoutée.");
    process.exit(0);
  } catch (err) {
    console.error("Erreur lors de la migration:", err);
    process.exit(1);
  }
}

migrate();

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function setup() {
  try {
    console.log("Connexion à la base de données '" + process.env.DB_NAME + "'...");
    const sql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
    
    console.log("Création des tables et insertion des services...");
    await pool.query(sql);
    
    console.log("✅ Base de données initialisée avec succès !");
  } catch (err) {
    console.error("❌ Erreur lors de l'initialisation :", err.message);
    console.log("\nAssurez-vous que la base de données '" + process.env.DB_NAME + "' existe bien dans pgAdmin.");
  } finally {
    await pool.end();
  }
}

setup();

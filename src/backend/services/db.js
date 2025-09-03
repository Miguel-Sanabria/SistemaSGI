// src/backend/services/db.js
import mysql from 'mysql2';
import dotenv from 'dotenv';

// =================================================================
//                      CONEXIÓN A BASE DE DATOS
// =================================================================

dotenv.config(); // Carga las variables de .env

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error('!!! ERROR al conectar a la base de datos:', err);
        throw err;
    }
    console.log('>>> Conexión a MySQL establecida exitosamente.');
});

// Exportamos la conexión para que otros archivos puedan usarla
export default db;
// server.js

import app from './src/backend/app.js'; // Importa la aplicación configurada
import dotenv from 'dotenv';

dotenv.config();

// =================================================================
//                          INICIO DEL SERVIDOR
// =================================================================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`>>> Servidor corriendo en el puerto ${PORT}`);
});
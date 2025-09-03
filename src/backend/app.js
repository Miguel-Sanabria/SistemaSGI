// src/backend/app.js

import express from 'express';
import cors from 'cors';

// Importadores de rutas
import authRoutes from './api/auth.routes.js';
import userRoutes from './api/users.routes.js';
import securityRoutes from './api/security.routes.js';

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Conexión de las rutas a la aplicación
app.use('/api/auth', authRoutes); // Todas las rutas de auth empezarán con /api/auth
app.use('/api/users', userRoutes); // Todas las de usuarios con /api/users
app.use('/api/security', securityRoutes); // Todas las de seguridad con /api/security

export default app;
// src/backend/api/auth.routes.js
import { Router } from 'express';
import { login, updatePassword } from '../controllers/auth.controller.js'; // Importa la lógica
import { verifyToken } from '../middlewares/auth.middleware.js'; // Solo necesitamos verifyToken

const router = Router();

router.post('/login', login);
router.put('/update-password', verifyToken, updatePassword); // Para cambiarla, debes estar logueado

export default router;

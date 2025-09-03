// src/backend/api/users.routes.js
import { Router } from 'express';
import {
    getAllUsers,
    createUser,
    updateUser,
    checkLegajo,
    updateUserStatus,
    updateUserRole
} from '../controllers/users.controller.js';

import { 
    verifyToken,
    checkPermission 
} from '../middlewares/auth.middleware.js';

const router = Router();

// PROTEGIDO: Para ver la lista de usuarios, se requiere el permiso 'usuarios:ver'
router.get('/', [verifyToken, checkPermission('usuarios:ver')], getAllUsers);

// PROTEGIDO: Para crear un usuario, se requiere el permiso 'usuarios:crear'
router.post('/', [verifyToken, checkPermission('usuarios:crear')], createUser);

// PROTEGIDO: Para editar datos, se requiere 'usuarios:editar'
router.put('/:id', [verifyToken, checkPermission('usuarios:editar')], updateUser);

// PROTEGIDO: Para cambiar el ESTADO de un usuario (Activo/Inactivo)
router.patch('/:id/status', [verifyToken, checkPermission('usuarios:cambiar_estado')], updateUserStatus);

// PROTEGIDO: Para cambiar el ROL de un usuario
router.patch('/:id/role', [verifyToken, checkPermission('usuarios:editar')], updateUserRole);

// PROTEGIDO: Para verificar un legajo, solo se requiere estar logueado.
// Es una operación de apoyo para los formularios de creación/edición.
router.get('/legajo/:legajo', verifyToken, checkLegajo);

export default router;

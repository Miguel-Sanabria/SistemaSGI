// src/backend/api/security.routes.js
import { Router } from 'express';
import {
    getAllRoles,
    createRole,
    updateRole,
    getAllPermissions,
    getRolePermissions,
    updateRolePermissions
} from '../controllers/security.controller.js';
import { verifyToken, checkPermission } from '../middlewares/auth.middleware.js';

const router = Router();

// Rutas para Roles
router.get('/roles', [verifyToken, checkPermission('roles:ver')], getAllRoles);
router.post('/roles', [verifyToken, checkPermission('roles:crear')], createRole);
router.put('/roles/:id', [verifyToken, checkPermission('roles:editar')], updateRole);

// Rutas para Permisos y Asignaciones
router.get('/permisos', [verifyToken, checkPermission('permisos:ver')], getAllPermissions);
router.get('/roles/:id/permisos', [verifyToken, checkPermission('roles:ver_permisos')], getRolePermissions);
router.put('/roles/:id/permisos', [verifyToken, checkPermission('roles:asignar_permisos')], updateRolePermissions);

export default router;

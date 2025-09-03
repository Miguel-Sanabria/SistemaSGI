// src/backend/controllers/auth.controller.js

import db from '../services/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

// -------------------------------------------------------------------
// Endpoint: POST /login
// Descripción: Autentica a un usuario, verifica su estado, actualiza
//              contraseñas antiguas si es necesario, y devuelve sus
//              datos con rol y permisos.
// -------------------------------------------------------------------
export const login = (req, res) => {
    const { username, password } = req.body;

    // 1. Obtenemos el usuario y su rol principal (tu JOIN es perfecto)
    const sql = `
        SELECT u.*, r.RolNombre 
        FROM usuario u
        LEFT JOIN usuario_rol ur ON u.UsuCodigo = ur.UsuRol_UsuCod
        LEFT JOIN rol r ON ur.UsuRol_RolCod = r.RolCodigo
        WHERE u.Legajo = ?`;
        
    db.query(sql, [username], async (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: 'Error en el servidor.' });
        }

        if (results.length === 0) {
            return res.status(401).json({ success: false, message: 'Credenciales incorrectas.' });
        }

        const user = results[0];

        // 2. Verificación de estado de usuario
        if (user.Estado !== 'A') {
            return res.status(403).json({ success: false, message: 'Este usuario se encuentra inactivo.' });
        }

        // 3. LÓGICA DE VERIFICACIÓN DE CONTRASEÑA (Tu código original, ¡integrado aquí!)
        const isHashed = user.Contrasena && user.Contrasena.startsWith('$2');
        const isMatch = isHashed ? await bcrypt.compare(password, user.Contrasena) : password === user.Contrasena;

        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Contraseña incorrecta.' });
        }

        // 4. LÓGICA DE ACTUALIZACIÓN DE CONTRASEÑA (¡Tu código original también!)
        // Si el login fue exitoso y la contraseña no estaba encriptada, la actualizamos ahora.
        if (!isHashed) {
            try {
                const hashedPassword = await bcrypt.hash(password, 10);
                db.query('UPDATE usuario SET Contrasena = ? WHERE UsuCodigo = ?', [hashedPassword, user.UsuCodigo]);
            } catch (hashError) {
                console.error("Error al auto-actualizar la contraseña:", hashError);
            }
        }

        // 5. OBTENER TODOS LOS PERMISOS DEL USUARIO (La nueva funcionalidad)
        const sqlPermisos = `
            SELECT DISTINCT p.Accion
            FROM usuario_rol ur
            JOIN rol_permiso rp ON ur.UsuRol_RolCod = rp.RolPermiso_RolCod
            JOIN permiso p ON rp.RolPermiso_PerCod = p.PerCodigo
            WHERE ur.UsuRol_UsuCod = ?`;

        db.query(sqlPermisos, [user.UsuCodigo], (permErr, permResults) => {
            if (permErr) {
                return res.status(500).json({ success: false, message: 'Error al obtener permisos.' });
            }

            const permisos = permResults.map(p => p.Accion);
            const { Contrasena, ...userData } = user;

            // --- LÓGICA DE TOKEN ---
            const payload = {
                id: user.UsuCodigo,
                legajo: user.Legajo,
                rol: user.RolNombre,
                permisos: permisos
            };

            const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });

            res.json({ 
                success: true,
                token: token,
                user: { ...userData, Rol: user.RolNombre, permisos } 
            });
        });
    });
};

// -------------------------------------------------------------------
// Endpoint: PUT /update-password
// Descripción: Permite a un usuario logueado cambiar su propia contraseña.
// -------------------------------------------------------------------
export const updatePassword = (req, res) => {

    const legajo = req.user.legajo; // Obtenemos el legajo del payload del token
    const { currentPassword, newPassword } = req.body;

    if (!legajo || !currentPassword || !newPassword) {
        return res.status(400).json({ success: false, message: 'Faltan datos requeridos.' });
    }

    const sqlGetUser = 'SELECT * FROM usuario WHERE Legajo = ?';
    db.query(sqlGetUser, [legajo], async (err, results) => {
        if (err || results.length === 0) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });

        const user = results[0];
        const isMatch = await bcrypt.compare(currentPassword, user.Contrasena);
        if (!isMatch) return res.status(400).json({ success: false, message: 'Contraseña actual incorrecta.' });

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const sqlUpdate = 'UPDATE usuario SET Contrasena = ? WHERE Legajo = ?';
        db.query(sqlUpdate, [hashedPassword, legajo], (updateErr) => {
            if (updateErr) return res.status(500).json({ success: false, message: 'Error al actualizar la contraseña.' });
            res.json({ success: true, message: 'Contraseña actualizada exitosamente.' });
        });
    });
};

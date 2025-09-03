// src/backend/controllers/users.controller.js

import db from '../services/db.js';
import bcrypt from 'bcryptjs';

// -------------------------------------------------------------------
// Endpoint: GET /users
// Descripción: Obtiene la lista de todos los usuarios con su rol.
// -------------------------------------------------------------------
export const getAllUsers = (req, res) => {
    const sql = `
        SELECT u.UsuCodigo AS id, u.Legajo, u.UsuNombre AS name, r.RolNombre AS Rol, u.Estado 
        FROM usuario u
        LEFT JOIN usuario_rol ur ON u.UsuCodigo = ur.UsuRol_UsuCod
        LEFT JOIN rol r ON ur.UsuRol_RolCod = r.RolCodigo
        ORDER BY u.UsuNombre;`;

    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ message: 'Error al obtener usuarios', error: err });
        res.json(results);
    });
};

// -------------------------------------------------------------------
// Endpoint: POST /users
// Descripción: Crea un nuevo usuario y le asigna un rol (Usa Transacción).
// -------------------------------------------------------------------
export const createUser = (req, res) => {
    const { Legajo, UsuNombre, Contrasena, RolCodigo } = req.body;

    if (!Legajo || !UsuNombre || !Contrasena || !RolCodigo) {
        return res.status(400).json({ success: false, message: 'Faltan campos obligatorios (Legajo, Nombre, Contraseña, RolCodigo).' });
    }

    db.beginTransaction(async (err) => {
        if (err) return res.status(500).json({ success: false, message: 'Error al iniciar transacción.' });

        try {
            const hashedPassword = await bcrypt.hash(Contrasena, 10);
            const sqlInsertUser = `INSERT INTO usuario (Legajo, UsuNombre, Contrasena, Estado, FechaCat) VALUES (?, ?, ?, 'A', NOW())`;

            db.query(sqlInsertUser, [Legajo, UsuNombre, hashedPassword], (userErr, userResult) => {
                if (userErr) {
                    return db.rollback(() => {
                        if (userErr.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'El legajo ya existe.' });
                        return res.status(500).json({ success: false, message: 'Error al crear el usuario.' });
                    });
                }

                const nuevoUsuarioId = userResult.insertId;
                const sqlInsertRol = `INSERT INTO usuario_rol (UsuRol_UsuCod, UsuRol_RolCod) VALUES (?, ?)`;

                db.query(sqlInsertRol, [nuevoUsuarioId, RolCodigo], (rolErr, rolResult) => {
                    if (rolErr) {
                        return db.rollback(() => res.status(500).json({ success: false, message: 'Error al asignar el rol al usuario.' }));
                    }

                    db.commit((commitErr) => {
                        if (commitErr) return db.rollback(() => res.status(500).json({ success: false, message: 'Error al confirmar la creación.' }));
                        res.status(201).json({ success: true, message: 'Usuario creado exitosamente.', userId: nuevoUsuarioId });
                    });
                });
            });
        } catch (error) {
            db.rollback(() => res.status(500).json({ success: false, message: 'Error al procesar la contraseña.' }));
        }
    });
};

// -------------------------------------------------------------------
// Endpoint: PUT /users/:id
// Descripción: Actualiza los datos PERSONALES de un usuario (Legajo, Nombre).
// -------------------------------------------------------------------
export const updateUser = (req, res) => {
    const usuarioId = req.params.id;
    // --- ¡ASEGÚRATE DE QUE SOLO PIDE ESTOS DOS CAMPOS! ---
    const { Legajo, UsuNombre } = req.body;

    if (!Legajo || !UsuNombre) {
        return res.status(400).json({ success: false, message: 'Faltan campos obligatorios (Legajo, Nombre).' });
    }

    const sql = `UPDATE usuario SET Legajo = ?, UsuNombre = ? WHERE UsuCodigo = ?`;
    db.query(sql, [Legajo, UsuNombre, usuarioId], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ success: false, message: 'El legajo ya pertenece a otro usuario.' });
            }
            return res.status(500).json({ success: false, message: 'Error al actualizar datos del usuario.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        }
        
        res.json({ success: true, message: 'Datos del usuario actualizados exitosamente.' });
    });
};

// -------------------------------------------------------------------
// Endpoint: GET /users/legajo/:legajo
// Descripción: Verifica si un legajo ya existe, excluyendo a un usuario.
// -------------------------------------------------------------------
export const checkLegajo = (req, res) => {
    const { legajo } = req.params;
    const { excludeId } = req.query; // Renombrado para mayor claridad

    let sql = 'SELECT COUNT(*) as count FROM usuario WHERE Legajo = ?';
    const params = [legajo];

    if (excludeId) {
        sql += ' AND UsuCodigo != ?';
        params.push(excludeId);
    }

    db.query(sql, params, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Error al verificar el legajo.' });
        const exists = results[0].count > 0;
        res.json({ success: true, exists });
    });
};

// -------------------------------------------------------------------
// Endpoint: PATCH /users/:id/status
// Descripción: Cambia el estado (Activo/Inactivo) de un usuario.
// -------------------------------------------------------------------
export const updateUserStatus = (req, res) => {
    const usuarioId = req.params.id;
    const { Estado } = req.body;

    if (Estado !== 'A' && Estado !== 'I') {
        return res.status(400).json({ success: false, message: "El valor para Estado es inválido. Debe ser 'A' o 'I'." });
    }

    const sql = 'UPDATE usuario SET Estado = ? WHERE UsuCodigo = ?';
    db.query(sql, [Estado, usuarioId], (err, result) => {
        if (err) return res.status(500).json({ success: false, message: 'Error al actualizar el estado.' });
        if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Usuario no encontrado.' });
        
        const actionText = Estado === 'A' ? 'activado' : 'inactivado';
        res.json({ success: true, message: `Usuario ${actionText} correctamente.` });
    });
};

// -------------------------------------------------------------------
// Endpoint: PATCH /users/:id/role
// Descripción: Cambia el rol de un usuario específico.
// -------------------------------------------------------------------
export const updateUserRole = (req, res) => {
    const usuarioId = req.params.id;
    const { RolCodigo } = req.body;

    if (!RolCodigo) {
        return res.status(400).json({ success: false, message: "El RolCodigo es obligatorio." });
    }

    // --- ¡LÓGICA UPSERT! ---
    // Esta consulta SQL especial intenta insertar una nueva fila.
    // Si falla porque la clave primaria (UsuRol_UsuCod) ya existe,
    // entonces ejecuta la parte de UPDATE.
    const sql = `
        INSERT INTO usuario_rol (UsuRol_UsuCod, UsuRol_RolCod) 
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE UsuRol_RolCod = ?;
    `;

    // Nota que pasamos los valores tres veces: una para el INSERT y otra para el UPDATE.
    db.query(sql, [usuarioId, RolCodigo, RolCodigo], (err, result) => {
        if (err) {
            // Este error podría ocurrir si el RolCodigo no existe en la tabla 'rol',
            // lo cual es un error de integridad referencial.
            console.error("Error en UPSERT de rol:", err);
            return res.status(500).json({ success: false, message: 'Error al asignar o actualizar el rol.' });
        }
        
        // Con esta consulta, ya no necesitamos preocuparnos por affectedRows.
        // Si no hay error, la operación fue exitosa.
        res.json({ success: true, message: 'Rol del usuario actualizado correctamente.' });
    });
};
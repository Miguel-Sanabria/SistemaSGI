// src/backend/controllers/security.controller.js

import db from '../services/db.js';

// -------------------------------------------------------------------
// Endpoint: GET /roles
// Descripción: Devuelve una lista de todos los roles de la base de datos.
// -------------------------------------------------------------------
export const getAllRoles = (req, res) => {
    const sql = 'SELECT RolCodigo AS id, RolNombre AS nombre, Descripcion AS descripcion FROM rol';

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Error al obtener roles:", err);
            return res.status(500).json({ success: false, message: 'Error interno al obtener los roles.' });
        }
        res.json({ success: true, roles: results });
    });
};

// -------------------------------------------------------------------
// Endpoint: POST /roles
// Descripción: Crea un nuevo rol en la base de datos.
// -------------------------------------------------------------------
export const createRole = (req, res) => {
    const { nombre, descripcion } = req.body;

    if (!nombre) {
        return res.status(400).json({ success: false, message: 'El nombre del rol es obligatorio.' });
    }

    const sql = 'INSERT INTO rol (RolNombre, Descripcion) VALUES (?, ?)';

    db.query(sql, [nombre, descripcion || ''], (err, result) => {
        // Manejo de error para roles duplicados (si tienes un índice UNIQUE en RolNombre)
        if (err && err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Ya existe un rol con ese nombre.' });
        }
        if (err) {
            console.error("Error al crear el rol:", err);
            return res.status(500).json({ success: false, message: 'Error interno al crear el rol.' });
        }

        // Devolvemos el nuevo rol creado
        const nuevoRol = {
            id: result.insertId,
            nombre: nombre,
            descripcion: descripcion || ''
        };
        res.status(201).json({ success: true, rol: nuevoRol });
    });
};

// -------------------------------------------------------------------
// Endpoint: PUT /roles/:id
// Descripción: Actualiza el nombre y/o la descripción de un rol existente.
// -------------------------------------------------------------------
export const updateRole = (req, res) => {
    const rolId = req.params.id;
    const { nombre, descripcion } = req.body;

    if (!nombre) {
        return res.status(400).json({ success: false, message: 'El nombre del rol es obligatorio.' });
    }

    const sql = 'UPDATE rol SET RolNombre = ?, Descripcion = ? WHERE RolCodigo = ?';

    db.query(sql, [nombre, descripcion || '', rolId], (err, result) => {
        if (err && err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Ya existe otro rol con ese nombre.' });
        }
        if (err) {
            console.error("Error al actualizar el rol:", err);
            return res.status(500).json({ success: false, message: 'Error interno al actualizar el rol.' });
        }

        // Si no se actualizó ninguna fila, significa que el rol no existía
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'No se encontró un rol con ese ID.' });
        }

        // Devolvemos el rol actualizado
        const rolActualizado = {
            id: parseInt(rolId),
            nombre: nombre,
            descripcion: descripcion
        };
        res.json({ success: true, rol: rolActualizado });
    });
};

// -------------------------------------------------------------------
// Endpoint: GET /permisos
// Descripción: Devuelve una lista de todos los permisos disponibles en el sistema.
// El frontend usará esto para dibujar la lista completa de checkboxes.
// -------------------------------------------------------------------
export const getAllPermissions = (req, res) => {
    // Agrupamos por módulo para una mejor visualización en el frontend
    // Asumimos el formato "modulo:accion"
    const sql = `
        SELECT 
            PerCodigo AS id, 
            Accion AS accion, 
            Descripcion AS descripcion,
            SUBSTRING_INDEX(Accion, ':', 1) AS modulo
        FROM permiso
        ORDER BY modulo, Accion;
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("Error al obtener permisos:", err);
            return res.status(500).json({ success: false, message: 'Error interno al obtener los permisos.' });
        }

        // Opcional: Agrupar los permisos por módulo en el backend para facilitar el trabajo al frontend
        const permisosAgrupados = results.reduce((acc, permiso) => {
            const { modulo, ...restoDelPermiso } = permiso;
            if (!acc[modulo]) {
                acc[modulo] = [];
            }
            acc[modulo].push(restoDelPermiso);
            return acc;
        }, {});

        res.json({ success: true, permisos: permisosAgrupados });
    });
};

// -------------------------------------------------------------------
// Endpoint: GET /roles/:id/permisos
// Descripción: Devuelve los IDs de los permisos que un rol específico ya tiene asignados.
// El frontend usará esto para saber qué checkboxes marcar por defecto.
// -------------------------------------------------------------------
export const getRolePermissions = (req, res) => {
    const rolId = req.params.id;
    const sql = 'SELECT RolPermiso_PerCod AS permisoId FROM rol_permiso WHERE RolPermiso_RolCod = ?';

    db.query(sql, [rolId], (err, results) => {
        if (err) {
            console.error("Error al obtener los permisos del rol:", err);
            return res.status(500).json({ success: false, message: 'Error interno al obtener los permisos del rol.' });
        }
        // Devolvemos un array simple de IDs, ej: [101, 102, 201]
        const permisosIds = results.map(p => p.permisoId);
        res.json({ success: true, permisos: permisosIds });
    });
};

// -------------------------------------------------------------------
// Endpoint: PUT /roles/:id/permisos
// Descripción: Sincroniza los permisos de un rol. Recibe una lista de los nuevos IDs de permisos.
// -------------------------------------------------------------------
export const updateRolePermissions = (req, res) => {
    const rolId = req.params.id;
    const { permisos } = req.body; // Se espera un array de IDs de permisos, ej: [101, 102, 201]

    if (!Array.isArray(permisos)) {
        return res.status(400).json({ success: false, message: 'El cuerpo de la petición debe contener un array de "permisos".' });
    }

    // Usaremos una transacción porque son dos operaciones: BORRAR y luego INSERTAR.
    // Si algo falla, queremos que todo se revierta.
    db.beginTransaction(err => {
        if (err) {
            console.error("Error al iniciar la transacción:", err);
            return res.status(500).json({ success: false, message: 'Error de base de datos.' });
        }

        // Paso 1: Borrar todos los permisos antiguos para este rol.
        const sqlDelete = 'DELETE FROM rol_permiso WHERE RolPermiso_RolCod = ?';
        db.query(sqlDelete, [rolId], (delErr, delResult) => {
            if (delErr) {
                return db.rollback(() => {
                    console.error("Error al borrar permisos antiguos:", delErr);
                    res.status(500).json({ success: false, message: 'Error al actualizar permisos.' });
                });
            }

            // Si no hay nuevos permisos para asignar, terminamos aquí.
            if (permisos.length === 0) {
                return db.commit(commitErr => {
                    if (commitErr) {
                        return db.rollback(() => res.status(500).json({ success: false, message: 'Error al confirmar la transacción.' }));
                    }
                    res.json({ success: true, message: 'Permisos del rol actualizados correctamente (ninguno asignado).' });
                });
            }

            // Paso 2: Preparar los datos para insertar los nuevos permisos.
            // Creamos un array de arrays para la inserción múltiple: [[rolId, permisoId1], [rolId, permisoId2], ...]
            const valoresAInsertar = permisos.map(permisoId => [rolId, permisoId]);
            const sqlInsert = 'INSERT INTO rol_permiso (RolPermiso_RolCod, RolPermiso_PerCod) VALUES ?';

            db.query(sqlInsert, [valoresAInsertar], (insErr, insResult) => {
                if (insErr) {
                    return db.rollback(() => {
                        console.error("Error al insertar nuevos permisos:", insErr);
                        res.status(500).json({ success: false, message: 'Error al asignar nuevos permisos.' });
                    });
                }

                // Si todo fue bien, confirmamos la transacción.
                db.commit(commitErr => {
                    if (commitErr) {
                        return db.rollback(() => res.status(500).json({ success: false, message: 'Error al confirmar la transacción.' }));
                    }
                    res.json({ success: true, message: 'Permisos del rol actualizados correctamente.' });
                });
            });
        });
    });
};
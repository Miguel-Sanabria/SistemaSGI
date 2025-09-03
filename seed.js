// seed.js (CORREGIDO)
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

// =================================================================
//                      DEFINICIÓN DE DATOS INICIALES
// =================================================================

const PERMISOS = [
    // ... (la lista de permisos no cambia)
    { accion: 'usuarios:ver', descripcion: 'Ver la lista de usuarios' },
    { accion: 'usuarios:crear', descripcion: 'Crear nuevos usuarios' },
    { accion: 'usuarios:editar', descripcion: 'Editar usuarios existentes' },
    { accion: 'usuarios:cambiar_estado', descripcion: 'Activar o inactivar usuarios' },
    { accion: 'usuarios:reset_password', descripcion: 'Resetear la contraseña de cualquier usuario' },
    { accion: 'roles:ver', descripcion: 'Ver la lista de roles' },
    { accion: 'roles:crear', descripcion: 'Crear nuevos roles' },
    { accion: 'roles:editar', descripcion: 'Editar roles existentes' },
    { accion: 'roles:asignar_permisos', descripcion: 'Asignar permisos a un rol' },
    { accion: 'perfil:ver', descripcion: 'Ver la página de datos personales' },
    { accion: 'perfil:cambiar_password', descripcion: 'Cambiar la propia contraseña' },
];

// --- ¡CORRECCIÓN AQUÍ! ---
// Usamos 'RolNombre' para que coincida con el nombre de tu columna en la tabla 'rol'.
const ROL_ADMIN = {
    RolNombre: 'ADMINISTRADOR',
    Descripcion: 'Tiene acceso total y sin restricciones al sistema.'
};
// -------------------------

const LEGAJO_ADMIN = '1753'; // <--- IMPORTANTE: Pon tu legajo aquí.

// =================================================================
//                      LÓGICA DEL SCRIPT
// =================================================================

const seed = async () => {
    let connection;
    try {
        console.log('Conectando a la base de datos...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            multipleStatements: true
        });
        console.log('>>> Conexión exitosa.');

        console.log('\nInsertando permisos...');
        const permisoValues = PERMISOS.map(p => [p.accion, p.descripcion]);
        await connection.query('INSERT INTO permiso (Accion, Descripcion) VALUES ?', [permisoValues]);
        console.log(`>>> ${PERMISOS.length} permisos insertados.`);

        console.log('\nInsertando rol de Administrador...');
        const [rolResult] = await connection.query('INSERT INTO rol SET ?', ROL_ADMIN);
        const adminRolId = rolResult.insertId;
        console.log(`>>> Rol 'ADMINISTRADOR' creado con ID: ${adminRolId}`);

        console.log('\nAsignando todos los permisos al rol de Administrador...');
        const [todosLosPermisos] = await connection.query('SELECT PerCodigo FROM permiso');
        const rolPermisoValues = todosLosPermisos.map(p => [adminRolId, p.PerCodigo]);
        await connection.query('INSERT INTO rol_permiso (RolPermiso_RolCod, RolPermiso_PerCod) VALUES ?', [rolPermisoValues]);
        console.log(`>>> ${todosLosPermisos.length} permisos asignados al rol 'ADMINISTRADOR'.`);

        console.log(`\nAsignando rol de Administrador al usuario con legajo ${LEGAJO_ADMIN}...`);
        const [userResult] = await connection.query('SELECT UsuCodigo FROM usuario WHERE Legajo = ?', [LEGAJO_ADMIN]);
        
        if (userResult.length === 0) {
            console.error(`\n!!! ERROR: No se encontró ningún usuario con el legajo "${LEGAJO_ADMIN}".`);
            console.error('Por favor, verifica el valor de la variable LEGAJO_ADMIN en el script.');
            return;
        }
        
        const adminUserId = userResult[0].UsuCodigo;
        await connection.query('INSERT INTO usuario_rol SET ?', { UsuRol_UsuCod: adminUserId, UsuRol_RolCod: adminRolId });
        console.log(`>>> Rol asignado correctamente al usuario ID: ${adminUserId}`);

        console.log('\n✅ ¡Seeding completado exitosamente!');

    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            console.error('\n!!! ERROR: La base de datos ya parece estar "sembrada". Se detectaron entradas duplicadas.');
            console.log('Si quieres volver a ejecutar el script, primero debes vaciar las tablas: permiso, rol, rol_permiso, y usuario_rol.');
        } else {
            console.error('\n!!! Ocurrió un error durante el seeding:', error);
        }
    } finally {
        if (connection) {
            await connection.end();
            console.log('\nConexión a la base de datos cerrada.');
        }
    }
};

seed();

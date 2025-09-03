// src/frontend/services/security.service.js

const API_URL = 'http://localhost:3000/api';

// Reutilizamos la misma función auxiliar que definimos en user.service.js
// (En un proyecto más grande, esta función podría vivir en su propio archivo de utilidades)
const apiRequest = async (url, method, body, token) => {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    };
    if (body) {
        options.body = JSON.stringify(body);
    }

    // Apuntamos a la ruta base de la API de seguridad
    const response = await fetch(`http://localhost:3000/api/security${url}`, options );
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || `Error en la petición a /api/security${url}`);
    }
    return data;
};

// --- Funciones específicas para el módulo de seguridad ---

/**
 * Obtiene la lista de todos los roles.
 * @param {string} token - El token de autenticación del usuario.
 * @returns {Promise<object>} La lista de roles.
 */
export const getRoles = async (token) => {
    return apiRequest('/roles', 'GET', null, token);
};

/**
 * Obtiene la lista de todos los permisos, agrupados por módulo.
 * @param {string} token - El token de autenticación del usuario.
 * @returns {Promise<object>} Un objeto con los permisos agrupados.
 */
export const getPermissions = (token) => {
    return apiRequest('/permisos', 'GET', null, token);
};

/**
 * Obtiene los IDs de los permisos asignados a un rol específico.
 * @param {number} roleId - El ID del rol.
 * @param {string} token - El token de autenticación.
 * @returns {Promise<object>} Un objeto con un array de los IDs de los permisos.
 */
export const getRolePermissions = (roleId, token) => {
    return apiRequest(`/roles/${roleId}/permisos`, 'GET', null, token);
};

/**
 * Actualiza los permisos asignados a un rol.
 * @param {number} roleId - El ID del rol a actualizar.
 * @param {number[]} permissionIds - Un array con los nuevos IDs de los permisos.
 * @param {string} token - El token de autenticación.
 * @returns {Promise<object>} El resultado de la operación.
 */
export const updateRolePermissions = (roleId, permissionIds, token) => {
    const body = { permisos: permissionIds };
    return apiRequest(`/roles/${roleId}/permisos`, 'PUT', body, token);
};

// Podríamos añadir aquí también las funciones para crear y editar roles si las necesitáramos
// en el frontend, por ejemplo, para una futura pantalla de "Gestión de Roles".

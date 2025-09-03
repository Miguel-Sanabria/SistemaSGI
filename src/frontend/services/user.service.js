// src/frontend/services/user.service.js

const API_URL = 'http://localhost:3000/api';

// Función auxiliar para manejar las peticiones fetch
const apiRequest = async (url, method, body, token) => {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` // ¡El token siempre va!
        },
    };
    if (body) {
        options.body = JSON.stringify(body);
    }

    const response = await fetch(`http://localhost:3000/api${url}`, options );
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || `Error en la petición a ${url}`);
    }
    return data;
};

// --- Funciones específicas para el módulo de usuarios ---
export const getUsers = async (token) => {
    return apiRequest('/users', 'GET', null, token);
};

export const createUser = (userData, token) => {
    return apiRequest('/users', 'POST', userData, token);
};

export const updateUser = async (userId, userData, token) => {
    // Usamos Promise.all para ejecutar ambas peticiones en paralelo para mayor eficiencia.
    const [personalDataResponse, roleResponse] = await Promise.all([
        // Petición 1: Actualizar Legajo y Nombre
        fetch(`${API_URL}/users/${userId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                Legajo: userData.Legajo,
                UsuNombre: userData.UsuNombre
            })
        }),
        // Petición 2: Actualizar el Rol
        fetch(`${API_URL}/users/${userId}/role`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                RolCodigo: userData.RolCodigo
            })
        })
    ]);

    // Verificamos si alguna de las dos peticiones falló.
    if (!personalDataResponse.ok || !roleResponse.ok) {
        // analizando cuál de las dos respuestas falló.
        throw new Error('Ocurrió un error al actualizar una o más partes del perfil del usuario.');
    }

    // Si ambas tuvieron éxito, devolvemos un objeto combinado.
    const personalDataResult = await personalDataResponse.json();
    const roleResult = await roleResponse.json();

    return { ...personalDataResult, ...roleResult }; // Combinamos los mensajes de éxito.
};

export const checkLegajoExists = (legajo, excludeId, token) => {
    const url = `/users/legajo/${legajo}?excludeId=${excludeId || ''}`;
    return apiRequest(url, 'GET', null, token);
};

// Nota: Activar/Inactivar usan la misma ruta updateUser, solo cambia el body.
export const setUserState = (userId, estado, token) => {
    // El método ahora es PATCH y la URL incluye /status
    return apiRequest(`/users/${userId}/status`, 'PATCH', { Estado: estado }, token);
};

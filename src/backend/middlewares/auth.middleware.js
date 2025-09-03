// src/backend/middlewares/auth.middleware.js
import jwt from 'jsonwebtoken';

// Este middleware verifica que el usuario esté logueado (que tenga un token válido)
export const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Extrae el token de "Bearer [token]"

    if (!token) {
        return res.status(401).json({ message: 'Acceso denegado. Se requiere token.' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decodedPayload) => {
        if (err) {
            return res.status(403).json({ message: 'Token inválido o expirado.' });
        }
        // Guardamos el payload decodificado en el request para uso posterior
        req.user = decodedPayload; 
        next(); // El token es válido, puede continuar.
    });
};

// Este middleware verifica un permiso específico
export const checkPermission = (permisoRequerido) => {
    return (req, res, next) => {
        // req.user fue añadido por el middleware verifyToken
        if (!req.user || !req.user.permisos.includes(permisoRequerido)) {
            return res.status(403).json({ message: `Acceso prohibido. Se requiere el permiso: ${permisoRequerido}` });
        }
        next(); // Tiene el permiso, puede continuar.
    };
};

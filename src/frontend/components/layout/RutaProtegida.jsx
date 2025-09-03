// src/frontend/components/layout/RutaProtegida.jsx

import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Layout from '../layout/Layout.jsx';

// Un pequeño objeto para mapear rutas a títulos
const pageTitles = {
    '/dashboard': { title: 'Menú Principal', subtitle: 'Bienvenido al sistema' },
    '/users': { title: 'Gestión de Usuarios', subtitle: 'Crea, edita y administra los roles y permisos de los usuarios.' },
    '/personal-data': { title: 'Mis Datos', subtitle: 'Gestiona tu información personal' },
    // ... añade las demás rutas aquí
};

export default function RutaProtegida() {
    const { isAuthenticated, loading, user } = useAuth();
    const location = useLocation(); // <-- Obtenemos la ubicación actual

    if (loading) {
        return <div>Cargando aplicación...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/auth" />;
    }

    const currentPageInfo = pageTitles[location.pathname] || { title: 'SGI', subtitle: '' };

    return (
        <Layout
            title={currentPageInfo.title}
            subtitle={currentPageInfo.subtitle}
        >
            <Outlet /> {/* Outlet renderizará el componente de la ruta hija (ej. <Inicio />) */}
        </Layout>
    );
}

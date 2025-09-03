// src/App.jsx

import '../App.css'

import React from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { SearchProvider } from "./context/SearchContext.jsx";
import RutaProtegida from './components/layout/RutaProtegida.jsx';

// Importar tus componentes de página
import Auth from "./pages/Auth/LoginPage.jsx";
import Dashboard from "./pages/Dashboard/DashboardPage.jsx";
import Users from "./pages/Users/UsersPage.jsx";
import PersonalData from "./pages/PersonalData/PersonalDataPage.jsx";

export default function App() {
    return (
        <AuthProvider>
            <SearchProvider>
                <Router>
                    <Routes>
                        {/* --- RUTA PÚBLICA --- */}
                        <Route path="/auth" element={<Auth />} />

                        {/* --- RUTAS PROTEGIDAS --- */}
                        <Route element={<RutaProtegida />}>
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/users" element={<Users />} />
                            <Route path="/personal-data" element={<PersonalData />} />
                        </Route>
                    </Routes>
                </Router>
            </SearchProvider>
        </AuthProvider>
    );
}

/*
<Route path="/" element={<Login />} />
<Route path="/inicio" element={<Inicio />} />
<Route path="/usuarios" element={<Usuarios />} />
<Route path="/productos" element={<Productos />} />
<Route path="/tipoproductos" element={<TipoProductos />} />
<Route path="/silos" element={<Silos />} />
<Route path="/maquinas" element={<Maquinas />} />
<Route path="/entradas" element={<Entradas />} />
<Route path="/salidas" element={<Salidas />} />
<Route path="/stock" element={<Stock />} />
<Route path="/reportes" element={<Reportes />} />
<Route path="/configuracion" element={<Configuracion />} />
<Route path="/register" element={<Register />} />
*/
// src/frontend/components/layout/Header.jsx

import React from 'react';
import { Search, LogOut } from 'lucide-react';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.css';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSearch } from '../../context/SearchContext.jsx';

export default function Header({ title, subtitle }) {
    const { user, logout } = useAuth();
    const { searchQuery, setSearchQuery } = useSearch();

    const handleLogout = () => {
        Swal.fire({
            title: '¿Cerrar sesión?',
            text: `Estás a punto de cerrar la sesión como ${user?.UsuNombre}.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Sí, cerrar sesión',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                logout();
            }
        });
    };

    return (
        <header className="bg-white border-b border-gray-200 px-6 py-4 w-full">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
                    <p className="text-gray-600">{subtitle}</p>
                </div>

                <div className="flex items-center space-x-4">
                    {/* Barra de búsqueda */}
                    <div className="relative hidden md:block">
                        <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Buscar..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#02374E]"
                        />
                    </div>

                    {/* Botón de Cerrar Sesión */}
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-full transition-colors"
                    >
                        <LogOut size={18} />
                        <span className="hidden md:inline">Cerrar Sesión</span>
                    </button>
                </div>
            </div>
        </header>
    );
}
// src/frontend/components/layout/Sidebar.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
    Home, Boxes, Users, UserPen, FileText, ChevronDown, Package, Factory, 
    Forklift, TrendingUp, TrendingDown, Database as DatabaseIcon, BarChart3, Settings
} from 'lucide-react';

export default function Sidebar() {
    const { user, hasPermission } = useAuth();
    const location = useLocation();
    const [openMenuId, setOpenMenuId] = useState(null);

    const filteredMenuItems = useMemo(() => {
        const menuItems = [
            { id: 'home', label: 'Inicio', icon: Home, path: '/dashboard', requiredPermission: 'perfil:ver' },
            {
                id: 'maestros', label: 'Maestros', icon: Boxes,
                submenu: [
                    { id: 'productos', label: 'Productos', icon: Package, path: '/productos', requiredPermission: 'productos:ver' },
                    { id: 'tipoproductos', label: 'Tipo de Productos', icon: FileText, path: '/tipoproductos', requiredPermission: 'tipos_producto:ver' },
                    { id: 'silos', label: 'Silos', icon: Factory, path: '/silos', requiredPermission: 'silos:ver' },
                    { id: 'maquinas', label: 'Máquinas', icon: Forklift, path: '/maquinas', requiredPermission: 'maquinas:ver' }
                ]
            },
            { id: 'entradas', label: 'Entradas', icon: TrendingUp, path: '/entradas', requiredPermission: 'entradas:ver' },
            { id: 'salidas', label: 'Salidas', icon: TrendingDown, path: '/salidas', requiredPermission: 'salidas:ver' },
            { id: 'stock', label: 'Stock', icon: DatabaseIcon, path: '/stock', requiredPermission: 'stock:ver' },
            { id: 'reportes', label: 'Reportes', icon: BarChart3, path: '/reportes', requiredPermission: 'reportes:ver' },
            {id: 'usuarios', label: 'Usuarios', icon: Users,
                submenu: [
                    { id: 'gestion-usuarios', label: 'Gestión de Usuarios', icon: UserPen, path: '/users', requiredPermission: 'usuarios:ver' },
                    { id: 'datos-personales', label: 'Datos Personales', icon: FileText, path: '/personal-data', requiredPermission: 'perfil:ver' }
                ]
            },
            { id: 'configuracion', label: 'Configuración', icon: Settings, path: '/configuracion', requiredPermission: 'roles:ver' }
        ];

        return menuItems.map(item => {
            if (item.submenu) {
                const filteredSubmenu = item.submenu.filter(subItem => hasPermission(subItem.requiredPermission));
                if (filteredSubmenu.length > 0) {
                    return { ...item, submenu: filteredSubmenu };
                }
                return null;
            }
            if (hasPermission(item.requiredPermission)) {
                return item;
            }
            return null;
        }).filter(Boolean);
    }, [user]);

    // Funciones auxiliares para resaltar menús
    const findMenuToOpen = (pathname) => {
        for (const item of filteredMenuItems) {
            if (item.submenu && item.submenu.some(sub => sub.path === pathname)) {
                return item.id;
            }
        }
        return null;
    };

    // Abrir automáticamente menú padre si estamos en un submenú
    useEffect(() => {
        const menuToOpen = findMenuToOpen(location.pathname);
        setOpenMenuId(menuToOpen);
    }, [location.pathname, filteredMenuItems]);

    return (
        <div className="w-64 bg-[#02374E] text-white flex flex-col h-screen">
            {/* Logo */}
            <div className="p-6 border-b border-[#0A3D62]">
                <div className="flex items-center space-x-3">
                    <div className="bg-white rounded-lg w-10 h-10 flex items-center justify-center">
                        <img src="/imagenes/SGI.png" alt="Logo" className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold">SGI</h1>
                        <p className="text-sm text-white/60">Sistema de Gestión</p>
                    </div>
                </div>
            </div>

            {/* Menú Items */}
            <nav className="flex-1 p-4 overflow-y-auto">
                <ul className="space-y-2">
                    {filteredMenuItems.map((item) => {
                        const Icon = item.icon;
                        // Si tiene submenú
                        if (item.submenu) {
                            const isParentHighlighted = item.submenu.some(sub => sub.path === location.pathname);

                            return (
                                <React.Fragment key={item.id}>
                                    <li>
                                        <button
                                            onClick={() => setOpenMenuId(openMenuId === item.id ? null : item.id)}
                                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                                                isParentHighlighted || openMenuId === item.id
                                                    ? 'bg-[#0A3D62] text-white'
                                                    : 'bg-[#02374E] text-white hover:bg-[#0A3D62]'
                                            }`}
                                        >
                                            <Icon size={20} />
                                            <span>{item.label}</span>
                                            <ChevronDown
                                                size={16}
                                                className={`ml-auto transition-transform ${openMenuId === item.id ? 'rotate-180' : ''}`}
                                            />
                                        </button>
                                    </li>

                                    {/* Submenú desplegable */}
                                    {openMenuId === item.id &&
                                        item.submenu.map((subItem) => {
                                            const SubIcon = subItem.icon;
                                            return (
                                                <li key={subItem.id} className="pl-8">
                                                    <NavLink
                                                        to={subItem.path}
                                                        className={({ isActive }) =>
                                                            `px-4 py-2 rounded-lg w-full flex items-center space-x-3 transition-colors ${
                                                                isActive
                                                                    ? 'bg-white text-[#02374E] font-semibold'
                                                                    : 'bg-transparent text-gray-300 hover:bg-[#0A3D62] hover:text-white'
                                                            }`
                                                        }
                                                    >
                                                        <SubIcon size={16} />
                                                        <span>{subItem.label}</span>
                                                    </NavLink>
                                                </li>
                                            );
                                        })}
                                </React.Fragment>
                            );
                        }

                        // Menú sin submenú
                        return (
                            <li key={item.id}>
                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `px-4 py-3 rounded-lg w-full flex items-center space-x-3 transition-colors ${
                                            isActive
                                                ? 'bg-white text-[#02374E] font-medium'
                                                : 'bg-[#02374E] text-white hover:bg-[#0A3D62]'
                                        }`
                                    }
                                    onClick={() => setOpenMenuId(null)}
                                >
                                    <Icon size={20} />
                                    <span>{item.label}</span>
                                </NavLink>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* Información del usuario logeado */}
            <div className="p-4 border-t border-[#0A3D62]">
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-[#0A3D62] rounded-full flex items-center justify-center">
                        <Users size={16} />
                    </div>
                    <div className="flex-1">
                        {/* Mostramos nombre y rol del usuario logeado */}
                        {user ? (
                            <>
                                <p className="text-sm font-medium">{user.UsuNombre}</p>
                                <p className="text-xs text-white/60">{user.Rol}</p>
                            </>
                        ) : (
                            <p className="text-sm font-medium">Cargando...</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
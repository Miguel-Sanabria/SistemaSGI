// src/frontend/pages/Usuarios/Usuarios.jsx

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import { UserPen, UserX, UserRoundCheck, PlusCircle, Users } from 'lucide-react';

import { useAuth } from '../../context/AuthContext.jsx';
import { useSearch } from '../../context/SearchContext.jsx';
import * as userService from '../../services/user.service.js';

// Componentes locales y de UI
import Modal from "../../components/ui/Modal.jsx";
import UserCreateForm from './UserCreateForm.jsx';
import UserEditForm from './UserEditForm.jsx';

// Un pequeño componente para generar un avatar con las iniciales del usuario.
const UserAvatar = ({ name }) => {
    const initials = name
        .split(' ')
        .map(n => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
    // Paleta de colores para los avatares
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-red-500', 'bg-yellow-500', 'bg-indigo-500'];
    const color = colors[name.length % colors.length]; // Asigna un color basado en el nombre
    return (
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${color}`}>
            {initials}
        </div>
    );
};

export default function Usuarios() {
    const { token, hasPermission } = useAuth();
    const { searchQuery } = useSearch();
    // Estados del componente
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalType, setModalType] = useState(null); // 'create' o 'edit'
    const [currentUser, setCurrentUser] = useState(null);

    //  LÓGICA DE CARGA DE DATOS CENTRALIZADA
    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await userService.getUsers(token);
            setUsers(data);
        } catch (error) {
            toast.error(error.message || "No se pudieron cargar los usuarios");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // LÓGICA DE ACTIVAR/INACTIVAR REFACTORIZADA
    const handleToggleUserStatus = (user, newStatus) => {
        const actionText = newStatus === 'A' ? 'activar' : 'inactivar';
        Swal.fire({
            title: `¿Estás seguro de ${actionText} a ${user.name}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#16a34a',
            cancelButtonColor: '#d33',
            confirmButtonText: `Sí, ${actionText}`,
            cancelButtonText: 'Cancelar'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await userService.setUserState(user.id, newStatus, token);
                    toast.success(`Usuario ${actionText}do correctamente`);
                    fetchUsers(); // Recargamos la lista para reflejar el cambio
                } catch (error) {
                    toast.error(error.message);
                }
            }
        });
    };

    //  Lógica para abrir modales
    const openModal = (type, user = null) => {
        setModalType(type);
        setCurrentUser(user);
    };

    const closeModal = () => {
        setModalType(null);
        setCurrentUser(null);
    };

    // Función para filtrar usuarios basado en la búsqueda
    const filteredUsers = users.filter(user => {
        if (!searchQuery.trim()) return true;
        
        const query = searchQuery.toLowerCase();
        return (
            (user.id || user.UsuCodigo)?.toString().toLowerCase().includes(query) ||
            (user.Legajo || '')?.toString().toLowerCase().includes(query) ||
            (user.name || user.UsuNombre || '')?.toLowerCase().includes(query) ||
            (user.Rol || '')?.toLowerCase().includes(query) ||
            (user.Estado === 'A' ? 'activo' : 'inactivo').includes(query)
        );
    });

    if (loading) return <p>Cargando...</p>;

    return (
        <div className="space-y-6">
            {/* Botón + título */}
            <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <div className="flex items-center space-x-4">
                    <div className="flex items-center gap-6">
                        <Users className="w-6 h-6 text-[#02374E]" />
                        <h1 className="text-xl font-bold text-gray-800 font-mono">
                            Todos los usuarios
                        </h1>
                    </div>
                </div>
                
                {hasPermission('usuarios:crear') && (
                    <button 
                        onClick={() => openModal('create')} 
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-[#02374E] text-white font-semibold rounded-lg shadow-md hover:bg-[#0A3D62] transition-all duration-300"
                    >
                        <PlusCircle size={20} />
                        <span>Agregar Usuario</span>
                    </button>
                )}
            </div>

            {/* Tabla de usuarios */}
            <div className="bg-white shadow-md rounded-lg overflow-hidden border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Usuario</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Rol</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                            <th className="px-6 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredUsers.length > 0 ? (
                            filteredUsers.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                    {/* USUARIO - Avatar, nombre, legajo */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center space-x-4">
                                            <UserAvatar name={user.name} />
                                            <div>
                                                <div className="text-sm font-semibold text-gray-900">{user.name}</div>
                                                <div className="text-xs text-gray-500">Legajo: {user.Legajo}</div>
                                            </div>
                                        </div>
                                    </td>
                                    {/* ROL - Rol */}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.Rol}</td>
                                    {/* ESTADO - activo, inactivo */}
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            user.Estado === 'A' 
                                                ? 'bg-green-100 text-green-800' 
                                                : 'bg-red-100 text-red-800'
                                        }`}>
                                            <span className={`w-2 h-2 mr-2 rounded-full ${user.Estado === 'A' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                                            {user.Estado === 'A' ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </td>
                                    {/* ACCIONES - Editar, Activar, Inactivar */}
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end gap-4">
                                            {/* --- BOTÓN EDITAR MEJORADO --- */}
                                            {hasPermission('usuarios:editar') && (
                                                <button 
                                                onClick={() => openModal('edit', user)} 
                                                disabled={user.Estado !== 'A'} 
                                                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border-1 border-[#2653cc] bg-[#fff] text-[#2653cc] hover:text-[#ffffff] hover:bg-[#7fb4f8] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed" 
                                                title="Editar usuario"
                                            >
                                                <UserPen size={16} />
                                                <span>Editar</span>
                                            </button>
                                            )}
                                            
                                            {user.Estado === 'A' ? (
                                                /* --- BOTÓN INACTIVAR MEJORADO --- */
                                                hasPermission('usuarios:cambiar_estado') && (
                                                    <button 
                                                        onClick={() => handleToggleUserStatus(user, 'I')} 
                                                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border-1 border-[#f74646] text-[#f74646] hover:bg-[#f76a6a] hover:text-[#fff] transition-all duration-300" 
                                                        title="Inactivar usuario"
                                                    >
                                                        <UserX size={16} />
                                                        <span>Inactivar</span>
                                                    </button>
                                                )
                                            ) : (
                                                /* --- BOTÓN ACTIVAR MEJORADO --- */
                                                hasPermission('usuarios:cambiar_estado') && (
                                                    <button 
                                                    onClick={() => handleToggleUserStatus(user, 'A')} 
                                                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border-1 border-[#13be46] text-[#13be46] hover:bg-[#1ac44d] hover:text-[#fff] transition-all duration-300" 
                                                    title="Activar usuario"
                                                >
                                                    <UserRoundCheck size={16} />
                                                    <span>Activar</span>
                                                </button>
                                                )
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                                    <p className="font-semibold">No se encontraron resultados</p>
                                    <p className="text-sm mt-1">
                                        {searchQuery ? `Intenta con otra búsqueda diferente a "${searchQuery}"` : 'No hay usuarios para mostrar.'}
                                    </p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={modalType !== null} onRequestClose={closeModal}>
                {modalType === 'create' && (
                    <UserCreateForm onCancel={closeModal} onUserCreated={fetchUsers} />
                )}
                {modalType === 'edit' && currentUser && (
                    <UserEditForm user={currentUser} onCancel={closeModal} onUserUpdated={fetchUsers} />
                )}
            </Modal>
        </div>
    );
}
// src/frontend/pages/Usuarios/UserEditForm.jsx

import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import * as userService from '../../services/user.service';
import * as securityService from '../../services/security.service';
import { UserCog } from 'lucide-react';

export default function UserEditForm({ user, onCancel, onUserUpdated }) {
    const { token } = useAuth();
    const [formData, setFormData] = useState({
        Legajo: user.Legajo || '',
        UsuNombre: user.name || '', 
        RolCodigo: '' 
    });
    const [roles, setRoles] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const firstInputRef = useRef(null);

    // OBTENEMOS EL ID DEL ROL ACTUAL Y CARGAMOS TODOS LOS ROLES
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const rolesData = await securityService.getRoles(token);
                setRoles(rolesData.roles);
                
                // Buscamos el ID del rol que tiene el usuario actualmente por su nombre
                const currentUserRole = rolesData.roles.find(r => r.nombre === user.Rol);
                if (currentUserRole) {
                    setFormData(prev => ({ ...prev, RolCodigo: currentUserRole.id }));
                }
            } catch (error) {
                toast.error("No se pudieron cargar los roles.");
            }
        };
        fetchInitialData();

        if (firstInputRef.current) {
            firstInputRef.current.focus();
        }
    }, [token, user.Rol]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.Legajo || !formData.UsuNombre || !formData.RolCodigo) {
            toast.error('Todos los campos son obligatorios.');
            return;
        }

        setIsLoading(true);
        try {
            // USAMOS EL SERVICIO PARA VALIDAR Y ACTUALIZAR
            const legajoCheck = await userService.checkLegajoExists(formData.Legajo, user.id, token);
            if (legajoCheck.exists) {
                toast.error('Este legajo ya está en uso por otro usuario.');
                setIsLoading(false);
                return;
            }

            await userService.updateUser(user.id, formData, token);
            toast.success('Usuario actualizado exitosamente.');
            onUserUpdated();
            onCancel();
        } catch (error) {
            toast.error(error.message || 'Error al actualizar el usuario.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <div className="flex items-center gap-3 mb-6">
                <UserCog className="w-6 h-6 text-[#02374E]" />
                <h2 className="text-xl font-bold text-gray-800 font-poppins">
                    Editar Usuario
                </h2>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Legajo */}
                <div>
                    <label htmlFor="legajo" className="block text-sm font-medium text-gray-700 mb-1">Legajo</label>
                    <input
                        ref={firstInputRef}
                        type="text"
                        id="legajo"
                        name="Legajo"
                        value={formData.Legajo}
                        onChange={handleChange}
                        placeholder="Ingrese el legajo"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#02374E]"
                    />
                </div>

                {/* Nombre */}
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Nombre y Apellido</label>
                    <input
                        type="text"
                        id="name"
                        name="UsuNombre"
                        value={formData.UsuNombre}
                        onChange={handleChange}
                        placeholder="Ingrese el nombre completo"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#02374E]"
                    />
                </div>
                {/* Rol */}
                <div>
                    <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                    <select
                        id="role"
                        name="RolCodigo"
                        value={formData.RolCodigo}
                        onChange={handleChange}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#02374E] bg-white"
                    >
                        <option value="">Selecciona un rol</option>
                        {roles.map(rol => (
                            <option key={rol.id} value={rol.id}>{rol.nombre}</option>
                        ))}
                    </select>
                </div>
                {/* BOTONES */}
                <div className="flex justify-end space-x-3 pt-4">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="px-4 py-2 bg-[#02374E] text-white font-normal rounded-lg hover:bg-[#078841] transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Actualizando...' : 'Actualizar'}
                    </button>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="px-4 py-2 bg-[#dddddd] text-gray-800 font-normal rounded-lg hover:text-white hover:bg-[#ca0303] transition disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    );
}
//src/frontend/pages/Usuarios/UserCreateForm.jsx

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import * as userService from '../../services/user.service.js';
import * as securityService from '../../services/security.service';
import PasswordField from '../../components/ui/PasswordField.jsx';
import { UserPlus } from 'lucide-react';

export default function UserCreateForm({ onCancel, onUserCreated }) {
    const { token } = useAuth();
    const [formData, setFormData] = useState({
        Legajo: '',
        UsuNombre: '',
        Contrasena: '',
        RolCodigo: ''
    });
    const [roles, setRoles] = useState([]); // Estado para guardar los roles de la API
    const [isLoading, setIsLoading] = useState(false);

    // --- 3. CARGAMOS LOS ROLES AL MONTAR EL COMPONENTE ---
    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const data = await securityService.getRoles(token);
                setRoles(data.roles);
            } catch (error) {
                toast.error("No se pudieron cargar los roles.");
            }
        };
        fetchRoles();
    }, [token]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.Legajo || !formData.UsuNombre || !formData.Contrasena || !formData.RolCodigo) {
            toast.error('Todos los campos son obligatorios.');
            return;
        }
        
        setIsLoading(true);
        try {
            // --- 4. USAMOS EL SERVICIO PARA VALIDAR Y CREAR ---
            const legajoCheck = await userService.checkLegajoExists(formData.Legajo, null, token);
            if (legajoCheck.exists) {
                toast.error('Este legajo ya está en uso.');
                setIsLoading(false);
                return;
            }

            await userService.createUser(formData, token);
            toast.success('Usuario creado exitosamente.');
            onUserCreated(); // Notificamos al padre para que recargue la lista
            onCancel(); // Cerramos el modal
        } catch (error) {
            toast.error(error.message || 'Error al crear el usuario.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <div className="flex items-center gap-3 mb-6">
                <UserPlus className="w-6 h-6 text-[#02374E]" />
                <h2 className="text-xl font-bold text-gray-800 font-poppins">
                    Agregar Nuevo Usuario
                </h2>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Legajo */}
                <div>
                    <label htmlFor="legajo" className="block text-sm font-medium text-gray-700 mb-1">Legajo</label>
                    <input
                        type="text"
                        id="legajo"
                        name="Legajo"
                        value={formData.Legajo}
                        onChange={handleChange}
                        placeholder="Ingrese el legajo"
                        required
                        autoFocus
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
                
                {/* Contraseña */}
                <PasswordField
                    label="Contraseña"
                    value={formData.Contrasena}
                    onChange={(e) => setFormData(prev => ({ ...prev, Contrasena: e.target.value }))}
                />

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

                {/* --- 3. BOTONES UNIFICADOS --- */}
                <div className="flex justify-end space-x-3 pt-4">
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="px-4 py-2 bg-[#02374E] text-white rounded-lg hover:bg-[#078841] transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Guardando...' : 'Guardar'}
                    </button>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isLoading}
                        className="px-4 py-2 bg-[#dddddd] text-gray-800 rounded-lg hover:text-white hover:bg-[#ca0303] transition disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                </div>
            </form>
        </div>
    );
}

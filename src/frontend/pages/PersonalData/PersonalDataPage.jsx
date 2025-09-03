// src/frontend/pages/PersonalData/PersonalesDataPage.jsx

import React, { useState } from 'react';
import { UserRound, IdCard, Calendar, ScrollText, KeyRound, UserRoundCheck } from 'lucide-react';

import { useAuth } from '../../context/AuthContext.jsx';
import ModalComponent from '../../components/ui/Modal.jsx';
import PasswordChangeForm from './components/PasswordChangeForm.jsx';
import InfoField from './components/InfoField.jsx';

export default function Datos_Personales() {
    const { user, logout } = useAuth(); 
    const [isModalOpen, setIsModalOpen] = useState(false);

    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    // Esta función se la pasamos al modal para que nos avise cuando la contraseña cambie.
    const handlePasswordChanged = () => {
        closeModal();
        // Desconectamos al usuario por seguridad después de 2 segundos para que lea el toast.
        setTimeout(() => {
            logout();
        }, 2000);
    };

    if (!user) {
        return <p>Cargando datos del usuario...</p>;
    }

    return (
        <div className="space-y-8">
            {/* --- Tarjeta de Presentación del Usuario --- */}
            <div className="bg-white shadow-xl rounded-2xl p-6 md:p-8 max-w-4xl mx-auto">
                {/* Cabecera de la tarjeta */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-gray-200 pb-4 mb-6">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{user.UsuNombre}</h1>
                        <p className="text-md text-gray-500">{user.Rol}</p>
                    </div>
                    <button
                        onClick={openModal}
                        className="mt-4 sm:mt-0 flex items-center space-x-2 bg-[#02374E] hover:bg-[#0A3D62] text-white font-medium transition-colors px-4 py-2 rounded-lg"
                    >
                        <KeyRound size={18} />
                        <span>Cambiar Contraseña</span>
                    </button>
                </div>
                {/* --- Campos de Información con el componente reutilizable --- */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <InfoField 
                        icon={IdCard} 
                        label="Legajo" 
                        value={user.Legajo} 
                    />
                    <InfoField 
                        icon={UserRoundCheck} 
                        label="Estado" 
                        value={user.Estado === 'A' ? 'Activo' : 'Inactivo'} 
                    />
                    <InfoField 
                        icon={Calendar} 
                        label="Fecha de Catastro" 
                        // Formateamos la fecha para que sea más legible
                        value={new Date(user.FechaCat).toLocaleDateString('es-ES', {
                            year: 'numeric', month: 'long', day: 'numeric'
                        })} 
                    />
                </div>
            </div>

            {/* --- Modal para cambiar Contraseña --- */}
            <ModalComponent isOpen={isModalOpen} onRequestClose={closeModal}>
                <PasswordChangeForm  
                    onCancel={closeModal}
                    // Pasamos una función de callback para que el modal pueda
                    // forzar un logout después de cambiar la contraseña.
                    onPasswordChanged={() => {
                        closeModal();
                        logout(); // Forzamos logout para que inicie sesión con la nueva contraseña.
                    }}
                />
            </ModalComponent>
        </div>
    );
}
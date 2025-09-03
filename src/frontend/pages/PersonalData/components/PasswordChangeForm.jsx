// src/frontend/pages/PersonalData/components/PasswordChangeForm.jsx

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../../../context/AuthContext.jsx';
import PasswordField from '../../../components/ui/PasswordField.jsx';
import PasswordStrengthMeter from './PasswordStrengthMeter.jsx';
import { KeyRound } from 'lucide-react';

export default function Cambiar_Contrasenha({ onCancel, onPasswordChanged }) {
    // OBTENEMOS EL TOKEN DEL CONTEXTO ---
    const { token } = useAuth();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    //  ESTADOS PARA LA VALIDACIÓN
    const [passwordRequirements, setPasswordRequirements] = useState([
        { label: 'Mínimo 8 caracteres', isMet: false, regex: /.{8,}/ },
        { label: 'Al menos una mayúscula', isMet: false, regex: /[A-Z]/ },
        { label: 'Al menos una minúscula', isMet: false, regex: /[a-z]/ },
        { label: 'Al menos un número', isMet: false, regex: /[0-9]/ },
    ]);
    const [isPasswordValid, setIsPasswordValid] = useState(false);

    //  EFECTO PARA VALIDAR EN TIEMPO REAL
    useEffect(() => {
        const updatedRequirements = passwordRequirements.map(req => ({
            ...req,
            isMet: req.regex.test(newPassword)
        }));
        setPasswordRequirements(updatedRequirements);

        // Comprobamos si TODOS los requisitos se han cumplido
        const allRequirementsMet = updatedRequirements.every(req => req.isMet);
        setIsPasswordValid(allRequirementsMet);

    }, [newPassword]);

    // Función para actualizar la contraseña
    const handleUpdatePassword = async (e) => {
        e.preventDefault(); // Prevenir el envío por defecto del formulario

        // DOBLE VERIFICACIÓN ANTES DE ENVIAR
        if (!isPasswordValid) {
            toast.error('La nueva contraseña no cumple con los requisitos de seguridad.');
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error('Las nuevas contraseñas no coinciden');
            return;
        }
        
        setIsLoading(true); // Deshabilitamos el botón
        
        try {
            // PETICIÓN A LA API CON TOKEN
            const response = await fetch('http://localhost:3000/api/auth/update-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ currentPassword, newPassword } )
            });

            const data = await response.json();

            if (data.success) {
                toast.success('Contraseña actualizada. Serás desconectado por seguridad.');
                onPasswordChanged(); 
            } else {
                toast.error(data.message || 'Error al actualizar la contraseña');
            }
        } catch (err) {
            console.error("Error al actualizar:", err);
            toast.error('No se pudo conectar con el servidor');
        } finally {
            setIsLoading(false);
        }
    };

    // Variable para saber si el botón de submit debe estar deshabilitado
    const isSubmitDisabled = isLoading || !isPasswordValid || newPassword !== confirmPassword;

    return (
        <div>
            <div className="flex items-center gap-3 mb-6">
                <KeyRound className="w-6 h-6 text-[#02374E]" />
                <h2 className="text-xl font-bold text-gray-800 font-poppins">
                    Cambiar Contraseña
                </h2>
            </div>
            <form onSubmit={handleUpdatePassword} className="space-y-4">
                {/* Contraseña Actual */}
                <PasswordField
                    label="Contraseña Actual"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    autoFocus={true}
                />
                {/* Nueva Contraseña */}
                <PasswordField
                    label="Nueva Contraseña"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                />
                {/* MEDIDOR DE FORTALEZA Solo se muestra si el usuario ha empezado a escribir */}
                {newPassword.length > 0 && (
                    <PasswordStrengthMeter requirements={passwordRequirements} />
                )}
                {/* Confirmar Contraseña */}
                <PasswordField
                    label="Confirmar Contraseña"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                />
                {/* Feedback visual para la confirmación */}
                {newPassword.length > 0 && confirmPassword.length > 0 && (
                    newPassword !== confirmPassword ? (
                        <p className="text-xs text-red-500 mt-1">Las contraseñas no coinciden.</p>
                    ) : (
                        <p className="text-xs text-green-600 mt-1">Las contraseñas coinciden.</p>
                    )
                )}

                <div className="flex justify-end space-x-3 pt-4">
                    <button
                        type="submit"
                        disabled={isSubmitDisabled}
                        className="px-4 py-2 bg-[#02374E] text-white rounded-lg hover:bg-[#078841] transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Actualizando...' : 'Actualizar'}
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
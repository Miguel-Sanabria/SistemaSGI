// src/frontend/pages/PersonalData/components/PasswordStrengthMeter.jsx

import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

// Componente para un solo requisito de la contraseña
const Requirement = ({ label, isMet }) => (
    <li className={`flex items-center transition-colors duration-300 ${isMet ? 'text-green-600' : 'text-gray-500'}`}>
        {isMet ? <CheckCircle2 size={16} className="mr-2" /> : <XCircle size={16} className="mr-2" />}
        <span className="text-sm">{label}</span>
    </li>
);

// Componente principal que muestra todos los requisitos
export default function PasswordStrengthMeter({ requirements }) {
    return (
        <div className="bg-gray-50 p-3 mt-2 rounded-lg border border-gray-200">
            <ul className="space-y-1">
                {requirements.map((req, index) => (
                    <Requirement key={index} label={req.label} isMet={req.isMet} />
                ))}
            </ul>
        </div>
    );
}

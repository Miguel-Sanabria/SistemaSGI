// src/frontend/pages/PersonalData/components/InfoField.jsx

import React from 'react';

export default function InfoField({ icon: Icon, label, value }) {
    return (
        <div className="flex flex-col">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-500 mb-1">
                <Icon size={16} />
                <span>{label}</span>
            </label>
            <p className="text-md font-semibold text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-200">
                {value || 'No disponible'}
            </p>
        </div>
    );
}

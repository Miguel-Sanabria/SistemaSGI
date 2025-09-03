// src/frontend/pages/Inicio/Inicio.jsx

import React from 'react';
import {
    Home,
    Package,
    TrendingUp,
    TrendingDown,
    Database,
    BarChart3,
    Settings,
    Users,
    Bell,
    ChevronDown,
    Factory
} from "lucide-react";

export default function Inicio() {
    const stockData = [
        { producto: 'Cemento Tipo I', stock: 1250, estado: 'Normal', variacion: '+5.2%' },
        { producto: 'Cemento Tipo II', stock: 890, estado: 'Bajo', variacion: '-2.1%' },
        { producto: 'Arena Fina', stock: 2100, estado: 'Alto', variacion: '+12.3%' },
        { producto: 'Grava Gruesa', stock: 750, estado: 'Crítico', variacion: '-8.5%' },
    ];

    const movimientosRecientes = [
        { tipo: 'Entrada', producto: 'Cemento Tipo I', cantidad: 500, fecha: '2025-06-18', hora: '10:30' },
        { tipo: 'Salida', producto: 'Arena Fina', cantidad: 300, fecha: '2025-06-18', hora: '09:15' },
        { tipo: 'Entrada', producto: 'Grava Gruesa', cantidad: 200, fecha: '2025-06-17', hora: '16:45' },
        { tipo: 'Salida', producto: 'Cemento Tipo II', cantidad: 150, fecha: '2025-06-17', hora: '14:20' }
    ];

    return (
        <>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Total Productos</p>
                            <p className="text-2xl font-bold text-gray-900">156</p>
                            <p className="text-sm text-green-600">+12% vs mes anterior</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Package size={24} className="text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Entradas Hoy</p>
                            <p className="text-2xl font-bold text-gray-900">23</p>
                            <p className="text-sm text-green-600">+8.2% vs ayer</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <TrendingUp size={24} className="text-green-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Salidas Hoy</p>
                            <p className="text-2xl font-bold text-gray-900">18</p>
                            <p className="text-sm text-red-600">-5.1% vs ayer</p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                            <TrendingDown size={24} className="text-red-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Silos Activos</p>
                            <p className="text-2xl font-bold text-gray-900">8</p>
                            <p className="text-sm text-blue-600">2 en mantenimiento</p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Factory size={24} className="text-purple-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Stock Status + Recent Movements */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Estado del Stock */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">Estado del Stock</h3>
                        <button className="text-sm text-[#02374E] hover:underline">Ver todo</button>
                    </div>
                    <div className="space-y-4">
                        {stockData.map((item, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900">{item.producto}</p>
                                    <p className="text-sm text-gray-600">{item.stock} unidades</p>
                                </div>
                                <div className="text-right">
                                    <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                                        item.estado === 'Normal'
                                            ? 'bg-green-100 text-green-800'
                                            : item.estado === 'Alto'
                                                ? 'bg-blue-100 text-blue-800'
                                                : item.estado === 'Bajo'
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-red-100 text-red-800'
                                    }`}>
                                        {item.estado}
                                    </span>
                                    <p className="text-sm text-gray-600 mt-1">{item.variacion}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Movimientos Recientes */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">Movimientos Recientes</h3>
                        <button className="text-sm text-[#02374E] hover:underline">Ver todo</button>
                    </div>
                    <div className="space-y-4">
                        {movimientosRecientes.map((mov, index) => (
                            <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                                    mov.tipo === 'Entrada' ? 'bg-green-100' : 'bg-red-100'
                                }`}>
                                    {mov.tipo === 'Entrada' ? (
                                        <TrendingUp size={16} className="text-green-600" />
                                    ) : (
                                        <TrendingDown size={16} className="text-red-600" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-gray-900">{mov.producto}</p>
                                    <p className="text-sm text-gray-600">{mov.tipo} • {mov.cantidad} unidades</p>
                                </div>
                                <div className="text-right text-sm text-gray-600">
                                    <p>{mov.fecha}</p>
                                    <p>{mov.hora}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Acciones Rápidas */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Acciones Rápidas</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#02374E] hover:bg-gray-50 transition-colors">
                        <TrendingUp size={24} className="text-[#02374E] mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-900">Nueva Entrada</p>
                    </button>
                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#02374E] hover:bg-gray-50 transition-colors">
                        <TrendingDown size={24} className="text-[#02374E] mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-900">Nueva Salida</p>
                    </button>
                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#02374E] hover:bg-gray-50 transition-colors">
                        <Package size={24} className="text-[#02374E] mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-900">Nuevo Producto</p>
                    </button>
                    <button className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#02374E] hover:bg-gray-50 transition-colors">
                        <BarChart3 size={24} className="text-[#02374E] mx-auto mb-2" />
                        <p className="text-sm font-medium text-gray-900">Generar Reporte</p>
                    </button>
                </div>
            </div> 

        </>
    );
}
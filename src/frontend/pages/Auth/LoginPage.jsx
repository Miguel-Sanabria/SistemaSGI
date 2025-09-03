// src/frontend/Login/Login.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from '../../context/AuthContext.jsx'; // 1. Importamos el hook useAuth

export default function Login() {
    const navigate = useNavigate();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    // --- ¡NUEVA LÓGICA! ---
    const { login } = useAuth(); // 2. Obtenemos la función login desde nuestro contexto

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 3. Llamamos a la función login del contexto, que ahora contiene toda la lógica.
        const result = await login(username, password);

        if (result.success) {
            // Si el login en el contexto fue exitoso...
            toast.success('¡Bienvenido!', {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "colored",
            });

            // Redirigimos. El AuthContext ya se encargó de guardar el token y el usuario.
            setTimeout(() => {
                navigate('/inicio');
            }, 1000);
        } else {
            // Si el login en el contexto falló, mostramos el mensaje de error que nos devuelve.
            toast.error(result.message || 'Credenciales incorrectas', {
                position: "top-right",
                autoClose: 3000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: "colored",
            });
            setPassword('');
        }
    };

    return (
        <div className="w-screen h-screen bg-[#f4f5f7] flex items-center justify-center p-4">
            <div className="w-full max-w-[1100px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
                {/* Sección izquierda */}
                <div
                    className="relative text-white md:w-1/2 p-8 flex flex-col justify-center items-center"
                    style={{
                        backgroundColor: "#02374E",
                        backgroundImage: "url('/imagenes/fondo_izquierda.png')",
                        backgroundSize: "cover",
                        backgroundRepeat: "no-repeat",
                        backgroundPosition: "center",
                    }}
                >
                    <div className="text-center relative flex flex-col items-center">
                        {/* Texto encima del logo */}
                        <h1 className="text-3xl font-bold mb-5 z-10 relative">Bienvenido</h1>

                        {/* Logo centrado */}
                        <div className="bg-white rounded-full w-20 h-20 flex items-center justify-center z-10 relative mb-4">
                            <img src="/imagenes/SGI.png" alt="Logo" className="w-14 h-14" />
                        </div>

                        {/* Texto de bienvenida */}
                        <p className="text-sm text-white/60 z-10 relative max-w-xs">
                            Sistema de Gestión Integrado para Inventario
                        </p>

                        {/* Pie de página */}
                        <div className="mt-10 text-xs opacity-60 z-10 relative">
                            <p>CASA DEL TECNICO S.A.</p>
                        </div>
                        {/* Capa de oscurecimiento opcional para mejorar contraste */}
                        <div className="absolute inset-0 bg-[#0A3D62]/80 z-0"></div>
                    </div>

                    {/* Capa de oscurecimiento opcional para mejorar contraste */}
                    <div className="absolute inset-0 bg-[#0A3D62]/80 z-0"></div>
                </div>

                {/* Sección derecha - LOGIN */}
                <div className="md:w-1/2 p-8 flex flex-col justify-center">
                    <h2 className="text-2xl font-semibold mb-4 text-[#02374E]">Iniciar Sesión</h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-[#02374E]">Usuario</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Ingrese su usuario"
                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#02374E]"
                                autoFocus
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-[#02374E]">Contraseña</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Ingrese su contraseña"
                                className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#02374E]"
                            />
                        </div>

                        <div className="mt-4">
                            <button
                                type="submit"
                                className="w-full bg-[#02374E] text-white px-6 py-2 rounded-md hover:bg-[#032c3f] transition"
                            >
                                Iniciar Sesión
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Aquí agregamos el ToastContainer */}
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="colored"
            />
        </div>
    );
}
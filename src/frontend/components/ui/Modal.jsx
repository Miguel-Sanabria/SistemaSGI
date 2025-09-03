// src/frontend/components/ui/Modal.jsx

import React from 'react';
import Modal from 'react-modal';

const customStyles = {
    // Estilos para el fondo semitransparente (overlay)
    overlay: {
        backgroundColor: 'rgba(0, 0, 0, 0.6)', // Fondo negro con 60% de opacidad
        zIndex: 1000, // Asegura que esté por encima de otros elementos
    },
    // Estilos para el contenido del modal
    content: {
        top: '50%',
        left: '50%',
        right: 'auto',
        bottom: 'auto',
        transform: 'translate(-50%, -50%)',
        maxWidth: '600px',
        width: '90%',
        padding: '2rem',
        borderRadius: '1rem', // Bordes redondeados
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)', // Sombra sutil
        border: 'none', // Eliminamos el borde por defecto
        background: '#fff', // Fondo blanco
    },
};

// Asegúrate de que el ID coincida con el de tu aplicación
Modal.setAppElement('#root');

export default function ModalComponent({ isOpen, onRequestClose, children }) {
    return (
        <Modal
            isOpen={isOpen}
            onRequestClose={onRequestClose}
            style={customStyles} // Aplicamos los estilos personalizados
            ariaHideApp={false}
        >
            <div className="relative">
                {/* Contenido del modal */}
                <div className="mt-2">
                    {children}
                </div>
            </div>
        </Modal>
    );
}
// src/frontend/components/layout/Layout.jsx

import React, { useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import { useSearch } from '../../context/SearchContext.jsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; 

export default function Layout({ children, activeMenu, title, subtitle }) {
    const { setSearchQuery } = useSearch();

    useEffect(() => {
        setSearchQuery('');
    }, [activeMenu, setSearchQuery]);

    return (
        <div className="flex h-screen bg-gray-50">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Header title={title} subtitle={subtitle} />
                <main className="flex-1 p-6 overflow-auto">
                    <div className="max-w-full w-full mx-auto">
                        {children}
                    </div>
                </main>

                <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    hideProgressBar={false}
                    newestOnTop={false}
                    closeOnClick
                    pauseOnFocusLoss
                    draggable
                    pauseOnHover
                    theme="light"
                />
            </div>
        </div>
    );
}
import React from 'react';
import { useTravelContext } from '../../context/TravelContext';

const Layout = ({ children }) => {
    const { currentMode, dispatch } = useTravelContext();

    const navItems = [
        { id: 'planning', label: '✈️ Planning', path: '/planning' },
        { id: 'companion', label: '🌍 Companion', path: '/companion' },
        { id: 'memory', label: '📒 Memories', path: '/memories' }
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <h1 className="text-2xl font-bold text-blue-600">TravelMind.ai</h1>
                            <span className="ml-2 text-sm text-gray-500">Your AI Travel Companion</span>
                        </div>

                        <nav className="flex space-x-4">
                            {navItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => dispatch({ type: 'SET_MODE', payload: item.id })}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                        currentMode === item.id
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'text-gray-600 hover:text-gray-900'
                                    }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {children}
            </main>
        </div>
    );
};

export default Layout;
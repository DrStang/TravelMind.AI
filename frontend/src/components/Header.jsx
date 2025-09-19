// components/Header.jsx - Navigation Header
import React from 'react';
import { useTravelContext } from '../context/TravelContext';

const Header = () => {
    const { currentMode, setMode } = useTravelContext();

    const navItems = [
        { id: 'planning', label: '✈️ Planning', description: 'Plan your trip' },
        { id: 'companion', label: '🌍 Companion', description: 'Live travel assistant' },
        { id: 'memory', label: '📒 Memories', description: 'Your travel stories' }
    ];

    return (
        <header className="bg-white shadow-sm border-b sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <div className="flex items-center">
                        <div className="flex-shrink-0">
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                TravelMind.ai
                            </h1>
                        </div>
                        <div className="hidden md:block ml-3">
                            <span className="text-sm text-gray-500">Your AI Travel Companion</span>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex space-x-1">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setMode(item.id)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                    currentMode === item.id
                                        ? 'bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700 shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                                title={item.description}
                            >
                                <span className="hidden sm:inline">{item.label}</span>
                                <span className="sm:hidden">{item.label.split(' ')[0]}</span>
                            </button>
                        ))}
                    </nav>
                </div>
            </div>
        </header>
    );
};

export default Header;
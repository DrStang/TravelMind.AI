// App.jsx - Main Application Component
import React, { useState, useEffect } from 'react';
import { MessageCircle, X } from 'lucide-react';
import Header from './components/Header';
import PlanningMode from './components/PlanningMode';
import CompanionMode from './components/CompanionMode';
import MemoryMode from './components/MemoryMode';
import AIChat from './components/AIChat';
import { TravelProvider, useTravelContext } from './context/TravelContext';
import './styles/globals.css';

const AppContent = () => {
    const { currentMode, chatOpen, setChatOpen } = useTravelContext();

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {currentMode === 'planning' && <PlanningMode />}
                {currentMode === 'companion' && <CompanionMode />}
                {currentMode === 'memory' && <MemoryMode />}
            </main>

            {/* Floating AI Chat Button */}
            <button
                onClick={() => setChatOpen(!chatOpen)}
                className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50"
                aria-label="Open AI Chat"
            >
                <MessageCircle className="w-6 h-6" />
            </button>

            {/* AI Chat Modal */}
            {chatOpen && <AIChat />}
        </div>
    );
};

const App = () => {
    return (
        <TravelProvider>
            <AppContent />
        </TravelProvider>
    );
};

export default App;
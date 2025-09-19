import React from 'react';
import { useTravelContext } from '../context/TravelContext';

const DashboardPage = () => {
    const { user, tripData } = useTravelContext();

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
                <h1 className="text-3xl font-bold mb-2">Welcome back, {user.name}! 👋</h1>
                <p className="text-blue-100">Your AI travel companion is ready to help</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">✈️ Current Trip</h2>
                    <p className="text-gray-600">Destination: {tripData.destination}</p>
                    <p className="text-gray-600">Duration: {tripData.duration}</p>
                    <p className="text-gray-600">Budget: ${tripData.budget}</p>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">📊 Travel Stats</h2>
                    <p className="text-gray-600">Countries Visited: 12</p>
                    <p className="text-gray-600">Cities Explored: 45</p>
                    <p className="text-gray-600">Memories Created: 127</p>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h2 className="text-xl font-semibold mb-4">🎯 Quick Actions</h2>
                    <button className="w-full bg-blue-600 text-white py-2 rounded-lg mb-2 hover:bg-blue-700">
                        Plan New Trip
                    </button>
                    <button className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700">
                        Add Memory
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
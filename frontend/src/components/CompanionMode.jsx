// components/CompanionMode.jsx - Live Travel Assistant
import React, { useState, useEffect } from 'react';
import {
    Navigation, Clock, MapPin, Thermometer, CloudRain, Sun,
    Utensils, Camera, Palette, Star, Navigation2, Phone,
    AlertTriangle, CheckCircle, Bell, Volume2
} from 'lucide-react';
import { useTravelContext } from '../context/TravelContext';

const CompanionMode = () => {
    const {
        currentLocation,
        weather,
        notifications,
        dismissNotification,
        addNotification,
        updateWeather
    } = useTravelContext();

    const [currentTime, setCurrentTime] = useState(new Date());
    const [liveLocation, setLiveLocation] = useState('Sagrada Familia');
    const [nearbyPlaces, setNearbyPlaces] = useState([
        {
            id: 1,
            name: 'Casa Mono Tapas',
            type: 'restaurant',
            distance: '7 min walk',
            rating: 4.8,
            status: 'open',
            specialNote: 'Happy hour until 6 PM'
        },
        {
            id: 2,
            name: 'Picasso Museum',
            type: 'museum',
            distance: '12 min walk',
            rating: 4.6,
            status: 'open',
            specialNote: 'Open until 7 PM'
        },
        {
            id: 3,
            name: 'Gothic Quarter Viewpoint',
            type: 'attraction',
            distance: '5 min walk',
            rating: 4.9,
            status: 'always open',
            specialNote: 'Perfect for sunset photos'
        }
    ]);

    const [todaysSchedule] = useState([
        {
            time: '2:00 PM',
            activity: 'Sagrada Familia',
            status: 'current',
            duration: '2 hours',
            notes: 'Audio guide included'
        },
        {
            time: '4:30 PM',
            activity: 'Park Güell',
            status: 'next',
            duration: '1.5 hours',
            notes: 'Timed entry ticket'
        },
        {
            time: '7:00 PM',
            activity: 'Dinner at El Xampanyet',
            status: 'upcoming',
            duration: '2 hours',
            notes: 'Reservation confirmed'
        }
    ]);

    // Update time every minute
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 60000);
        return () => clearInterval(timer);
    }, []);

    const WeatherIcon = ({ condition, size = 'w-6 h-6' }) => {
        return condition === 'sunny' ?
            <Sun className={`${size} text-yellow-500`} /> :
            <CloudRain className={`${size} text-blue-500`} />;
    };

    const PlaceTypeIcon = ({ type }) => {
        const iconProps = "w-5 h-5 mr-3";
        switch (type) {
            case 'restaurant': return <Utensils className={`${iconProps} text-orange-500`} />;
            case 'museum': return <Palette className={`${iconProps} text-purple-500`} />;
            case 'attraction': return <Camera className={`${iconProps} text-green-500`} />;
            default: return <MapPin className={`${iconProps} text-gray-500`} />;
        }
    };

    const handleEmergencyAction = (type) => {
        switch (type) {
            case 'weather':
                addNotification({
                    type: 'info',
                    title: 'Alternative Suggestions',
                    message: 'I found 3 indoor activities near you. MACBA Museum is highly rated!',
                    priority: 'medium'
                });
                break;
            case 'translate':
                addNotification({
                    type: 'success',
                    title: 'Camera Translation Ready',
                    message: 'Point your camera at any text for instant translation.',
                    priority: 'low'
                });
                break;
            case 'emergency':
                addNotification({
                    type: 'urgent',
                    title: 'Emergency Contacts',
                    message: 'Spain Emergency: 112 | Tourist Police: 902 102 112',
                    priority: 'high'
                });
                break;
        }
    };

    return (
        <div className="space-y-6">
            {/* Current Status Header */}
            <div className="bg-gradient-to-r from-green-500 to-teal-600 rounded-xl p-6 text-white">
                <div className="flex justify-between items-start">
                    <div className="flex-1">
                        <h2 className="text-2xl font-bold mb-1">🌍 You're in {currentLocation}</h2>
                        <p className="text-green-100 mb-2">Currently at: {liveLocation}</p>
                        <p className="text-sm text-green-200">
                            {currentTime.toLocaleDateString()} • {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="flex items-center justify-end mb-2">
                            <WeatherIcon condition={weather.condition} />
                            <span className="text-2xl font-bold ml-2">{weather.temp}°C</span>
                        </div>
                        <p className="text-sm text-green-200">Perfect for exploring!</p>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2 mt-4">
                    <button
                        onClick={() => handleEmergencyAction('translate')}
                        className="bg-white/20 backdrop-blur px-3 py-1 rounded-lg text-sm hover:bg-white/30 transition-colors"
                    >
                        📱 Translate
                    </button>
                    <button className="bg-white/20 backdrop-blur px-3 py-1 rounded-lg text-sm hover:bg-white/30 transition-colors">
                        📍 Share Location
                    </button>
                    <button
                        onClick={() => handleEmergencyAction('emergency')}
                        className="bg-white/20 backdrop-blur px-3 py-1 rounded-lg text-sm hover:bg-white/30 transition-colors"
                    >
                        🆘 Emergency
                    </button>
                </div>
            </div>

            {/* Notifications */}
            {notifications.length > 0 && (
                <div className="space-y-2">
                    {notifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={`p-4 rounded-lg border-l-4 ${
                                notification.priority === 'high' ? 'bg-red-50 border-red-400' :
                                    notification.priority === 'medium' ? 'bg-yellow-50 border-yellow-400' :
                                        'bg-blue-50 border-blue-400'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <AlertTriangle className={`w-5 h-5 mr-3 ${
                                        notification.priority === 'high' ? 'text-red-500' :
                                            notification.priority === 'medium' ? 'text-yellow-500' :
                                                'text-blue-500'
                                    }`} />
                                    <div>
                                        <p className="font-medium">{notification.title}</p>
                                        <p className="text-sm text-gray-600">{notification.message}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {notification.type === 'weather' && (
                                        <button
                                            onClick={() => handleEmergencyAction('weather')}
                                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                                        >
                                            View Options
                                        </button>
                                    )}
                                    <button
                                        onClick={() => dismissNotification(notification.id)}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Nearby Suggestions */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-bold mb-4 flex items-center">
                        <Navigation className="w-5 h-5 mr-2 text-blue-600" />
                        Nearby Suggestions
                    </h3>
                    <div className="space-y-3">
                        {nearbyPlaces.map((place) => (
                            <div key={place.id} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors group">
                                <PlaceTypeIcon type={place.type} />
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <p className="font-medium">{place.name}</p>
                                        <span className="text-xs text-gray-500 group-hover:text-gray-700">
                      {place.distance}
                    </span>
                                    </div>
                                    <div className="flex items-center mt-1">
                                        <Star className="w-4 h-4 text-yellow-400 mr-1" />
                                        <span className="text-sm text-gray-600 mr-2">{place.rating}</span>
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                                            place.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                                        }`}>
                      {place.status}
                    </span>
                                    </div>
                                    {place.specialNote && (
                                        <p className="text-xs text-blue-600 mt-1">{place.specialNote}</p>
                                    )}
                                </div>
                                <Navigation2 className="w-4 h-4 text-gray-400 group-hover:text-blue-600 ml-2" />
                            </div>
                        ))}
                    </div>

                    <button className="w-full mt-4 bg-blue-50 text-blue-600 py-2 rounded-lg hover:bg-blue-100 transition-colors">
                        Find More Places
                    </button>
                </div>

                {/* Today's Schedule */}
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <h3 className="text-lg font-bold mb-4 flex items-center">
                        <Clock className="w-5 h-5 mr-2 text-green-600" />
                        Today's Schedule
                    </h3>
                    <div className="space-y-3">
                        {todaysSchedule.map((item, idx) => (
                            <div key={idx} className={`flex items-center p-3 rounded-lg border ${
                                item.status === 'current' ? 'bg-green-50 border-green-200' :
                                    item.status === 'next' ? 'bg-blue-50 border-blue-200' :
                                        'bg-gray-50 border-gray-200'
                            }`}>
                                <div className={`w-3 h-3 rounded-full mr-3 ${
                                    item.status === 'current' ? 'bg-green-500 animate-pulse' :
                                        item.status === 'next' ? 'bg-blue-500' :
                                            'bg-gray-400'
                                }`}></div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <p className="font-medium">{item.time} - {item.activity}</p>
                                        <span className="text-xs text-gray-500">{item.duration}</span>
                                    </div>
                                    <p className={`text-sm mt-1 ${
                                        item.status === 'current' ? 'text-green-600' :
                                            item.status === 'next' ? 'text-blue-600' :
                                                'text-gray-600'
                                    }`}>
                                        {item.status === 'current' ? 'Current activity' :
                                            item.status === 'next' ? 'Next up' : 'Upcoming'}
                                    </p>
                                    {item.notes && (
                                        <p className="text-xs text-gray-500 mt-1">{item.notes}</p>
                                    )}
                                </div>
                                {item.status === 'current' && (
                                    <CheckCircle className="w-4 h-4 text-green-500 ml-2" />
                                )}
                            </div>
                        ))}
                    </div>

                    <button className="w-full mt-4 bg-green-50 text-green-600 py-2 rounded-lg hover:bg-green-100 transition-colors">
                        Modify Schedule
                    </button>
                </div>
            </div>

            {/* Quick Assistant Tools */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-bold mb-4">🛠️ Quick Tools</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <Camera className="w-8 h-8 text-blue-600 mb-2" />
                        <span className="text-sm font-medium">Photo ID</span>
                        <span className="text-xs text-gray-500">Identify landmarks</span>
                    </button>
                    <button
                        onClick={() => handleEmergencyAction('translate')}
                        className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <Volume2 className="w-8 h-8 text-green-600 mb-2" />
                        <span className="text-sm font-medium">Live Translate</span>
                        <span className="text-xs text-gray-500">Voice & camera</span>
                    </button>
                    <button className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <Navigation2 className="w-8 h-8 text-purple-600 mb-2" />
                        <span className="text-sm font-medium">Navigation</span>
                        <span className="text-xs text-gray-500">Turn-by-turn</span>
                    </button>
                    <button
                        onClick={() => handleEmergencyAction('emergency')}
                        className="flex flex-col items-center p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <Phone className="w-8 h-8 text-red-600 mb-2" />
                        <span className="text-sm font-medium">Emergency</span>
                        <span className="text-xs text-gray-500">Local contacts</span>
                    </button>
                </div>
            </div>

            {/* Real-time Insights */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
                <h3 className="text-lg font-bold mb-3">💡 Smart Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <h4 className="font-medium mb-2">⏰ Optimal Timing</h4>
                        <p className="text-sm text-indigo-100">
                            Visit Park Güell now to avoid crowds. Peak time is 5-7 PM.
                        </p>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <h4 className="font-medium mb-2">💰 Money Saving</h4>
                        <p className="text-sm text-indigo-100">
                            Happy hour at nearby bars until 6 PM. Save 30% on drinks!
                        </p>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <h4 className="font-medium mb-2">📸 Photo Opportunity</h4>
                        <p className="text-sm text-indigo-100">
                            Golden hour starts at 6:30 PM. Perfect for Sagrada Familia shots!
                        </p>
                    </div>
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <h4 className="font-medium mb-2">🍽️ Local Tip</h4>
                        <p className="text-sm text-indigo-100">
                            Try "pan con tomate" - it's a Catalan specialty and breakfast staple!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompanionMode;
// components/PlanningMode.jsx - Trip Planning Interface
import React, { useState } from 'react';
import { Hotel, Utensils, Calendar, MapPin, DollarSign, Users, Clock, Star, ExternalLink } from 'lucide-react';
import { useTravelContext } from '../context/TravelContext';
import BookingModal from './BookingModal';

const PlanningMode = () => {
    const { tripData, updateTripData, addNotification } = useTravelContext();
    const [bookingModal, setBookingModal] = useState({ open: false, type: null, data: null });
    const [planningStep, setPlanningStep] = useState('overview'); // overview, customize, book

    const handleInputChange = (field, value) => {
        updateTripData({ [field]: value });
    };

    const handleGenerateTrip = () => {
        addNotification({
            type: 'success',
            title: 'Trip Generated!',
            message: `Your ${tripData.duration} itinerary for ${tripData.destination} is ready!`,
            priority: 'high'
        });
    };

    const handleBooking = (type, data) => {
        setBookingModal({ open: true, type, data });
    };

    const PreferenceSlider = ({ label, value, onChange, min = 0, max = 100 }) => (
        <div className="space-y-2">
            <div className="flex justify-between">
                <label className="text-sm font-medium text-gray-700">{label}</label>
                <span className="text-sm text-gray-500">{value}%</span>
            </div>
            <input
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={(e) => onChange(parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
        </div>
    );

    const ItineraryDay = ({ day, isExpanded = false }) => (
        <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-center mb-3">
                <div>
                    <h4 className="font-semibold text-lg flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-blue-600" />
                        Day {day.day}: {day.title}
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">
                        {day.activities.length} activities planned
                    </p>
                </div>
                <div className="text-right">
                    <span className="text-lg font-bold text-green-600">${day.budget}</span>
                    <p className="text-xs text-gray-500">daily budget</p>
                </div>
            </div>

            <div className="space-y-2 mb-4">
                {day.activities.map((activity, idx) => (
                    <div key={idx} className="flex items-center p-2 bg-gray-50 rounded-lg">
                        <Clock className="w-4 h-4 text-gray-400 mr-2" />
                        <span className="text-sm">{activity}</span>
                        {day.bookings && Object.keys(day.bookings).length > 0 && (
                            <span className="ml-auto text-xs text-green-600 font-medium">
                ✓ Booked
              </span>
                        )}
                    </div>
                ))}
            </div>

            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => handleBooking('hotel', { day: day.day, type: 'hotel' })}
                    className="flex items-center px-3 py-1 text-sm border border-blue-200 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                >
                    <Hotel className="w-4 h-4 mr-1" />
                    Book Hotel
                </button>
                <button
                    onClick={() => handleBooking('restaurant', { day: day.day, type: 'restaurant' })}
                    className="flex items-center px-3 py-1 text-sm border border-green-200 text-green-600 rounded-lg hover:bg-green-50 transition-colors"
                >
                    <Utensils className="w-4 h-4 mr-1" />
                    Reserve Table
                </button>
                <button className="flex items-center px-3 py-1 text-sm border border-purple-200 text-purple-600 rounded-lg hover:bg-purple-50 transition-colors">
                    <MapPin className="w-4 h-4 mr-1" />
                    View Map
                </button>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
                <h2 className="text-3xl font-bold mb-2">✈️ Plan Your Perfect Trip</h2>
                <p className="text-blue-100 mb-6">AI-powered itinerary building with smart recommendations</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <label className="block text-sm font-medium mb-2">
                            <MapPin className="w-4 h-4 inline mr-1" />
                            Destination
                        </label>
                        <input
                            type="text"
                            value={tripData.destination}
                            onChange={(e) => handleInputChange('destination', e.target.value)}
                            className="w-full p-2 rounded bg-white/20 border border-white/30 placeholder-white/70 text-white"
                            placeholder="Where to?"
                        />
                    </div>

                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <label className="block text-sm font-medium mb-2">
                            <Calendar className="w-4 h-4 inline mr-1" />
                            Duration
                        </label>
                        <select
                            value={tripData.duration}
                            onChange={(e) => handleInputChange('duration', e.target.value)}
                            className="w-full p-2 rounded bg-white/20 border border-white/30 text-white"
                        >
                            <option value="3 days" className="text-black">3 days</option>
                            <option value="5 days" className="text-black">5 days</option>
                            <option value="7 days" className="text-black">7 days</option>
                            <option value="10 days" className="text-black">10 days</option>
                        </select>
                    </div>

                    <div className="bg-white/20 backdrop-blur rounded-lg p-4">
                        <label className="block text-sm font-medium mb-2">
                            <Users className="w-4 h-4 inline mr-1" />
                            Travelers
                        </label>
                        <select className="w-full p-2 rounded bg-white/20 border border-white/30 text-white">
                            <option value="1" className="text-black">Solo (1)</option>
                            <option value="2" className="text-black">Couple (2)</option>
                            <option value="4" className="text-black">Family (4)</option>
                            <option value="6" className="text-black">Group (6+)</option>
                        </select>
                    </div>
                </div>

                <div className="mt-4">
                    <label className="block text-sm font-medium mb-2">
                        <DollarSign className="w-4 h-4 inline mr-1" />
                        Budget: ${tripData.budget}
                    </label>
                    <input
                        type="range"
                        min="500"
                        max="5000"
                        step="100"
                        value={tripData.budget}
                        onChange={(e) => handleInputChange('budget', parseInt(e.target.value))}
                        className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs mt-1 opacity-80">
                        <span>Budget</span>
                        <span>Luxury</span>
                    </div>
                </div>

                <button
                    onClick={handleGenerateTrip}
                    className="mt-6 bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors shadow-md"
                >
                    🚀 Generate AI Trip Plan
                </button>
            </div>

            {/* Preferences Section */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-xl font-bold mb-4">🎯 Customize Your Preferences</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <PreferenceSlider label="Adventure Level" value={70} onChange={() => {}} />
                        <PreferenceSlider label="Cultural Focus" value={85} onChange={() => {}} />
                        <PreferenceSlider label="Food Priority" value={90} onChange={() => {}} />
                        <PreferenceSlider label="Budget Consciousness" value={60} onChange={() => {}} />
                    </div>
                    <div className="space-y-4">
                        <PreferenceSlider label="Walking Distance" value={75} onChange={() => {}} />
                        <PreferenceSlider label="Photo Opportunities" value={80} onChange={() => {}} />
                        <PreferenceSlider label="Local Experiences" value={95} onChange={() => {}} />
                        <PreferenceSlider label="Flexibility" value={65} onChange={() => {}} />
                    </div>
                </div>
            </div>

            {/* Itinerary Section */}
            <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">📅 Your {tripData.duration} Itinerary</h3>
                    <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Total Budget:</span>
                        <span className="text-xl font-bold text-green-600">
              ${tripData.itinerary.reduce((sum, day) => sum + day.budget, 0)}
            </span>
                    </div>
                </div>

                <div className="space-y-4">
                    {tripData.itinerary.map((day) => (
                        <ItineraryDay key={day.day} day={day} />
                    ))}
                </div>

                <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
                    <h4 className="font-semibold text-green-800 mb-2">🎉 Ready to Book?</h4>
                    <p className="text-sm text-green-700 mb-3">
                        Your itinerary is optimized for your preferences and budget. Start booking to lock in the best rates!
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors">
                            Book All Hotels
                        </button>
                        <button className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors">
                            Reserve Restaurants
                        </button>
                        <button className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors">
                            Book Activities
                        </button>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center">
                        <MapPin className="w-5 h-5 text-blue-600 mr-2" />
                        <div>
                            <p className="text-2xl font-bold">23</p>
                            <p className="text-sm text-gray-600">Places to Visit</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center">
                        <Utensils className="w-5 h-5 text-green-600 mr-2" />
                        <div>
                            <p className="text-2xl font-bold">8</p>
                            <p className="text-sm text-gray-600">Restaurant Picks</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center">
                        <Star className="w-5 h-5 text-yellow-600 mr-2" />
                        <div>
                            <p className="text-2xl font-bold">4.7</p>
                            <p className="text-sm text-gray-600">Avg Rating</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg p-4 shadow-sm border">
                    <div className="flex items-center">
                        <Clock className="w-5 h-5 text-purple-600 mr-2" />
                        <div>
                            <p className="text-2xl font-bold">32</p>
                            <p className="text-sm text-gray-600">Hours Planned</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Booking Modal */}
            {bookingModal.open && (
                <BookingModal
                    isOpen={bookingModal.open}
                    type={bookingModal.type}
                    data={bookingModal.data}
                    onClose={() => setBookingModal({ open: false, type: null, data: null })}
                />
            )}
        </div>
    );
};

export default PlanningMode;
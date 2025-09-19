// components/BookingModal.jsx - Booking Interface Modal
import React, { useState } from 'react';
import { X, Calendar, Clock, Users, Star, ExternalLink, CreditCard, Check } from 'lucide-react';
import { useTravelContext } from '../context/TravelContext';

const BookingModal = ({ isOpen, type, data, onClose }) => {
    const { updateBooking, addNotification } = useTravelContext();
    const [selectedOption, setSelectedOption] = useState(null);
    const [bookingStep, setBookingStep] = useState('select'); // select, details, payment, confirm
    const [bookingDetails, setBookingDetails] = useState({
        date: '',
        time: '',
        guests: 2,
        specialRequests: ''
    });

    if (!isOpen) return null;

    const bookingOptions = {
        hotel: [
            {
                id: 1,
                name: 'Hotel Barcelona Center',
                rating: 4.2,
                price: 95,
                image: '🏨',
                amenities: ['Free WiFi', 'Breakfast', 'AC', 'Central Location'],
                description: 'Modern hotel in the heart of Barcelona, walking distance to major attractions.'
            },
            {
                id: 2,
                name: 'Casa Sagrada Familia',
                rating: 4.6,
                price: 120,
                image: '🏛️',
                amenities: ['Boutique Style', 'Rooftop Terrace', 'Free WiFi', 'Near Sagrada Familia'],
                description: 'Boutique hotel with stunning views of Gaudí\'s masterpiece.'
            },
            {
                id: 3,
                name: 'Generator Barcelona',
                rating: 4.1,
                price: 45,
                image: '🎒',
                amenities: ['Hostel', 'Social Areas', 'Bar', 'Budget Friendly'],
                description: 'Modern hostel perfect for budget travelers and solo adventurers.'
            }
        ],
        restaurant: [
            {
                id: 1,
                name: 'Casa Mono Tapas',
                rating: 4.8,
                price: 35,
                image: '🍽️',
                cuisine: 'Traditional Tapas',
                specialties: ['Patatas Bravas', 'Jamón Ibérico', 'Sangria'],
                description: 'Authentic tapas bar loved by locals, perfect for experiencing Barcelona\'s food culture.'
            },
            {
                id: 2,
                name: 'El Xampanyet',
                rating: 4.7,
                price: 45,
                image: '🥂',
                cuisine: 'Catalan Traditional',
                specialties: ['Cava', 'Anchovies', 'Traditional Tapas'],
                description: 'Historic tavern serving traditional Catalan dishes since 1929.'
            },
            {
                id: 3,
                name: 'Disfrutar',
                rating: 4.9,
                price: 180,
                image: '⭐',
                cuisine: 'Modern Creative',
                specialties: ['Tasting Menu', 'Molecular Gastronomy', 'Wine Pairing'],
                description: 'Michelin-starred restaurant offering innovative Mediterranean cuisine.'
            }
        ],
        activity: [
            {
                id: 1,
                name: 'Sagrada Familia Tour',
                rating: 4.7,
                price: 25,
                image: '⛪',
                duration: '2 hours',
                includes: ['Audio Guide', 'Skip the Line', 'Tower Access'],
                description: 'Complete tour of Gaudí\'s unfinished masterpiece with expert commentary.'
            },
            {
                id: 2,
                name: 'Gothic Quarter Walking Tour',
                rating: 4.5,
                price: 20,
                image: '🏰',
                duration: '2.5 hours',
                includes: ['Local Guide', 'Historical Stories', 'Hidden Gems'],
                description: 'Discover the secrets of Barcelona\'s medieval quarter with a local expert.'
            },
            {
                id: 3,
                name: 'Flamenco Show & Dinner',
                rating: 4.6,
                price: 65,
                image: '💃',
                duration: '3 hours',
                includes: ['Dinner', 'Drinks', 'Authentic Show', 'Central Location'],
                description: 'Traditional flamenco performance with authentic Spanish dinner.'
            }
        ]
    };

    const currentOptions = bookingOptions[type] || [];

    const handleBooking = () => {
        if (!selectedOption) return;

        // Simulate booking process
        setBookingStep('confirm');

        setTimeout(() => {
            updateBooking({
                day: data.day,
                booking: {
                    [type]: {
                        name: selectedOption.name,
                        status: 'confirmed',
                        price: selectedOption.price,
                        ...bookingDetails
                    }
                }
            });

            addNotification({
                type: 'success',
                title: 'Booking Confirmed!',
                message: `Your ${type} at ${selectedOption.name} has been booked successfully.`,
                priority: 'high'
            });

            onClose();
        }, 2000);
    };

    const BookingSteps = () => {
        switch (bookingStep) {
            case 'select':
                return (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Choose Your {type.charAt(0).toUpperCase() + type.slice(1)}</h3>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            {currentOptions.map((option) => (
                                <div
                                    key={option.id}
                                    onClick={() => setSelectedOption(option)}
                                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                                        selectedOption?.id === option.id
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                >
                                    <div className="flex items-start space-x-3">
                                        <div className="text-2xl">{option.image}</div>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between">
                                                <h4 className="font-medium">{option.name}</h4>
                                                <div className="flex items-center">
                                                    <Star className="w-4 h-4 text-yellow-400 mr-1" />
                                                    <span className="text-sm">{option.rating}</span>
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                                            {option.amenities && (
                                                <div className="flex flex-wrap gap-1 mt-2">
                                                    {option.amenities.slice(0, 3).map((amenity, idx) => (
                                                        <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                              {amenity}
                            </span>
                                                    ))}
                                                </div>
                                            )}
                                            {option.specialties && (
                                                <div className="flex flex-wrap gap-1 mt-2">
                                                    {option.specialties.slice(0, 3).map((specialty, idx) => (
                                                        <span key={idx} className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded">
                              {specialty}
                            </span>
                                                    ))}
                                                </div>
                                            )}
                                            {option.includes && (
                                                <div className="flex flex-wrap gap-1 mt-2">
                                                    {option.includes.slice(0, 3).map((include, idx) => (
                                                        <span key={idx} className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                              {include}
                            </span>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between mt-3">
                        <span className="text-lg font-bold text-green-600">
                          €{option.price}{type === 'hotel' ? '/night' : type === 'restaurant' ? '/person' : ''}
                        </span>
                                                {option.duration && (
                                                    <span className="text-sm text-gray-500">{option.duration}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'details':
                return (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Booking Details</h3>
                        <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex items-center space-x-3 mb-3">
                                <div className="text-2xl">{selectedOption.image}</div>
                                <div>
                                    <h4 className="font-medium">{selectedOption.name}</h4>
                                    <p className="text-sm text-gray-600">€{selectedOption.price}{type === 'hotel' ? '/night' : ''}</p>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input
                                    type="date"
                                    value={bookingDetails.date}
                                    onChange={(e) => setBookingDetails({...bookingDetails, date: e.target.value})}
                                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            {type === 'restaurant' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                                    <select
                                        value={bookingDetails.time}
                                        onChange={(e) => setBookingDetails({...bookingDetails, time: e.target.value})}
                                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    >
                                        <option value="">Select time</option>
                                        <option value="19:00">7:00 PM</option>
                                        <option value="19:30">7:30 PM</option>
                                        <option value="20:00">8:00 PM</option>
                                        <option value="20:30">8:30 PM</option>
                                        <option value="21:00">9:00 PM</option>
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {type === 'hotel' ? 'Guests' : 'People'}
                                </label>
                                <select
                                    value={bookingDetails.guests}
                                    onChange={(e) => setBookingDetails({...bookingDetails, guests: parseInt(e.target.value)})}
                                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    {[1,2,3,4,5,6].map(num => (
                                        <option key={num} value={num}>{num}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
                            <textarea
                                value={bookingDetails.specialRequests}
                                onChange={(e) => setBookingDetails({...bookingDetails, specialRequests: e.target.value})}
                                placeholder="Any special requirements or requests..."
                                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                rows="3"
                            />
                        </div>
                    </div>
                );

            case 'payment':
                return (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Payment Information</h3>
                        <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex justify-between items-center mb-2">
                                <span>{selectedOption.name}</span>
                                <span>€{selectedOption.price}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm text-gray-600">
                                <span>{bookingDetails.guests} {type === 'hotel' ? 'guests' : 'people'}</span>
                                <span>Total: €{selectedOption.price * (type === 'restaurant' ? bookingDetails.guests : 1)}</span>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                                <input
                                    type="text"
                                    placeholder="1234 5678 9012 3456"
                                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                                    <input
                                        type="text"
                                        placeholder="MM/YY"
                                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                                    <input
                                        type="text"
                                        placeholder="123"
                                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                );

            case 'confirm':
                return (
                    <div className="text-center space-y-4">
                        <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
                        <h3 className="text-lg font-semibold">Processing Your Booking...</h3>
                        <p className="text-gray-600">Please wait while we confirm your reservation.</p>
                    </div>
                );

            default:
                return null;
        }
    };

    const getNextButtonText = () => {
        switch (bookingStep) {
            case 'select': return 'Continue';
            case 'details': return 'Proceed to Payment';
            case 'payment': return 'Book Now';
            default: return 'Next';
        }
    };

    const canProceed = () => {
        switch (bookingStep) {
            case 'select': return selectedOption !== null;
            case 'details': return bookingDetails.date && (type !== 'restaurant' || bookingDetails.time);
            case 'payment': return true; // In real app, validate payment fields
            default: return false;
        }
    };

    const handleNext = () => {
        switch (bookingStep) {
            case 'select':
                setBookingStep('details');
                break;
            case 'details':
                setBookingStep('payment');
                break;
            case 'payment':
                handleBooking();
                break;
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-xl font-bold capitalize">Book {type}</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Progress Steps */}
                {bookingStep !== 'confirm' && (
                    <div className="px-6 py-4 border-b">
                        <div className="flex items-center justify-between text-xs">
                            {['Select', 'Details', 'Payment'].map((step, index) => {
                                const stepNames = ['select', 'details', 'payment'];
                                const currentIndex = stepNames.indexOf(bookingStep);
                                const isActive = index <= currentIndex;

                                return (
                                    <div key={step} className="flex items-center">
                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                            isActive ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-400'
                                        }`}>
                                            {index < currentIndex ? <Check className="w-3 h-3" /> : index + 1}
                                        </div>
                                        <span className={`ml-2 ${isActive ? 'text-blue-600' : 'text-gray-400'}`}>
                      {step}
                    </span>
                                        {index < 2 && <div className="w-8 h-px bg-gray-200 mx-4"></div>}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Content */}
                <div className="p-6">
                    <BookingSteps />
                </div>

                {/* Footer */}
                {bookingStep !== 'confirm' && (
                    <div className="flex items-center justify-between p-6 border-t bg-gray-50 rounded-b-xl">
                        <button
                            onClick={() => {
                                if (bookingStep === 'select') {
                                    onClose();
                                } else {
                                    const steps = ['select', 'details', 'payment'];
                                    const currentIndex = steps.indexOf(bookingStep);
                                    setBookingStep(steps[currentIndex - 1]);
                                }
                            }}
                            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                        >
                            {bookingStep === 'select' ? 'Cancel' : 'Back'}
                        </button>

                        <button
                            onClick={handleNext}
                            disabled={!canProceed()}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                        >
                            {bookingStep === 'payment' && <CreditCard className="w-4 h-4 mr-2" />}
                            {getNextButtonText()}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BookingModal;
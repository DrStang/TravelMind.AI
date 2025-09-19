// context/TravelContext.jsx - Global State Management
import React, { createContext, useContext, useReducer, useEffect } from 'react';

const TravelContext = createContext();

// Initial state
const initialState = {
    currentMode: 'planning',
    chatOpen: false,
    currentLocation: 'Barcelona, Spain',
    weather: { temp: 22, condition: 'sunny' },
    messages: [],
    user: {
        name: 'Dan',
        preferences: ['food', 'art', 'culture'],
        budget: 1200
    },
    tripData: {
        destination: 'Barcelona, Spain',
        duration: '5 days',
        budget: 1200,
        preferences: ['food', 'art', 'culture'],
        itinerary: [
            {
                day: 1,
                title: 'Arrival & Gothic Quarter',
                activities: ['Check-in Hotel', 'Gothic Quarter Walk', 'Tapas Tour'],
                budget: 180,
                bookings: {
                    hotel: { name: 'Hotel Barcelona Center', status: 'confirmed' },
                    restaurant: { name: 'Bar del Pla', time: '8:00 PM', status: 'confirmed' }
                }
            },
            {
                day: 2,
                title: 'Gaudí & Park Güell',
                activities: ['Sagrada Familia', 'Park Güell', 'Casa Batlló'],
                budget: 120,
                bookings: {
                    tickets: { name: 'Sagrada Familia', time: '10:00 AM', status: 'confirmed' }
                }
            },
            {
                day: 3,
                title: 'Museums & Beach',
                activities: ['Picasso Museum', 'Barceloneta Beach', 'Seafood Dinner'],
                budget: 160,
                bookings: {
                    museum: { name: 'Picasso Museum', time: '2:00 PM', status: 'confirmed' }
                }
            },
            {
                day: 4,
                title: 'Food Markets & Montjuïc',
                activities: ['La Boquería Market', 'Montjuïc Castle', 'Flamenco Show'],
                budget: 200,
                bookings: {
                    show: { name: 'Tablao Flamenco', time: '9:30 PM', status: 'confirmed' }
                }
            },
            {
                day: 5,
                title: 'Last Day Shopping',
                activities: ['El Born District', 'Shopping', 'Farewell Dinner'],
                budget: 150,
                bookings: {
                    restaurant: { name: 'Disfrutar', time: '7:30 PM', status: 'pending' }
                }
            }
        ]
    },
    memories: [
        {
            id: 1,
            location: 'Sagrada Familia',
            photo: '📸',
            note: 'Absolutely breathtaking architecture',
            time: '10:30 AM',
            date: '2024-03-15',
            coordinates: { lat: 41.4036, lng: 2.1744 }
        },
        {
            id: 2,
            location: 'La Boquería Market',
            photo: '🥘',
            note: 'Best jamón ibérico ever!',
            time: '1:15 PM',
            date: '2024-03-16',
            coordinates: { lat: 41.3817, lng: 2.1726 }
        },
        {
            id: 3,
            location: 'Park Güell',
            photo: '🌅',
            note: 'Perfect sunset views',
            time: '6:45 PM',
            date: '2024-03-17',
            coordinates: { lat: 41.4145, lng: 2.1527 }
        }
    ],
    analytics: {
        totalDistance: 46,
        placesVisited: 23,
        photosTaken: 127,
        timeSpent: {
            food: 40,
            culture: 30,
            sightseeing: 20,
            shopping: 10
        },
        favorites: [
            { category: 'Local Cafes', time: '6+ hours', count: 8 },
            { category: 'Modernist Architecture', sites: 8, focus: 'Gaudí' },
            { category: 'Street Food Markets', count: 4, favorite: 'La Boquería' }
        ]
    },
    notifications: [
        {
            id: 1,
            type: 'weather',
            title: 'Weather Alert',
            message: 'Rain expected at 3 PM. Suggest indoor alternatives?',
            priority: 'medium',
            timestamp: new Date().toISOString()
        }
    ]
};

// Action types
const actionTypes = {
    SET_MODE: 'SET_MODE',
    TOGGLE_CHAT: 'TOGGLE_CHAT',
    SET_CHAT_OPEN: 'SET_CHAT_OPEN',
    ADD_MESSAGE: 'ADD_MESSAGE',
    UPDATE_TRIP_DATA: 'UPDATE_TRIP_DATA',
    UPDATE_LOCATION: 'UPDATE_LOCATION',
    UPDATE_WEATHER: 'UPDATE_WEATHER',
    ADD_MEMORY: 'ADD_MEMORY',
    UPDATE_BOOKING: 'UPDATE_BOOKING',
    ADD_NOTIFICATION: 'ADD_NOTIFICATION',
    DISMISS_NOTIFICATION: 'DISMISS_NOTIFICATION',
    CLEAR_MESSAGES: 'CLEAR_MESSAGES'
};

// Reducer
const travelReducer = (state, action) => {
    switch (action.type) {
        case actionTypes.SET_MODE:
            return { ...state, currentMode: action.payload };

        case actionTypes.TOGGLE_CHAT:
            return { ...state, chatOpen: !state.chatOpen };

        case actionTypes.SET_CHAT_OPEN:
            return { ...state, chatOpen: action.payload };

        case actionTypes.ADD_MESSAGE:
            return {
                ...state,
                messages: [...state.messages, {
                    ...action.payload,
                    id: Date.now(),
                    timestamp: new Date().toISOString()
                }]
            };

        case actionTypes.UPDATE_TRIP_DATA:
            return {
                ...state,
                tripData: { ...state.tripData, ...action.payload }
            };

        case actionTypes.UPDATE_LOCATION:
            return { ...state, currentLocation: action.payload };

        case actionTypes.UPDATE_WEATHER:
            return { ...state, weather: { ...state.weather, ...action.payload } };

        case actionTypes.ADD_MEMORY:
            return {
                ...state,
                memories: [...state.memories, {
                    ...action.payload,
                    id: Date.now(),
                    timestamp: new Date().toISOString()
                }]
            };

        case actionTypes.UPDATE_BOOKING:
            return {
                ...state,
                tripData: {
                    ...state.tripData,
                    itinerary: state.tripData.itinerary.map(day =>
                        day.day === action.payload.day
                            ? { ...day, bookings: { ...day.bookings, ...action.payload.booking } }
                            : day
                    )
                }
            };

        case actionTypes.ADD_NOTIFICATION:
            return {
                ...state,
                notifications: [...state.notifications, {
                    ...action.payload,
                    id: Date.now(),
                    timestamp: new Date().toISOString()
                }]
            };

        case actionTypes.DISMISS_NOTIFICATION:
            return {
                ...state,
                notifications: state.notifications.filter(n => n.id !== action.payload)
            };

        case actionTypes.CLEAR_MESSAGES:
            return { ...state, messages: [] };

        default:
            return state;
    }
};

// Provider component
export const TravelProvider = ({ children }) => {
    const [state, dispatch] = useReducer(travelReducer, initialState);

    // Auto-save to localStorage
    useEffect(() => {
        const saveData = {
            tripData: state.tripData,
            memories: state.memories,
            user: state.user,
            analytics: state.analytics
        };
        // Note: In production, you'd want to use a proper storage solution
        // localStorage.setItem('travelMindData', JSON.stringify(saveData));
    }, [state.tripData, state.memories, state.user, state.analytics]);

    // Actions
    const actions = {
        setMode: (mode) => dispatch({ type: actionTypes.SET_MODE, payload: mode }),
        toggleChat: () => dispatch({ type: actionTypes.TOGGLE_CHAT }),
        setChatOpen: (open) => dispatch({ type: actionTypes.SET_CHAT_OPEN, payload: open }),
        addMessage: (message) => dispatch({ type: actionTypes.ADD_MESSAGE, payload: message }),
        updateTripData: (data) => dispatch({ type: actionTypes.UPDATE_TRIP_DATA, payload: data }),
        updateLocation: (location) => dispatch({ type: actionTypes.UPDATE_LOCATION, payload: location }),
        updateWeather: (weather) => dispatch({ type: actionTypes.UPDATE_WEATHER, payload: weather }),
        addMemory: (memory) => dispatch({ type: actionTypes.ADD_MEMORY, payload: memory }),
        updateBooking: (booking) => dispatch({ type: actionTypes.UPDATE_BOOKING, payload: booking }),
        addNotification: (notification) => dispatch({ type: actionTypes.ADD_NOTIFICATION, payload: notification }),
        dismissNotification: (id) => dispatch({ type: actionTypes.DISMISS_NOTIFICATION, payload: id }),
        clearMessages: () => dispatch({ type: actionTypes.CLEAR_MESSAGES })
    };

    const contextValue = {
        ...state,
        ...actions
    };

    return (
        <TravelContext.Provider value={contextValue}>
            {children}
        </TravelContext.Provider>
    );
};

// Custom hook
export const useTravelContext = () => {
    const context = useContext(TravelContext);
    if (!context) {
        throw new Error('useTravelContext must be used within a TravelProvider');
    }
    return context;
};
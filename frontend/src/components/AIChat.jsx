// components/AIChat.jsx - AI Assistant Chat Interface
import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowRight, Mic, Camera, MapPin, Send } from 'lucide-react';
import { useTravelContext } from '../context/TravelContext';

const AIChat = () => {
    const {
        messages,
        addMessage,
        setChatOpen,
        currentMode,
        currentLocation,
        weather,
        clearMessages
    } = useTravelContext();

    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [quickReplies, setQuickReplies] = useState([]);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Set context-aware quick replies based on current mode
    useEffect(() => {
        const replies = {
            planning: [
                "Find cheap flights to Barcelona",
                "Suggest food tours",
                "Best areas to stay",
                "Create 3-day itinerary"
            ],
            companion: [
                "Find nearby restaurants",
                "What's the weather like?",
                "Translate this menu",
                "Emergency contacts"
            ],
            memory: [
                "Create trip summary",
                "Export my photos",
                "Plan next destination",
                "Share travel story"
            ]
        };
        setQuickReplies(replies[currentMode] || []);
    }, [currentMode]);

    const generateAIResponse = (userMessage) => {
        const message = userMessage.toLowerCase();

        // Context-aware responses based on current mode and message content
        if (currentMode === 'planning') {
            if (message.includes('flight') || message.includes('fly')) {
                return {
                    text: "✈️ I found several flight options to Barcelona! Here are the best deals:\n\n• Vueling: $320 (direct, 7h)\n• Iberia: $380 (1 stop, 9h)\n• Ryanair: $280 (direct, 7h)\n\nWould you like me to check availability for specific dates?",
                    quickActions: ['Check availability', 'Compare airlines', 'Set price alert']
                };
            }

            if (message.includes('hotel') || message.includes('stay') || message.includes('accommodation')) {
                return {
                    text: "🏨 Great! I've found some perfect hotels based on your preferences:\n\n• Hotel Barcelona Center (4⭐) - $95/night\n• Casa Sagrada Familia (Boutique) - $120/night\n• Generator Barcelona (Hostel) - $45/night\n\nAll are in walkable areas near major attractions. Which style interests you most?",
                    quickActions: ['Book now', 'See more options', 'Check reviews']
                };
            }

            if (message.includes('food') || message.includes('restaurant') || message.includes('eat')) {
                return {
                    text: "🍽️ Barcelona's food scene is incredible! Here's what I recommend:\n\n• Tapas tours in Gothic Quarter (€35)\n• Cooking classes with local chefs (€75)\n• Food market visits (La Boquería, Santa Caterina)\n• Traditional Catalan restaurants\n\nShall I book a tapas tour for your first night?",
                    quickActions: ['Book tapas tour', 'Find cooking classes', 'Best food markets']
                };
            }
        }

        if (currentMode === 'companion') {
            if (message.includes('restaurant') || message.includes('food') || message.includes('eat') || message.includes('hungry')) {
                return {
                    text: `🍽️ I found 3 highly-rated restaurants within 10 minutes of your location in ${currentLocation}:\n\n• Casa Mono - Tapas bar (7 min walk) 4.8⭐\n• El Xampanyet - Traditional Catalan (8 min) 4.7⭐\n• Bar del Pla - Modern cuisine (6 min) 4.9⭐\n\nCasa Mono has happy hour until 6 PM! Would you like me to check availability?`,
                    quickActions: ['Check availability', 'Call restaurant', 'Get directions']
                };
            }

            if (message.includes('weather') || message.includes('rain') || message.includes('sunny')) {
                return {
                    text: `🌤️ Current weather in ${currentLocation}:\n• Temperature: ${weather.temp}°C\n• Condition: ${weather.condition}\n• Rain expected: 3-4 PM (40% chance)\n\nI recommend visiting indoor attractions like the Picasso Museum if it starts raining. Should I rebook your outdoor plans?`,
                    quickActions: ['Indoor alternatives', 'Weather alerts', 'Update schedule']
                };
            }

            if (message.includes('translate') || message.includes('spanish') || message.includes('catalan')) {
                return {
                    text: "📱 I can help you translate! Here are a few options:\n\n• Point your camera at any text for instant translation\n• Speak into your phone for voice translation\n• Type what you need translated\n\nCommon phrases:\n• 'La cuenta, por favor' = The check, please\n• '¿Habla inglés?' = Do you speak English?\n• 'Gracias' = Thank you",
                    quickActions: ['Camera translate', 'Voice translate', 'Common phrases']
                };
            }

            if (message.includes('emergency') || message.includes('help') || message.includes('urgent')) {
                return {
                    text: "🆘 Emergency contacts for Spain:\n\n• General Emergency: 112\n• Tourist Police: 902 102 112\n• Medical Emergency: 061\n• Your Embassy: +34 91 587 2200\n\nYour location has been saved. Do you need immediate assistance?",
                    quickActions: ['Call emergency', 'Find hospital', 'Contact embassy']
                };
            }
        }

        if (currentMode === 'memory') {
            if (message.includes('export') || message.includes('download') || message.includes('save')) {
                return {
                    text: "📥 I can export your travel memories in several formats:\n\n• PDF Travel Journal (with photos & notes)\n• Photo album with captions\n• Interactive map with locations\n• Social media highlight reel\n\nWhich format would you prefer?",
                    quickActions: ['PDF journal', 'Photo album', 'Interactive map']
                };
            }

            if (message.includes('next') || message.includes('recommend') || message.includes('where')) {
                return {
                    text: "🎯 Based on your Barcelona experience, I recommend:\n\n🇮🇹 Florence, Italy (98% match)\n• Renaissance art + Italian cuisine\n• Similar walkable historic center\n\n🇯🇵 Kyoto, Japan (94% match)\n• Traditional culture + incredible food\n• Perfect for temple walks\n\nShall I start planning one of these trips?",
                    quickActions: ['Plan Florence', 'Plan Kyoto', 'See more options']
                };
            }

            if (message.includes('story') || message.includes('summary') || message.includes('trip')) {
                return {
                    text: "📖 I've created your personalized Barcelona story! It includes:\n\n• Your 5-day adventure narrative\n• Photo timeline with captions\n• Personal insights & travel stats\n• Recommendations for future trips\n\nWould you like to review it, share it, or export as PDF?",
                    quickActions: ['Read story', 'Share story', 'Export PDF']
                };
            }
        }

        // Generic helpful responses
        if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            return {
                text: `👋 Hello! I'm your AI travel companion. I can help you with:\n\n${currentMode === 'planning' ? '• Creating itineraries\n• Finding flights & hotels\n• Booking restaurants' : currentMode === 'companion' ? '• Finding nearby places\n• Weather updates\n• Real-time translations' : '• Exporting memories\n• Travel insights\n• Planning your next trip'}\n\nWhat can I help you with today?`,
                quickActions: quickReplies.slice(0, 3)
            };
        }

        // Default response
        return {
            text: `I'd be happy to help with that! As your AI travel assistant, I can assist with ${currentMode} tasks. Try asking me about restaurants, weather, translations, or trip planning.`,
            quickActions: quickReplies.slice(0, 3)
        };
    };

    const handleSendMessage = async () => {
        if (!inputMessage.trim()) return;

        // Add user message
        addMessage({
            text: inputMessage,
            isUser: true,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });

        const userMessage = inputMessage;
        setInputMessage('');
        setIsTyping(true);

        // Simulate AI thinking time
        setTimeout(() => {
            const response = generateAIResponse(userMessage);

            addMessage({
                text: response.text,
                isUser: false,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                quickActions: response.quickActions
            });

            setIsTyping(false);
        }, 1000 + Math.random() * 1000); // 1-2 second delay
    };

    const handleQuickReply = (reply) => {
        setInputMessage(reply);
        setTimeout(() => handleSendMessage(), 100);
    };

    const handleQuickAction = (action) => {
        // Handle quick action buttons in AI responses
        addMessage({
            text: `🔄 ${action} - Processing your request...`,
            isUser: false,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
    };

    return (
        <div className="fixed bottom-24 right-6 w-80 h-96 bg-white rounded-xl shadow-2xl border z-50 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-xl">
                <div className="flex items-center">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center mr-2">
                        🤖
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm">TravelMind AI</h3>
                        <p className="text-xs text-blue-100">
                            {currentMode.charAt(0).toUpperCase() + currentMode.slice(1)} Mode
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setChatOpen(false)}
                    className="text-white hover:text-gray-200 transition-colors"
                    aria-label="Close chat"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                    <div className="text-center text-gray-500 mt-8">
                        <div className="text-4xl mb-2">👋</div>
                        <p className="text-sm font-medium">Hi! I'm your AI travel assistant.</p>
                        <p className="text-xs mt-1 text-gray-400">
                            Ask me about {currentMode === 'planning' ? 'trip planning, flights, or hotels' :
                            currentMode === 'companion' ? 'restaurants, weather, or translations' :
                                'travel memories, insights, or next destinations'}
                        </p>

                        {/* Quick Reply Suggestions */}
                        <div className="mt-4 space-y-2">
                            {quickReplies.slice(0, 2).map((reply, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleQuickReply(reply)}
                                    className="block w-full text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-3 rounded-lg transition-colors"
                                >
                                    {reply}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {messages.map((message, idx) => (
                    <div key={idx} className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                            message.isUser
                                ? 'bg-blue-500 text-white rounded-br-sm'
                                : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                        }`}>
                            <div className="whitespace-pre-wrap">{message.text}</div>
                            {message.quickActions && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                    {message.quickActions.map((action, actionIdx) => (
                                        <button
                                            key={actionIdx}
                                            onClick={() => handleQuickAction(action)}
                                            className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded transition-colors"
                                        >
                                            {action}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <div className={`text-xs mt-1 opacity-70 ${message.isUser ? 'text-blue-100' : 'text-gray-500'}`}>
                                {message.time}
                            </div>
                        </div>
                    </div>
                ))}

                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-gray-100 text-gray-800 px-3 py-2 rounded-lg rounded-bl-sm text-sm">
                            <div className="flex space-x-1">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t bg-gray-50 rounded-b-xl">
                <div className="flex space-x-2 mb-2">
                    <div className="flex space-x-1">
                        <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                            <Camera className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                            <Mic className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                            <MapPin className="w-4 h-4" />
                        </button>
                    </div>
                    {messages.length > 0 && (
                        <button
                            onClick={clearMessages}
                            className="ml-auto text-xs text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            Clear chat
                        </button>
                    )}
                </div>
                <div className="flex space-x-2">
                    <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
                        placeholder="Ask me anything..."
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button
                        onClick={handleSendMessage}
                        disabled={!inputMessage.trim() || isTyping}
                        className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AIChat;
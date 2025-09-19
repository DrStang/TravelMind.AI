// src/services/ollama.js - Ollama AI Integration Service
const axios = require('axios');
const logger = require('../utils/logger');
const ModelSelector = require('./modelSelector');
const ResponseCache = require('./responseCache');
const TranslationService = require('./translationService');

class OllamaService {
    constructor() {
        this.baseURL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
        this.defaultModel = process.env.OLLAMA_MODEL || 'llama2';
        this.timeout = parseInt(process.env.OLLAMA_TIMEOUT) || 30000;

        // Context templates for different modes
        this.contextTemplates = {
            planning: `You are TravelMind AI, an expert travel planning assistant. You help users create detailed, personalized itineraries based on their preferences, budget, and interests. You provide practical advice about flights, hotels, restaurants, and activities. Always be helpful, informative, and enthusiastic about travel.

Current context: The user is in PLANNING mode, working on their trip itinerary.`,

            companion: `You are TravelMind AI, a real-time travel companion. You provide immediate assistance to travelers with location-based recommendations, weather updates, translations, emergency information, and local insights. You understand their current location and travel context.

Current context: The user is TRAVELING and needs real-time assistance.`,

            memory: `You are TravelMind AI, helping users reflect on their travel experiences. You analyze their trip data, photos, and memories to create meaningful stories, provide insights about their travel patterns, and suggest future destinations based on their preferences.

Current context: The user is in MEMORY mode, reviewing their travel experiences.`
        };
    }

    async healthCheck() {
        try {
            const response = await axios.get(`${this.baseURL}/api/tags`, {
                timeout: 5000
            });
            return response.status === 200;
        } catch (error) {
            logger.error('Ollama health check failed:', error.message);
            return false;
        }
    }

    async listModels() {
        try {
            const response = await axios.get(`${this.baseURL}/api/tags`, {
                timeout: this.timeout
            });
            return response.data.models || [];
        } catch (error) {
            logger.error('Failed to list Ollama models:', error);
            throw new Error('Unable to connect to Ollama service');
        }
    }

    async chat(message, context = {}, userId = null) {
        try {
            const startTime = Date.now();

            // Build the system prompt based on context
            const systemPrompt = this.buildSystemPrompt(context);

            // Prepare the request payload
            const payload = {
                model: context.model || this.defaultModel,
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt
                    },
                    {
                        role: 'user',
                        content: message
                    }
                ],
                options: {
                    temperature: context.temperature || 0.7,
                    top_p: context.top_p || 0.9,
                    max_tokens: context.max_tokens || 1000,
                    stop: context.stop || []
                },
                stream: false
            };

            // Add conversation history if available
            if (context.conversationHistory && context.conversationHistory.length > 0) {
                // Insert conversation history before the current message
                payload.messages.splice(1, 0, ...context.conversationHistory.slice(-6)); // Keep last 6 messages
            }

            logger.info('Sending request to Ollama:', {
                model: payload.model,
                messageLength: message.length,
                userId,
                hasHistory: !!context.conversationHistory?.length
            });

            const response = await axios.post(`${this.baseURL}/api/chat`, payload, {
                timeout: this.timeout,
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const responseTime = Date.now() - startTime;

            if (!response.data || !response.data.message) {
                throw new Error('Invalid response from Ollama service');
            }

            const aiResponse = response.data.message.content;

            logger.info('Ollama response received:', {
                responseTime,
                responseLength: aiResponse.length,
                userId,
                model: payload.model
            });

            // Enhanced response with quick actions based on context
            const enhancedResponse = await this.enhanceResponse(aiResponse, context, message);

            return {
                message: enhancedResponse.message,
                quickActions: enhancedResponse.quickActions,
                context: enhancedResponse.context,
                metadata: {
                    model: payload.model,
                    responseTime,
                    timestamp: new Date().toISOString()
                }
            };

        } catch (error) {
            logger.error('Ollama chat error:', {
                message: error.message,
                userId,
                context: context.mode || 'unknown'
            });

            // Fallback response
            return this.getFallbackResponse(message, context);
        }
    }
    async chat(message, context = {}, userId = null) {
        try {
            // Generate cache key
            const cacheKey = ResponseCache.generateKey(message, context, userId);

            // Check cache first
            const cachedResponse = await ResponseCache.get(cacheKey);
            if (cachedResponse) {
                logger.info('Cache hit for AI request', { userId, cacheKey });
                return cachedResponse;
            }

            // Select appropriate model
            const selectedModel = ModelSelector.selectModel(message, context);
            context.model = selectedModel;

            logger.info('AI request details', {
                userId,
                model: selectedModel,
                mode: context.mode,
                messageLength: message.length
            });

            // Make AI request with selected model
            const response = await this.makeAIRequest(message, context, selectedModel);

            // Cache the response
            await ResponseCache.set(cacheKey, response);

            return response;

        } catch (error) {
            logger.error('Ollama chat error:', error);
            return this.getFallbackResponse(message, context);
        }
    }

    async makeAIRequest(message, context, model) {
        // Your existing AI request logic here
        // But now using the dynamically selected model
        const startTime = Date.now();

        const payload = {
            model: model,
            messages: [
                {
                    role: 'system',
                    content: this.buildSystemPrompt(context)
                },
                {
                    role: 'user',
                    content: message
                }
            ],
            options: {
                temperature: context.temperature || 0.7,
                max_tokens: context.max_tokens || 1000
            }
        };

        const response = await axios.post(`${this.baseURL}/api/chat`, payload, {
            timeout: this.timeout
        });

        const responseTime = Date.now() - startTime;

        return {
            message: response.data.message.content,
            model: model,
            responseTime,
            timestamp: new Date().toISOString()
        };
    }
}
    buildSystemPrompt(context) {
        let systemPrompt = this.contextTemplates[context.mode] || this.contextTemplates.planning;

        // Add user context if available
        if (context.user) {
            systemPrompt += `\n\nUser Profile:
- Name: ${context.user.name || 'Unknown'}
- Travel Preferences: ${JSON.stringify(context.user.preferences || {})}
- Current Location: ${context.user.location || 'Unknown'}`;
        }

        // Add trip context if available
        if (context.currentTrip) {
            systemPrompt += `\n\nCurrent Trip:
- Destination: ${context.currentTrip.destination}
- Duration: ${context.currentTrip.duration}
- Budget: ${context.currentTrip.budget}
- Status: ${context.currentTrip.status}`;
        }

        // Add location context for companion mode
        if (context.mode === 'companion' && context.location) {
            systemPrompt += `\n\nCurrent Location: ${context.location.name}
Weather: ${context.location.weather || 'Unknown'} 
Local Time: ${new Date().toLocaleString()}`;
        }

        // Add memory context for memory mode
        if (context.mode === 'memory' && context.memories) {
            systemPrompt += `\n\nRecent Memories: ${context.memories.length} travel memories available for analysis`;
        }

        systemPrompt += `\n\nInstructions:
- Always respond in a helpful, enthusiastic, and personalized manner
- Provide specific, actionable recommendations
- Include relevant details like prices, locations, and timing when possible
- Suggest quick actions the user can take
- Keep responses concise but informative
- Use emojis sparingly and appropriately`;

        return systemPrompt;
    }

    async enhanceResponse(aiResponse, context, originalMessage) {
        const quickActions = [];
        let enhancedMessage = aiResponse;

        // Generate context-specific quick actions
        if (context.mode === 'planning') {
            if (originalMessage.toLowerCase().includes('flight')) {
                quickActions.push('Search Flights', 'Set Price Alert', 'Compare Airlines');
            } else if (originalMessage.toLowerCase().includes('hotel')) {
                quickActions.push('Search Hotels', 'Check Availability', 'Read Reviews');
            } else if (originalMessage.toLowerCase().includes('restaurant')) {
                quickActions.push('Find Restaurants', 'Make Reservation', 'View Menu');
            } else {
                quickActions.push('Create Itinerary', 'Find Activities', 'Check Weather');
            }
        } else if (context.mode === 'companion') {
            if (originalMessage.toLowerCase().includes('restaurant') || originalMessage.toLowerCase().includes('food')) {
                quickActions.push('Get Directions', 'Call Restaurant', 'Check Menu');
            } else if (originalMessage.toLowerCase().includes('weather')) {
                quickActions.push('View Forecast', 'Indoor Activities', 'Update Plans');
            } else if (originalMessage.toLowerCase().includes('translate')) {
                quickActions.push('Camera Translate', 'Voice Translate', 'Common Phrases');
            } else {
                quickActions.push('Find Nearby', 'Get Directions', 'Emergency Info');
            }
        } else if (context.mode === 'memory') {
            if (originalMessage.toLowerCase().includes('export')) {
                quickActions.push('Download PDF', 'Share Story', 'Create Album');
            } else if (originalMessage.toLowerCase().includes('next trip')) {
                quickActions.push('Plan Florence', 'Plan Kyoto', 'View More Destinations');
            } else {
                quickActions.push('View Memories', 'Share Experience', 'Plan Next Trip');
            }
        }

        return {
            message: enhancedMessage,
            quickActions: quickActions.slice(0, 3), // Limit to 3 quick actions
            context: {
                mode: context.mode,
                timestamp: new Date().toISOString()
            }
        };
    }

    getFallbackResponse(message, context) {
        const fallbackResponses = {
            planning: {
                message: "I'm having trouble connecting to my AI service right now, but I'd love to help you plan your trip! Try asking me about:\n\n• Finding flights and hotels\n• Creating itineraries\n• Restaurant recommendations\n• Activity suggestions\n\nPlease try your question again in a moment.",
                quickActions: ['Try Again', 'Browse Destinations', 'Contact Support']
            },
            companion: {
                message: "I'm temporarily unable to access my AI assistant, but I'm still here to help! I can assist with:\n\n• Finding nearby places\n• Weather updates\n• Emergency contacts\n• Basic translations\n\nPlease retry your request in a few seconds.",
                quickActions: ['Try Again', 'Emergency Contacts', 'Find Nearby']
            },
            memory: {
                message: "My AI service is temporarily unavailable, but your travel memories are safe! You can still:\n\n• View your photo timeline\n• Export your travel data\n• Browse your trip statistics\n\nPlease try again shortly for AI-generated insights.",
                quickActions: ['Try Again', 'View Memories', 'Export Data']
            }
        };

        const fallback = fallbackResponses[context.mode] || fallbackResponses.planning;

        return {
            ...fallback,
            metadata: {
                model: 'fallback',
                responseTime: 0,
                timestamp: new Date().toISOString(),
                error: true
            }
        };
    }

    async generateItinerary(tripData) {
        const prompt = `Create a detailed ${tripData.duration} itinerary for ${tripData.destination} with the following requirements:

Budget: ${tripData.budget}
Interests: ${tripData.preferences.join(', ')}
Travel Style: ${tripData.travelStyle || 'Balanced'}

Please provide:
1. Day-by-day schedule with specific activities
2. Estimated costs for each activity
3. Restaurant recommendations for each day
4. Transportation suggestions
5. Tips for saving money
6. Must-see attractions vs hidden gems

Format the response as a structured itinerary with clear sections for each day.`;

        const context = {
            mode: 'planning',
            currentTrip: tripData,
            temperature: 0.8 // More creative for itinerary generation
        };

        return await this.chat(prompt, context);
    }

    async analyzeMemories(memories, userPreferences) {
        const memoryData = memories.map(memory => ({
            location: memory.location_name,
            date: memory.memory_date,
            description: memory.description,
            rating: memory.rating,
            tags: memory.tags
        }));

        const prompt = `Analyze these travel memories and provide insights:

Travel History:
${JSON.stringify(memoryData, null, 2)}

User Preferences: ${JSON.stringify(userPreferences, null, 2)}

Please provide:
1. Travel personality analysis
2. Favorite types of experiences
3. Patterns in travel behavior
4. Recommendations for future destinations
5. Personal travel statistics
6. Areas for travel growth/new experiences

Make it personal and insightful, highlighting unique aspects of their travel style.`;

        const context = {
            mode: 'memory',
            memories: memories,
            temperature: 0.7
        };

        return await this.chat(prompt, context);
    }

    async getNearbyRecommendations(location, userPreferences, currentTime) {
        const prompt = `I'm currently at ${location.name} (${location.latitude}, ${location.longitude}).

Current Context:
- Local time: ${currentTime}
- Weather: ${location.weather || 'Unknown'}
- My interests: ${userPreferences.join(', ')}

Please recommend:
1. 3-5 nearby restaurants/cafes (within 10 minutes walk)
2. Interesting attractions or activities nearby
3. Local experiences unique to this area
4. Any current events or special happenings
5. Tips for this specific location and time

Focus on places that are currently open and match my interests. Include approximate walking times and why each recommendation fits my preferences.`;

        const context = {
            mode: 'companion',
            location: location,
            user: { preferences: userPreferences },
            temperature: 0.6
        };

        return await this.chat(prompt, context);
    }

    async translateText(text, targetLanguage = 'English', context = {}) {
        const prompt = `Please translate this text to ${targetLanguage}:

"${text}"

If this appears to be a menu, sign, or travel-related text, also provide:
1. Cultural context or explanation
2. Pronunciation guide if helpful
3. Any travel tips related to this text

Keep the translation accurate and natural.`;

        const translationContext = {
            mode: 'companion',
            temperature: 0.3, // Lower temperature for accurate translation
            max_tokens: 500
        };

        return await this.chat(prompt, translationContext);
    }

    // Streaming response for real-time chat (if needed)
    async streamChat(message, context = {}, onChunk = null) {
        try {
            const systemPrompt = this.buildSystemPrompt(context);

            const payload = {
                model: context.model || this.defaultModel,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: message }
                ],
                stream: true,
                options: {
                    temperature: context.temperature || 0.7
                }
            };

            const response = await axios.post(`${this.baseURL}/api/chat`, payload, {
                timeout: this.timeout,
                responseType: 'stream'
            });

            let fullResponse = '';

            response.data.on('data', (chunk) => {
                try {
                    const lines = chunk.toString().split('\n').filter(line => line.trim());

                    for (const line of lines) {
                        const data = JSON.parse(line);
                        if (data.message && data.message.content) {
                            fullResponse += data.message.content;
                            if (onChunk) {
                                onChunk(data.message.content, false);
                            }
                        }

                        if (data.done) {
                            if (onChunk) {
                                onChunk('', true); // Signal completion
                            }
                        }
                    }
                } catch (parseError) {
                    logger.error('Stream parsing error:', parseError);
                }
            });

            return new Promise((resolve, reject) => {
                response.data.on('end', () => {
                    resolve(fullResponse);
                });

                response.data.on('error', (error) => {
                    reject(error);
                });
            });

        } catch (error) {
            logger.error('Streaming chat error:', error);
            throw error;
        }
    }
}

module.exports = new OllamaService();
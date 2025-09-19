// src/routes/ai.js - AI-related API routes
const express = require('express');
const router = express.Router();
const Joi = require('joi');
const ollama = require('../services/ollama');
const conversationService = require('../services/conversation');
const logger = require('../utils/logger');
const { validate } = require('../middleware/validation');

// Validation schemas
const chatSchema = Joi.object({
    message: Joi.string().required().min(1).max(2000),
    context: Joi.object({
        mode: Joi.string().valid('planning', 'companion', 'memory').default('planning'),
        tripId: Joi.string().uuid().optional(),
        location: Joi.object({
            name: Joi.string(),
            latitude: Joi.number(),
            longitude: Joi.number(),
            weather: Joi.string()
        }).optional(),
        conversationHistory: Joi.array().items(
            Joi.object({
                role: Joi.string().valid('user', 'assistant').required(),
                content: Joi.string().required()
            })
        ).max(10).optional(),
        temperature: Joi.number().min(0).max(2).default(0.7),
        model: Joi.string().optional()
    }).default({})
});

const itinerarySchema = Joi.object({
    destination: Joi.string().required().min(2).max(255),
    duration: Joi.string().required(),
    budget: Joi.number().positive().required(),
    startDate: Joi.date().iso().required(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')).required(),
    preferences: Joi.array().items(Joi.string()).default([]),
    travelStyle: Joi.string().valid('budget', 'mid-range', 'luxury', 'backpacker', 'family').default('mid-range'),
    groupSize: Joi.number().integer().min(1).max(20).default(2)
});

const translationSchema = Joi.object({
    text: Joi.string().required().min(1).max(1000),
    targetLanguage: Joi.string().default('English'),
    sourceLanguage: Joi.string().optional(),
    context: Joi.string().valid('menu', 'sign', 'conversation', 'general').default('general')
});

// POST /api/ai/chat - Main chat endpoint
router.post('/chat', validate(chatSchema), async (req, res) => {
    try {
        const { message, context } = req.body;
        const userId = req.user.id;

        // Add user context
        const enhancedContext = {
            ...context,
            user: {
                id: userId,
                name: req.user.first_name,
                preferences: req.user.preferences || [],
                location: context.location
            }
        };

        // Get current trip if tripId provided
        if (context.tripId) {
            const database = require('../database/connection');
            const trip = await database.findById('trips', context.tripId);
            if (trip && trip.user_id === userId) {
                enhancedContext.currentTrip = trip;
            }
        }

        // Get AI response
        const aiResponse = await ollama.chat(message, enhancedContext, userId);

        // Save conversation to database
        await conversationService.saveMessage(
            userId,
            message,
            aiResponse.message,
            {
                context: enhancedContext,
                model: aiResponse.metadata.model,
                responseTime: aiResponse.metadata.responseTime,
                tripId: context.tripId
            }
        );

        res.json({
            success: true,
            data: {
                message: aiResponse.message,
                quickActions: aiResponse.quickActions,
                context: aiResponse.context,
                metadata: aiResponse.metadata
            }
        });

    } catch (error) {
        logger.error('AI chat error:', { error: error.message, userId: req.user.id });
        res.status(500).json({
            success: false,
            error: 'Failed to get AI response',
            fallback: {
                message: "I'm having trouble processing your request right now. Please try again in a moment.",
                quickActions: ['Try Again', 'Contact Support']
            }
        });
    }
});

// POST /api/ai/generate-itinerary - Generate trip itinerary
router.post('/generate-itinerary', validate(itinerarySchema), async (req, res) => {
    try {
        const tripData = req.body;
        const userId = req.user.id;

        // Add user preferences
        tripData.userPreferences = req.user.preferences || [];

        // Generate itinerary using AI
        const itineraryResponse = await ollama.generateItinerary(tripData);

        // Save generated itinerary to database
        const database = require('../database/connection');
        const tripId = await database.transaction(async (conn) => {
            // Create trip record
            const result = await conn.query(`
        INSERT INTO trips (user_id, title, destination, start_date, end_date, budget, itinerary, preferences, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'planning')
      `, [
                userId,
                `${tripData.destination} Trip`,
                tripData.destination,
                tripData.startDate,
                tripData.endDate,
                tripData.budget,
                JSON.stringify(itineraryResponse),
                JSON.stringify(tripData.preferences)
            ]);

            return result.insertId;
        });

        res.json({
            success: true,
            data: {
                tripId,
                itinerary: itineraryResponse,
                tripData: {
                    ...tripData,
                    id: tripId,
                    status: 'planning'
                }
            }
        });

    } catch (error) {
        logger.error('Itinerary generation error:', { error: error.message, userId: req.user.id });
        res.status(500).json({
            success: false,
            error: 'Failed to generate itinerary'
        });
    }
});

// POST /api/ai/analyze-memories - Analyze user's travel memories
router.post('/analyze-memories', async (req, res) => {
    try {
        const userId = req.user.id;
        const { tripId, analysisType = 'full' } = req.body;

        // Get user's memories
        const database = require('../database/connection');
        let query = `
      SELECT * FROM memories 
      WHERE user_id = ?
      ORDER BY memory_date DESC
    `;
        let params = [userId];

        if (tripId) {
            query = `
        SELECT * FROM memories 
        WHERE user_id = ? AND trip_id = ?
        ORDER BY memory_date DESC
      `;
            params = [userId, tripId];
        }

        const memories = await database.query(query, params);

        if (memories.length === 0) {
            return res.json({
                success: true,
                data: {
                    message: "You don't have any travel memories yet! Start creating memories by adding photos and notes from your trips.",
                    insights: {},
                    recommendations: []
                }
            });
        }

        // Analyze memories using AI
        const userPreferences = req.user.preferences || [];
        const analysisResponse = await ollama.analyzeMemories(memories, userPreferences);

        res.json({
            success: true,
            data: {
                analysis: analysisResponse,
                memoriesCount: memories.length,
                analysisType,
                generatedAt: new Date().toISOString()
            }
        });

    } catch (error) {
        logger.error('Memory analysis error:', { error: error.message, userId: req.user.id });
        res.status(500).json({
            success: false,
            error: 'Failed to analyze memories'
        });
    }
});

// POST /api/ai/nearby-recommendations - Get AI-powered location recommendations
router.post('/nearby-recommendations', async (req, res) => {
    try {
        const userId = req.user.id;
        const { latitude, longitude, locationName, radius = 1000 } = req.body;

        if (!latitude || !longitude) {
            return res.status(400).json({
                success: false,
                error: 'Latitude and longitude are required'
            });
        }

        // Get current time and weather (in a real app, you'd integrate with weather API)
        const currentTime = new Date().toLocaleString();

        // Build location context
        const location = {
            name: locationName || `${latitude}, ${longitude}`,
            latitude,
            longitude,
            weather: 'Partly cloudy, 22°C' // Mock weather data
        };

        // Get user preferences
        const userPreferences = req.user.preferences || ['food', 'culture', 'sightseeing'];

        // Get AI recommendations
        const recommendations = await ollama.getNearbyRecommendations(
            location,
            userPreferences,
            currentTime
        );

        // Save location update
        const database = require('../database/connection');
        await database.query(`
      INSERT INTO user_locations (user_id, latitude, longitude, address)
      VALUES (?, ?, ?, ?)
    `, [userId, latitude, longitude, locationName]);

        res.json({
            success: true,
            data: {
                location,
                recommendations,
                userPreferences,
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {
        logger.error('Nearby recommendations error:', { error: error.message, userId: req.user.id });
        res.status(500).json({
            success: false,
            error: 'Failed to get recommendations'
        });
    }
});

// POST /api/ai/translate - Translate text with context
router.post('/translate', async (req, res) => {
    try {
        const { text, targetLanguage, sourceLanguage, context } = req.body;

        const translation = await TranslationService.translateWithContext(
            text,
            targetLanguage,
            {
                sourceLanguage,
                type: context.type || 'general',
                description: context.description,
                location: context.location
            }
        );

        // Log translation for analytics
        await database.query(`
            INSERT INTO analytics_events (user_id, event_type, event_data)
            VALUES (?, 'translation', ?)
        `, [req.user.id, JSON.stringify({
            sourceLanguage: translation.sourceLanguage,
            targetLanguage: translation.targetLanguage,
            textLength: text.length,
            confidence: translation.confidence
        })]);

        res.json({
            success: true,
            data: translation
        });

    } catch (error) {
        logger.error('Translation error:', error);
        res.status(500).json({
            success: false,
            error: 'Translation failed'
        });
    }
});

// Model info endpoint
router.get('/models/capabilities', async (req, res) => {
    try {
        const models = await ollama.listModels();
        const capabilities = models.map(model => ({
            name: model.name,
            ...ModelSelector.getModelCapabilities(model.name)
        }));

        res.json({
            success: true,
            data: {
                available: capabilities,
                selection: 'automatic', // or 'manual' if user can choose
                current: process.env.OLLAMA_MODEL
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to get model info' });
    }
});

// GET /api/ai/conversation-history - Get user's conversation history
router.get('/conversation-history', async (req, res) => {
    try {
        const userId = req.user.id;
        const { page = 1, limit = 20, tripId } = req.query;

        const database = require('../database/connection');

        let query = `
      SELECT id, user_message, ai_response, context, model_used, response_time_ms, created_at
      FROM ai_conversations 
      WHERE user_id = ?
    `;
        let params = [userId];

        if (tripId) {
            query += ` AND trip_id = ?`;
            params.push(tripId);
        }

        query += ` ORDER BY created_at DESC`;

        const result = await database.paginate(query, params, parseInt(page), parseInt(limit));

        res.json({
            success: true,
            data: result.data,
            pagination: result.pagination
        });

    } catch (error) {
        logger.error('Conversation history error:', { error: error.message, userId: req.user.id });
        res.status(500).json({
            success: false,
            error: 'Failed to get conversation history'
        });
    }
});

// GET /api/ai/models - List available AI models
router.get('/models', async (req, res) => {
    try {
        const models = await ollama.listModels();

        res.json({
            success: true,
            data: {
                models,
                defaultModel: process.env.OLLAMA_MODEL || 'llama2',
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {
        logger.error('Models list error:', error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to get available models'
        });
    }
});

// GET /api/ai/health - Check AI service health
router.get('/health', async (req, res) => {
    try {
        const isHealthy = await ollama.healthCheck();

        res.json({
            success: true,
            data: {
                status: isHealthy ? 'healthy' : 'unhealthy',
                service: 'ollama',
                baseUrl: process.env.OLLAMA_BASE_URL || 'http://localhost:11434',
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {
        logger.error('AI health check error:', error.message);
        res.status(503).json({
            success: false,
            error: 'AI service health check failed'
        });
    }
});

// WebSocket-like streaming endpoint using Server-Sent Events
router.get('/stream-chat/:conversationId', async (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*'
    });

    const conversationId = req.params.conversationId;
    const userId = req.user.id;

    try {
        // This is a placeholder for streaming chat implementation
        // In a real scenario, you'd implement proper streaming with the AI model

        res.write(`data: ${JSON.stringify({
            type: 'connected',
            conversationId,
            timestamp: new Date().toISOString()
        })}\n\n`);

        // Keep connection alive
        const heartbeat = setInterval(() => {
            res.write(`data: ${JSON.stringify({
                type: 'heartbeat',
                timestamp: new Date().toISOString()
            })}\n\n`);
        }, 30000);

        req.on('close', () => {
            clearInterval(heartbeat);
            logger.info(`SSE connection closed for user ${userId}`);
        });

    } catch (error) {
        logger.error('Stream chat error:', { error: error.message, userId });
        res.write(`data: ${JSON.stringify({
            type: 'error',
            error: 'Stream connection failed'
        })}\n\n`);
        res.end();
    }
});

module.exports = router;
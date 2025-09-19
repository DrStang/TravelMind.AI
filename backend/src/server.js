// src/server.js - Main Express Server
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

// Import modules
const logger = require('./utils/logger');
const database = require('./database/connection');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/auth');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const tripRoutes = require('./routes/trips');
const aiRoutes = require('./routes/ai');
const bookingRoutes = require('./routes/bookings');
const memoryRoutes = require('./routes/memories');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 8080; // Cloud Run uses PORT env var
const isDevelopment = process.env.NODE_ENV !== 'production';

// Socket.IO setup for real-time features
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

// Global middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));

app.use(cors({
    origin: [
        'https://travelmind-ai-999524432888.us-central1.run.app', // Your Cloud Run frontend URL
        'http://localhost:3000' // Local development
    ],
    credentials: true
}));

app.use(compression());
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
        error: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use('/api/', limiter);

// AI route with special rate limiting
const aiLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 20, // 20 AI requests per minute
    message: {
        error: 'AI request limit exceeded. Please wait before making more AI requests.',
    },
});

app.use('/api/ai', aiLimiter);

// Health check endpoint
app.get('/health', async (req, res) => {
    try {
        // Check database connection
        const dbStatus = await database.testConnection();

        // Check Ollama connection
        const ollama = require('./services/ollama');
        const aiStatus = await ollama.healthCheck();

        res.json({
            status: 'healthy',
            timestamp: new Date().toISOString(),
            version: process.env.npm_package_version,
            services: {
                database: dbStatus ? 'connected' : 'disconnected',
                ai: aiStatus ? 'connected' : 'disconnected'
            },
            uptime: process.uptime()
        });
    } catch (error) {
        logger.error('Health check failed:', error);
        res.status(503).json({
            status: 'unhealthy',
            timestamp: new Date().toISOString(),
            error: error.message
        });
    }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/trips', authMiddleware, tripRoutes);
app.use('/api/ai', authMiddleware, aiRoutes);
app.use('/api/bookings', authMiddleware, bookingRoutes);
app.use('/api/memories', authMiddleware, memoryRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);

// Socket.IO for real-time features
io.use((socket, next) => {
    // Authenticate socket connections
    const token = socket.handshake.auth.token;
    if (token) {
        try {
            const jwt = require('jsonwebtoken');
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            socket.userId = decoded.id;
            next();
        } catch (err) {
            next(new Error('Authentication error'));
        }
    } else {
        next(new Error('No token provided'));
    }
});

io.on('connection', (socket) => {
    logger.info(`User ${socket.userId} connected via Socket.IO`);

    // Join user-specific room
    socket.join(`user_${socket.userId}`);

    // Handle real-time chat
    socket.on('ai_chat_message', async (data) => {
        try {
            const { message, context } = data;
            const ollama = require('./services/ollama');

            // Get AI response
            const response = await ollama.chat(message, context, socket.userId);

            // Send response back
            socket.emit('ai_chat_response', {
                message: response,
                timestamp: new Date().toISOString()
            });

            // Save conversation to database
            const conversationService = require('./services/conversation');
            await conversationService.saveMessage(socket.userId, message, response);

        } catch (error) {
            logger.error('Socket AI chat error:', error);
            socket.emit('ai_chat_error', {
                error: 'Failed to get AI response',
                timestamp: new Date().toISOString()
            });
        }
    });

    // Handle location updates
    socket.on('location_update', async (data) => {
        try {
            const { latitude, longitude, timestamp } = data;
            const locationService = require('./services/location');

            await locationService.updateUserLocation(socket.userId, {
                latitude,
                longitude,
                timestamp
            });

            // Get nearby recommendations
            const recommendations = await locationService.getNearbyRecommendations(
                socket.userId,
                latitude,
                longitude
            );

            socket.emit('nearby_recommendations', recommendations);

        } catch (error) {
            logger.error('Location update error:', error);
        }
    });

    socket.on('disconnect', () => {
        logger.info(`User ${socket.userId} disconnected`);
    });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Graceful shutdown
process.on('SIGTERM', async () => {
    logger.info('SIGTERM received, shutting down gracefully');

    httpServer.close(() => {
        logger.info('HTTP server closed');

        // Close database connections
        database.close().then(() => {
            logger.info('Database connections closed');
            process.exit(0);
        }).catch((error) => {
            logger.error('Error closing database:', error);
            process.exit(1);
        });
    });
});

const PORT = process.env.PORT || 3001;

// Initialize database and start server
database.initialize()
    .then(() => {
        logger.info('Database initialized successfully');

        httpServer.listen(PORT, () => {
            logger.info(`🚀 TravelMind API Server running on port ${PORT}`);
            logger.info(`📊 Health check: http://localhost:${PORT}/health`);
            logger.info(`🔗 API Docs: http://localhost:${PORT}/api/docs`);
        });
    })
    .catch((error) => {
        logger.error('Failed to initialize database:', error);
        process.exit(1);
    });
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 TravelMind API running on port ${PORT}`);
});
module.exports = { app, io };

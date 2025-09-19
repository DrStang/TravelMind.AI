const redis = require('redis');
const crypto = require('crypto');
const logger = require('../utils/logger');

class ResponseCache {
    constructor() {
        this.client = redis.createClient({
            host: process.env.REDIS_HOST || 'localhost',
            port: process.env.REDIS_PORT || 6379,
            password: process.env.REDIS_PASSWORD || undefined
        });

        this.client.on('error', (err) => {
            logger.error('Redis Cache Error:', err);
        });
    }

    static generateKey(message, context, userId) {
        // Normalize message for better cache hits
        const normalizedMessage = message.toLowerCase()
            .replace(/[^\w\s]/g, '') // Remove special chars
            .replace(/\s+/g, ' ')    // Normalize whitespace
            .trim();

        // Include relevant context that affects response
        const contextKey = {
            mode: context.mode,
            location: context.location?.name || null,
            preferences: context.user?.preferences?.sort() || [],
            model: context.model || 'default'
        };

        const combined = normalizedMessage + JSON.stringify(contextKey);
        const hash = crypto.createHash('md5').update(combined).digest('hex');

        return `ai:${context.mode}:${hash}`;
    }

    async get(key) {
        try {
            const cached = await this.client.get(key);
            if (cached) {
                const parsed = JSON.parse(cached);
                // Check if cache is still valid
                if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
                    await this.client.del(key);
                    return null;
                }
                return parsed.data;
            }
            return null;
        } catch (error) {
            logger.error('Cache get error:', error);
            return null;
        }
    }

    async set(key, response, ttlSeconds = 3600) {
        try {
            // Adjust TTL based on response type
            const adjustedTTL = this.calculateTTL(response, ttlSeconds);

            const cacheData = {
                data: response,
                cachedAt: Date.now(),
                expiresAt: Date.now() + (adjustedTTL * 1000)
            };

            await this.client.setex(key, adjustedTTL, JSON.stringify(cacheData));
            return true;
        } catch (error) {
            logger.error('Cache set error:', error);
            return false;
        }
    }

    calculateTTL(response, defaultTTL) {
        // Location-specific responses should cache shorter
        if (response.context?.mode === 'companion') {
            return Math.min(defaultTTL, 1800); // 30 minutes max
        }

        // Planning responses can cache longer
        if (response.context?.mode === 'planning') {
            return Math.max(defaultTTL, 7200); // 2 hours min
        }

        // Translation responses cache for a long time
        if (response.type === 'translation') {
            return 86400; // 24 hours
        }

        return defaultTTL;
    }

    async invalidatePattern(pattern) {
        try {
            const keys = await this.client.keys(pattern);
            if (keys.length > 0) {
                await this.client.del(...keys);
            }
            return keys.length;
        } catch (error) {
            logger.error('Cache invalidation error:', error);
            return 0;
        }
    }

    // Cache warming - pre-load common responses
    async warmCache(commonQueries) {
        logger.info('Warming AI response cache...');

        const queries = [
            { message: "Find restaurants near me", context: { mode: 'companion' } },
            { message: "Plan a trip to Paris", context: { mode: 'planning' } },
            { message: "What's the weather like?", context: { mode: 'companion' } },
            { message: "Translate hello to Spanish", context: { mode: 'companion' } },
            ...commonQueries
        ];

        // This would be called during app startup
        for (const query of queries) {
            const key = ResponseCache.generateKey(query.message, query.context, 'system');
            const exists = await this.get(key);
            if (!exists) {
                // Pre-generate response (implement based on your AI service)
                logger.info(`Pre-warming cache for: ${query.message}`);
            }
        }
    }
}

module.exports = new ResponseCache();
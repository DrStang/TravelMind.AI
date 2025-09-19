# 🚀 TravelMind.ai Backend Setup Guide

## Complete Backend Architecture with Ollama AI & MariaDB

This guide provides everything you need to deploy TravelMind.ai with a production-ready backend featuring Ollama AI integration and MariaDB database.

## 📋 Prerequisites

- **Node.js** 18+
- **Docker & Docker Compose** (recommended)
- **Git**
- **4GB+ RAM** (for AI model)
- **GPU** (optional, for faster AI inference)

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend│ ── │   Nginx Proxy   │ ── │   Express API   │
│   (Port 3000)  │    │   (Port 80)     │    │   (Port 3001)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
                       ┌─────────────────┐             │
                       │     Ollama AI   │ ←───────────┤
                       │   (Port 11434)  │             │
                       └─────────────────┘             │
                                                        │
┌─────────────────┐    ┌─────────────────┐             │
│     MariaDB     │ ←── │      Redis      │ ←───────────┘
│   (Port 3306)  │    │   (Port 6379)   │
└─────────────────┘    └─────────────────┘
```

## ⚡ Quick Start (5 minutes)

### 1. Clone and Setup
```bash
# Clone the repository
git clone https://github.com/your-org/travelmind-ai.git
cd travelmind-ai

# Make setup script executable and run it
chmod +x setup.sh
./setup.sh
```

### 2. Logging Configuration
```javascript
// winston logger setup
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'travelmind-api' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});
```

### 3. Prometheus Metrics
```javascript
// metrics/prometheus.js
const promClient = require('prom-client');
const register = new promClient.Registry();

// Custom metrics
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

const aiResponseTime = new promClient.Histogram({
  name: 'ai_response_time_seconds',
  help: 'AI response time in seconds',
  labelNames: ['model', 'mode'],
  registers: [register]
});

// Expose metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});
```

## 🔧 Advanced Features

### 1. AI Model Switching
```javascript
// Dynamic model selection based on query complexity
class ModelSelector {
  static selectModel(message, context) {
    const wordCount = message.split(' ').length;
    const complexity = this.analyzeComplexity(message);
    
    if (complexity === 'high' || wordCount > 100) {
      return 'llama2:13b'; // Larger model for complex queries
    } else if (context.mode === 'companion') {
      return 'mistral'; // Fast model for real-time responses
    } else {
      return 'llama2'; // Default model
    }
  }
  
  static analyzeComplexity(message) {
    const complexKeywords = ['analyze', 'compare', 'detailed', 'comprehensive'];
    const hasComplexKeywords = complexKeywords.some(keyword => 
      message.toLowerCase().includes(keyword)
    );
    
    return hasComplexKeywords ? 'high' : 'normal';
  }
}
```

### 2. Smart Caching Strategy
```javascript
// Intelligent response caching
class ResponseCache {
  static generateKey(message, context) {
    const normalized = message.toLowerCase().trim();
    const contextKey = JSON.stringify({
      mode: context.mode,
      location: context.location?.name,
      preferences: context.user?.preferences?.sort()
    });
    
    return `ai:${crypto.createHash('md5')
      .update(normalized + contextKey)
      .digest('hex')}`;
  }
  
  static async get(key) {
    const cached = await redis.get(key);
    return cached ? JSON.parse(cached) : null;
  }
  
  static async set(key, response, ttl = 3600) {
    // Cache longer for general queries, shorter for location-specific ones
    const adjustedTTL = response.context.mode === 'companion' ? 1800 : ttl;
    await redis.setex(key, adjustedTTL, JSON.stringify(response));
  }
}
```

### 3. Background Job Processing
```javascript
// jobs/index.js - Background job processing
const Queue = require('bull');
const redis = require('redis');

const aiQueue = new Queue('ai processing', {
  redis: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT
  }
});

// Process AI analysis jobs
aiQueue.process('analyze-memories', async (job) => {
  const { userId, memories } = job.data;
  const analysis = await ollama.analyzeMemories(memories);
  
  // Save analysis to database
  await database.query(`
    UPDATE users SET analysis_data = ? WHERE id = ?
  `, [JSON.stringify(analysis), userId]);
  
  // Send notification to user
  await notificationService.send(userId, {
    title: 'Memory Analysis Complete',
    message: 'Your travel insights are ready!',
    type: 'analysis_complete'
  });
});

// Schedule periodic tasks
const cron = require('node-cron');

cron.schedule('0 2 * * *', async () => {
  // Daily cleanup of old conversations
  await database.query(`
    DELETE FROM ai_conversations 
    WHERE created_at < DATE_SUB(NOW(), INTERVAL 90 DAY)
  `);
  
  // Generate analytics reports
  await generateDailyAnalytics();
});
```

## 🌍 Multi-Language Support

### AI Translation Integration
```javascript
// Enhanced translation service
class TranslationService {
  static async detectLanguage(text) {
    const response = await ollama.chat(
      `Detect the language of this text and respond with just the language name: "${text}"`,
      { temperature: 0.1, max_tokens: 10 }
    );
    
    return response.message.trim();
  }
  
  static async translateWithContext(text, targetLang, context) {
    const prompt = `Translate this ${context.type || 'text'} to ${targetLang}:

"${text}"

Context: ${context.description || 'General translation'}
${context.type === 'menu' ? 'This is from a restaurant menu.' : ''}
${context.type === 'sign' ? 'This is from a street sign or notice.' : ''}

Provide:
1. Direct translation
2. Cultural notes (if relevant)
3. Pronunciation guide (if helpful)

Format as JSON:
{
  "translation": "...",
  "pronunciation": "...",
  "cultural_notes": "...",
  "confidence": 0.95
}`;

    const response = await ollama.chat(prompt, { 
      temperature: 0.2,
      max_tokens: 500 
    });
    
    try {
      return JSON.parse(response.message);
    } catch (error) {
      return {
        translation: response.message,
        confidence: 0.8
      };
    }
  }
}
```

## 📱 Mobile API Considerations

### 1. Offline-First Design
```javascript
// Sync service for mobile offline support
class SyncService {
  static async queueOfflineAction(userId, action) {
    await database.query(`
      INSERT INTO offline_actions (user_id, action_type, action_data, created_at)
      VALUES (?, ?, ?, NOW())
    `, [userId, action.type, JSON.stringify(action.data)]);
  }
  
  static async processOfflineActions(userId) {
    const actions = await database.query(`
      SELECT * FROM offline_actions 
      WHERE user_id = ? AND processed = FALSE
      ORDER BY created_at ASC
    `, [userId]);
    
    for (const action of actions) {
      try {
        await this.executeAction(action);
        await database.query(`
          UPDATE offline_actions SET processed = TRUE WHERE id = ?
        `, [action.id]);
      } catch (error) {
        logger.error('Failed to process offline action:', error);
      }
    }
  }
}
```

### 2. Push Notifications
```javascript
// Push notification service
const admin = require('firebase-admin');

class NotificationService {
  static async sendToDevice(deviceToken, notification) {
    const message = {
      token: deviceToken,
      notification: {
        title: notification.title,
        body: notification.message
      },
      data: {
        type: notification.type,
        tripId: notification.tripId || '',
        timestamp: new Date().toISOString()
      },
      android: {
        priority: 'high',
        notification: {
          icon: 'ic_notification',
          color: '#3B82F6'
        }
      },
      apns: {
        payload: {
          aps: {
            badge: 1,
            sound: 'default'
          }
        }
      }
    };
    
    return await admin.messaging().send(message);
  }
  
  static async sendLocationBasedAlert(userId, location, alert) {
    const user = await database.findById('users', userId);
    if (user && user.push_token) {
      await this.sendToDevice(user.push_token, {
        title: `🌍 ${location.name}`,
        message: alert.message,
        type: 'location_alert',
        data: { location, alert }
      });
    }
  }
}
```

## 🔍 Advanced Analytics

### 1. User Behavior Analytics
```javascript
// Analytics service
class AnalyticsService {
  static async trackEvent(userId, eventType, data) {
    await database.query(`
      INSERT INTO analytics_events (user_id, event_type, event_data, created_at)
      VALUES (?, ?, ?, NOW())
    `, [userId, eventType, JSON.stringify(data)]);
  }
  
  static async getUserInsights(userId, timeframe = '30d') {
    const query = `
      SELECT 
        event_type,
        COUNT(*) as count,
        AVG(CASE WHEN JSON_EXTRACT(event_data, '$.response_time') IS NOT NULL 
            THEN JSON_EXTRACT(event_data, '$.response_time') END) as avg_response_time
      FROM analytics_events 
      WHERE user_id = ? 
        AND created_at > DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY event_type
      ORDER BY count DESC
    `;
    
    const days = parseInt(timeframe.replace('d', ''));
    return await database.query(query, [userId, days]);
  }
  
  static async getTravelPatterns(userId) {
    const destinations = await database.query(`
      SELECT destination, COUNT(*) as visit_count, AVG(budget) as avg_budget
      FROM trips 
      WHERE user_id = ? AND status IN ('completed', 'active')
      GROUP BY destination
      ORDER BY visit_count DESC
    `, [userId]);
    
    const preferences = await database.query(`
      SELECT 
        JSON_UNQUOTE(JSON_EXTRACT(memories.tags, '$[*]')) as tag,
        COUNT(*) as frequency,
        AVG(rating) as avg_rating
      FROM memories 
      WHERE user_id = ?
      GROUP BY tag
      ORDER BY frequency DESC
      LIMIT 10
    `, [userId]);
    
    return { destinations, preferences };
  }
}
```

### 2. AI Performance Analytics
```javascript
// AI performance monitoring
class AIMetrics {
  static async recordResponse(userId, model, responseTime, success) {
    await database.query(`
      INSERT INTO ai_metrics (user_id, model_used, response_time_ms, success, created_at)
      VALUES (?, ?, ?, ?, NOW())
    `, [userId, model, responseTime, success]);
  }
  
  static async getModelPerformance(timeframe = '7d') {
    const query = `
      SELECT 
        model_used,
        COUNT(*) as total_requests,
        AVG(response_time_ms) as avg_response_time,
        (SUM(success) / COUNT(*)) * 100 as success_rate,
        MIN(created_at) as first_request,
        MAX(created_at) as last_request
      FROM ai_metrics 
      WHERE created_at > DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY model_used
      ORDER BY total_requests DESC
    `;
    
    const days = parseInt(timeframe.replace('d', ''));
    return await database.query(query, [days]);
  }
}
```

## 🚨 Error Handling & Recovery

### 1. Circuit Breaker Pattern
```javascript
// Circuit breaker for AI service
class CircuitBreaker {
  constructor(options = {}) {
    this.failureThreshold = options.failureThreshold || 5;
    this.resetTimeout = options.resetTimeout || 60000;
    this.state = 'CLOSED'; // CLOSED, OPEN, HALF_OPEN
    this.failureCount = 0;
    this.lastFailureTime = null;
  }
  
  async execute(operation) {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime >= this.resetTimeout) {
        this.state = 'HALF_OPEN';
        this.failureCount = 0;
      } else {
        throw new Error('Circuit breaker is OPEN');
      }
    }
    
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }
  
  onSuccess() {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }
  
  onFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();
    
    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
    }
  }
}

const aiCircuitBreaker = new CircuitBreaker({
  failureThreshold: 3,
  resetTimeout: 30000
});
```

### 2. Graceful Degradation
```javascript
// Fallback service when AI is unavailable
class FallbackService {
  static getResponse(message, context) {
    const fallbacks = {
      planning: this.getPlanningFallback(message, context),
      companion: this.getCompanionFallback(message, context),
      memory: this.getMemoryFallback(message, context)
    };
    
    return fallbacks[context.mode] || this.getGenericFallback();
  }
  
  static getPlanningFallback(message, context) {
    if (message.toLowerCase().includes('flight')) {
      return {
        message: "I'm currently unable to access AI services, but here are some reliable flight booking sites:\n\n• Google Flights - Compare prices across airlines\n• Kayak - Price alerts and flexible dates\n• Skyscanner - Budget and premium options\n\nI'll be back online shortly to provide personalized recommendations!",
        quickActions: ['Google Flights', 'Kayak', 'Skyscanner']
      };
    }
    
    if (message.toLowerCase().includes('hotel')) {
      return {
        message: "While my AI is temporarily offline, you can find great accommodations at:\n\n• Booking.com - Wide selection with free cancellation\n• Hotels.com - Loyalty rewards program\n• Airbnb - Unique stays and local experiences\n\nI'll help you with detailed recommendations once I'm back!",
        quickActions: ['Booking.com', 'Hotels.com', 'Airbnb']
      };
    }
    
    return this.getGenericPlanningFallback();
  }
  
  static getCompanionFallback(message, context) {
    if (context.location) {
      return {
        message: `I'm temporarily offline, but you're in ${context.location.name}! Try these resources:\n\n• Google Maps - Find nearby restaurants and attractions\n• TripAdvisor - Read reviews and get recommendations\n• Local tourism office for insider tips\n\nI'll be back soon with personalized suggestions!`,
        quickActions: ['Google Maps', 'TripAdvisor', 'Get Directions']
      };
    }
    
    return this.getGenericCompanionFallback();
  }
}
```

## 🎯 Production Deployment Checklist

### Pre-Deployment
- [ ] **Environment Variables**: All production secrets configured
- [ ] **Database**: MariaDB optimized with proper indexes
- [ ] **AI Model**: Ollama model pulled and tested
- [ ] **SSL Certificates**: HTTPS configured with valid certificates
- [ ] **Monitoring**: Health checks and metrics collection setup
- [ ] **Backup Strategy**: Database and file backups automated
- [ ] **Load Testing**: API endpoints tested under load
- [ ] **Security Scan**: Vulnerability assessment completed

### Deployment Steps
```bash
# 1. Deploy infrastructure
docker-compose -f docker-compose.prod.yml up -d

# 2. Run database migrations
docker exec travelmind-api npm run db:migrate

# 3. Pull AI models
docker exec travelmind-ollama ollama pull llama2
docker exec travelmind-ollama ollama pull mistral

# 4. Verify all services
curl https://yourdomain.com/api/health

# 5. Run smoke tests
npm run test:smoke

# 6. Enable monitoring
docker-compose --profile monitoring up -d
```

### Post-Deployment
- [ ] **Monitoring Alerts**: Set up alerts for critical metrics
- [ ] **Log Aggregation**: Centralized logging configured
- [ ] **Performance Baseline**: Establish performance benchmarks
- [ ] **Documentation**: API docs updated and accessible
- [ ] **User Training**: Support team trained on new features

## 📞 Support & Troubleshooting

### Common Issues

**1. Ollama Connection Failed**
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# If not responding, restart the service
docker restart travelmind-ollama

# Check logs for errors
docker logs travelmind-ollama
```

**2. Database Connection Issues**
```bash
# Test database connectivity
docker exec travelmind-db mysql -u travelmind -p -e "SHOW DATABASES;"

# Check database logs
docker logs travelmind-db

# Verify environment variables
docker exec travelmind-api env | grep DB_
```

**3. High Memory Usage**
```bash
# Monitor AI model memory usage
docker stats travelmind-ollama

# Switch to smaller model if needed
docker exec travelmind-ollama ollama pull mistral
# Update OLLAMA_MODEL=mistral in environment
```

**4. Slow AI Responses**
```bash
# Check AI service performance
curl -w "@curl-format.txt" -s http://localhost:11434/api/generate

# Consider GPU acceleration
docker run --gpus all -d ollama/ollama

# Or switch to faster model
OLLAMA_MODEL=mistral
```

### Performance Tuning

**Database Optimization:**
```sql
-- Analyze slow queries
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- Optimize frequently used queries
EXPLAIN SELECT * FROM ai_conversations WHERE user_id = ?;

-- Add missing indexes
CREATE INDEX idx_conversations_user_date ON ai_conversations(user_id, created_at);
```

**AI Service Optimization:**
```bash
# Increase Ollama parallel processing
export OLLAMA_NUM_PARALLEL=4

# Optimize model loading
export OLLAMA_MAX_LOADED_MODELS=2

# Use SSD for model storage
docker run -v /fast-ssd/ollama:/root/.ollama ollama/ollama
```

---

## 🎉 Congratulations!

You now have a complete, production-ready backend for TravelMind.ai with:

✅ **Advanced AI Integration** with Ollama  
✅ **Scalable Database** with MariaDB  
✅ **Real-time Features** with WebSocket  
✅ **Comprehensive API** with authentication  
✅ **Production Deployment** with Docker  
✅ **Monitoring & Analytics** built-in

### Next Steps:
1. **Deploy to your preferred cloud platform**
2. **Configure your custom AI models**
3. **Set up monitoring and alerts**
4. **Launch and iterate based on user feedback**

For support, check the troubleshooting section or reach out to the development team!

🚀 **Happy travels with TravelMind.ai!** 🌍 Configure Environment
```bash
# Edit the .env file with your settings
nano .env

# Required: Set at least these variables
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters
DB_PASSWORD=your_secure_database_password
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

### 3. Start All Services
```bash
# Start all services with Docker
docker-compose up -d

# Or start individual services
docker-compose up -d mariadb redis ollama  # Infrastructure
docker-compose up -d api                   # API server
docker-compose up -d frontend              # Frontend app
```

### 4. Initialize AI Model
```bash
# Pull and start the AI model (this may take 5-10 minutes)
docker exec travelmind-ollama ollama pull llama2

# Test the AI service
curl http://localhost:11434/api/tags
```

### 5. Verify Setup
```bash
# Check all services are healthy
curl http://localhost:3001/health

# Expected response:
# {
#   "status": "healthy",
#   "services": {
#     "database": "connected",
#     "ai": "connected"
#   }
# }
```

## 🎯 API Endpoints Overview

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token

### AI Services
- `POST /api/ai/chat` - Main AI chat interface
- `POST /api/ai/generate-itinerary` - AI trip planning
- `POST /api/ai/analyze-memories` - Travel memory analysis
- `POST /api/ai/nearby-recommendations` - Location-based suggestions
- `POST /api/ai/translate` - AI-powered translation

### Trip Management
- `GET /api/trips` - List user trips
- `POST /api/trips` - Create new trip
- `PUT /api/trips/:id` - Update trip
- `DELETE /api/trips/:id` - Delete trip

### Memory & Analytics
- `GET /api/memories` - Get travel memories
- `POST /api/memories` - Create memory
- `GET /api/analytics/dashboard` - User analytics

## 🤖 Ollama AI Models

### Recommended Models

**For General Travel Assistance:**
```bash
# Best all-around model (4GB RAM)
docker exec travelmind-ollama ollama pull llama2

# Larger, higher quality model (8GB RAM)
docker exec travelmind-ollama ollama pull llama2:13b

# Fast and efficient model (2GB RAM)
docker exec travelmind-ollama ollama pull mistral
```

**For Specialized Tasks:**
```bash
# Better for technical queries and code
docker exec travelmind-ollama ollama pull codellama

# Optimized for conversations
docker exec travelmind-ollama ollama pull neural-chat

# Good for creative writing and stories
docker exec travelmind-ollama ollama pull vicuna
```

### Model Configuration
```bash
# Set default model in .env
OLLAMA_MODEL=llama2

# Or configure per-request in API calls
{
  "message": "Plan a trip to Paris",
  "context": {
    "model": "mistral",  # Override default model
    "temperature": 0.8   # Control creativity
  }
}
```

## 💾 Database Schema

### Key Tables

**Users Table:**
```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  preferences JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Trips Table:**
```sql
CREATE TABLE trips (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  destination VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  budget DECIMAL(10,2),
  itinerary JSON,
  status ENUM('planning', 'active', 'completed') DEFAULT 'planning'
);
```

**AI Conversations Table:**
```sql
CREATE TABLE ai_conversations (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  user_message TEXT NOT NULL,
  ai_response TEXT NOT NULL,
  context JSON,
  model_used VARCHAR(100),
  response_time_ms INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔧 Configuration Options

### Environment Variables

**Core Configuration:**
```bash
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://yourdomain.com
```

**Database:**
```bash
DB_HOST=localhost
DB_PORT=3306
DB_NAME=travelmind_db
DB_USER=travelmind
DB_PASSWORD=your_secure_password
DB_CONNECTION_LIMIT=20
```

**AI Configuration:**
```bash
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama2
OLLAMA_TIMEOUT=30000
```

**Security:**
```bash
JWT_SECRET=your-64-character-secret-key
JWT_EXPIRES_IN=7d
BCRYPT_ROUNDS=12
```

## 📊 Real-Time Features

### WebSocket Integration
```javascript
// Frontend connection
import io from 'socket.io-client';
const socket = io('http://localhost:3001', {
  auth: { token: userToken }
});

// Real-time AI chat
socket.emit('ai_chat_message', {
  message: 'Find restaurants near me',
  context: { mode: 'companion', location: { lat, lng } }
});

socket.on('ai_chat_response', (response) => {
  console.log('AI Response:', response.message);
});

// Location-based recommendations
socket.emit('location_update', { latitude, longitude });
socket.on('nearby_recommendations', (recommendations) => {
  // Update UI with nearby suggestions
});
```

## 🚀 Deployment Options

### 1. Docker Deployment (Recommended)
```bash
# Production deployment
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# With monitoring stack
docker-compose --profile monitoring up -d
```

### 2. Manual Deployment
```bash
# Install dependencies
npm install --production

# Run database migrations
npm run db:migrate

# Start services
npm start
```

### 3. Cloud Deployment

**AWS Setup:**
```bash
# Deploy to AWS ECS
aws ecs create-cluster --cluster-name travelmind-cluster

# Or use AWS App Runner
aws apprunner create-service --source-configuration '{
  "ImageRepository": {
    "ImageIdentifier": "your-docker-image",
    "ImageConfiguration": {
      "Port": "3001"
    }
  }
}'
```

**Google Cloud:**
```bash
# Deploy to Google Cloud Run
gcloud run deploy travelmind-api \
  --image gcr.io/your-project/travelmind-api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

## 📈 Performance Optimization

### 1. Database Optimization
```sql
-- Add indexes for common queries
CREATE INDEX idx_trips_user_status ON trips(user_id, status);
CREATE INDEX idx_memories_user_date ON memories(user_id, memory_date);
CREATE INDEX idx_conversations_user ON ai_conversations(user_id, created_at);

-- Enable query cache
SET GLOBAL query_cache_type = ON;
SET GLOBAL query_cache_size = 268435456; -- 256MB
```

### 2. Redis Caching
```javascript
// Cache AI responses
const redis = require('redis');
const client = redis.createClient();

// Cache frequent AI responses
const cacheKey = `ai_response:${hash(userMessage)}`;
const cachedResponse = await client.get(cacheKey);

if (cachedResponse) {
  return JSON.parse(cachedResponse);
}

const aiResponse = await ollama.chat(message, context);
await client.setex(cacheKey, 3600, JSON.stringify(aiResponse)); // 1 hour cache
```

### 3. Ollama Optimization
```bash
# Optimize Ollama for production
export OLLAMA_MAX_LOADED_MODELS=2
export OLLAMA_NUM_PARALLEL=4
export OLLAMA_MAX_QUEUE=512

# Use GPU acceleration
docker run -d --gpus=all -v ollama:/root/.ollama -p 11434:11434 ollama/ollama
```

## 🔒 Security Configuration

### 1. API Security
```javascript
// Rate limiting
const rateLimit = require('express-rate-limit');
app.use('/api/ai', rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 AI requests per minute
  message: 'AI request limit exceeded'
}));

// Request validation
const Joi = require('joi');
const chatSchema = Joi.object({
  message: Joi.string().required().min(1).max(2000),
  context: Joi.object().default({})
});
```

### 2. Database Security
```sql
-- Create dedicated user with limited permissions
CREATE USER 'travelmind'@'%' IDENTIFIED BY 'secure_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON travelmind_db.* TO 'travelmind'@'%';
FLUSH PRIVILEGES;
```

### 3. Environment Security
```bash
# Use secrets management in production
# AWS Secrets Manager, Azure Key Vault, Google Secret Manager

# Rotate JWT secrets regularly
JWT_SECRET=$(openssl rand -hex 32)

# Use strong database passwords
DB_PASSWORD=$(openssl rand -base64 32)
```

## 🧪 Testing

### API Testing
```bash
# Install testing dependencies
npm install --save-dev jest supertest

# Run tests
npm test

# Run with coverage
npm run test:coverage
```

### Example Tests
```javascript
// tests/ai.test.js
describe('AI Chat API', () => {
  test('should return AI response for valid message', async () => {
    const response = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({
        message: 'Plan a trip to Paris',
        context: { mode: 'planning' }
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.message).toBeDefined();
  });
});
```

## 📊 Monitoring & Logging

### 1. Application Monitoring
```javascript
// Health check endpoint
app.get('/health', async (req, res) => {
  const checks = {
    database: await database.testConnection(),
    ai: await ollama.healthCheck(),
    redis: await redis.ping()
  };
  
  const isHealthy = Object.values(checks).every(check => check);
  
  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    services: checks,
    uptime: process.uptime()
  });
});
```

### 2.

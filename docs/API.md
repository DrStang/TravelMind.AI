# 📚 TravelMind.ai API Documentation

## Base URL
```
Development: http://localhost:3001/api
Production: https://api.travelmind.ai/api
```

## Authentication
All authenticated endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/logout` - User logout

### AI Services
- `POST /ai/chat` - Main AI chat interface
- `POST /ai/generate-itinerary` - AI trip planning
- `POST /ai/analyze-memories` - Travel memory analysis
- `POST /ai/nearby-recommendations` - Location-based suggestions
- `POST /ai/translate` - AI-powered translation
- `GET /ai/conversation-history` - Get chat history
- `GET /ai/models` - List available AI models
- `GET /ai/health` - Check AI service health

### Trip Management
- `GET /trips` - List user trips
- `POST /trips` - Create new trip
- `GET /trips/:id` - Get trip details
- `PUT /trips/:id` - Update trip
- `DELETE /trips/:id` - Delete trip

### Memory Management
- `GET /memories` - List user memories
- `POST /memories` - Create new memory
- `GET /memories/:id` - Get memory details
- `PUT /memories/:id` - Update memory
- `DELETE /memories/:id` - Delete memory

### User Management
- `GET /users/profile` - Get user profile
- `PUT /users/profile` - Update user profile
- `POST /users/avatar` - Upload avatar
- `GET /users/preferences` - Get user preferences
- `PUT /users/preferences` - Update preferences

### Analytics
- `GET /analytics/dashboard` - User dashboard data
- `GET /analytics/travel-stats` - Travel statistics
- `POST /analytics/event` - Track analytics event

## WebSocket Events

### Connection
Connect to `/socket.io` with authentication:
```javascript
const socket = io('http://localhost:3001', {
  auth: { token: 'your-jwt-token' }
});
```

### Events
- `ai_chat_message` - Send message to AI
- `ai_chat_response` - Receive AI response
- `location_update` - Update user location
- `nearby_recommendations` - Receive location recommendations
- `notification` - Receive real-time notifications

## Error Handling
All endpoints return errors in this format:
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

## Rate Limits
- General API: 100 requests per 15 minutes
- AI endpoints: 20 requests per minute
- Authentication: 10 requests per minute
  EOF
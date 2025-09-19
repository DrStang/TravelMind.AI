# 🌍 TravelMind.ai - Complete AI Travel Companion

Your intelligent travel companion powered by AI, featuring trip planning, real-time assistance, and travel memories.

## 🚀 Quick Start

```bash
# Clone the repository
git clone <your-repo-url>
cd travelmind-ai

# Setup everything (includes frontend + backend + database + AI)
chmod +x setup.sh
./setup.sh

# Start all services
docker-compose up -d

# Visit the application
open http://localhost:3000
```

## 📁 Project Structure

```
travelmind-ai/
├── frontend/                 # React.js frontend application
├── backend/                  # Node.js API server
├── docker/                   # Docker configuration files
├── docs/                     # Documentation
├── scripts/                  # Deployment and utility scripts
├── docker-compose.yml        # Complete stack orchestration
└── README.md                # This file
```

## 🎯 Features

- **🤖 AI-Powered Planning**: Intelligent trip itineraries with Ollama integration
- **🌍 Real-time Companion**: Location-based recommendations and live assistance
- **📸 Memory Management**: AI-generated travel stories and insights
- **💬 Smart Chat**: Context-aware AI assistant for all travel needs
- **📱 Mobile Ready**: Progressive Web App with offline support
- **🔒 Secure**: JWT authentication with role-based access
- **📊 Analytics**: Comprehensive travel analytics and insights

## 🏗️ Architecture

- **Frontend**: React 18 + Vite + TailwindCSS + Socket.IO
- **Backend**: Node.js + Express + MariaDB + Redis + Ollama AI
- **Database**: MariaDB with optimized schema and indexes
- **AI**: Ollama with multiple model support (Llama2, Mistral, etc.)
- **Caching**: Redis for sessions and response caching
- **Real-time**: WebSocket integration for live features
- **Deployment**: Docker Compose with production configuration

## 📖 Documentation

- [Frontend Setup](./frontend/README.md)
- [Backend API](./backend/README.md)
- [Deployment Guide](./docs/deployment.md)
- [API Documentation](./docs/API.md)
- [Contributing](./docs/development/CONTRIBUTING.md)

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details.

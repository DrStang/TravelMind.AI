#!/bin/bash

echo "🚀 Setting up TravelMind.ai Development Environment..."

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ Created .env file. Please edit it with your configuration."
else
    echo "✅ .env file already exists."
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p logs uploads docker/nginx docker/mariadb/init docker/redis

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install

# Install frontend dependencies
if [ -d "../frontend" ]; then
    echo "📦 Installing frontend dependencies..."
    cd ../frontend && npm install && cd ../backend
fi

# Set up Docker containers
if command -v docker-compose &> /dev/null; then
    echo "🐳 Starting Docker services..."
    docker-compose up -d mariadb redis ollama
    
    echo "⏳ Waiting for services to be ready..."
    sleep 10
    
    # Run database migrations
    echo "🗄️ Running database migrations..."
    npm run db:migrate
    
    echo "🌱 Seeding database with sample data..."
    npm run db:seed
    
    echo "✅ Setup complete!"
    echo ""
    echo "🎉 TravelMind.ai is ready for development!"
    echo ""
    echo "Next steps:"
    echo "1. Edit your .env file with the correct API keys"
    echo "2. Pull an Ollama model: docker exec travelmind-ollama ollama pull llama2"
    echo "3. Start the development server: npm run dev"
    echo "4. Visit http://localhost:3001/health to verify the API"
    echo ""
else
    echo "⚠️  Docker not found. Please install Docker and Docker Compose."
    echo "You can still run the application with local MariaDB and Redis installations."
fi

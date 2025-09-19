# 🚀 Deployment Guide

## Prerequisites
- Docker & Docker Compose
- 4GB+ RAM (for AI models)
- SSL certificates (for production)
- Domain name (optional)

## Quick Deployment

### 1. Clone and Setup
```bash
git clone <your-repo>
cd travelmind-ai
chmod +x setup.sh
./setup.sh
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with production values
```

### 3. Deploy
```bash
# Start all services
docker-compose up -d

# Pull AI model
docker exec travelmind-ollama ollama pull llama2

# Verify deployment
curl http://localhost/health
```

## Production Configuration

### Environment Variables
```bash
NODE_ENV=production
JWT_SECRET=your-64-character-secret
DB_PASSWORD=secure-database-password
FRONTEND_URL=https://yourdomain.com
```

### SSL Configuration
1. Obtain SSL certificates
2. Update nginx configuration
3. Redirect HTTP to HTTPS

### Monitoring
- Health checks: `/health`
- Metrics: `/metrics`
- Logs: `docker-compose logs`

## Cloud Deployment

### AWS
- Use ECS or EKS for container orchestration
- RDS for MariaDB
- ElastiCache for Redis
- ALB for load balancing

### Google Cloud
- Use Cloud Run or GKE
- Cloud SQL for database
- Memorystore for Redis
- Cloud Load Balancer

### Azure
- Use Container Instances or AKS
- Azure Database for MariaDB
- Azure Cache for Redis
- Application Gateway

## Scaling Considerations
- Horizontal scaling with load balancer
- Database read replicas
- Redis clustering
- CDN for static assets
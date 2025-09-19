# 🚀 Google Cloud Run Deployment Guide for TravelMind.ai

## Overview
Google Cloud Run will automatically:
- Build your Docker containers from GitHub
- Deploy them with auto-scaling
- Handle HTTPS and load balancing
- Restart on crashes
- Scale to zero when not used (save money!)

## 🎯 Architecture on Cloud Run

```
GitHub Repository
       ↓ (automatic builds)
Google Cloud Build
       ↓ (creates containers)
Cloud Run Services:
├── travelmind-frontend (React app)
├── travelmind-backend (Node.js API)
├── Cloud SQL (MariaDB) - managed database
├── Memory Store (Redis) - managed cache
└── Compute Engine (Ollama AI) - for AI models
```

## 📋 Prerequisites

1. **Google Cloud Account** (free $300 credit for new users)
2. **GitHub Repository** with your TravelMind.ai code
3. **Domain name** (optional, but recommended)

## 🚀 Step-by-Step Setup

### Step 1: Prepare Your Repository

First, let's modify your project for Cloud Run deployment:

```bash
# Create these files in your project root
```

#### `cloudbuild.yaml` (Tells Google how to build your app)
```yaml
# Google Cloud Build configuration
steps:
  # Build Frontend
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/travelmind-frontend', './frontend']
    id: 'build-frontend'

  # Build Backend  
  - name: 'gcr.io/cloud-builders/docker'
    args: ['build', '-t', 'gcr.io/$PROJECT_ID/travelmind-backend', './backend']
    id: 'build-backend'

  # Push Frontend
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/travelmind-frontend']
    id: 'push-frontend'
    waitFor: ['build-frontend']

  # Push Backend
  - name: 'gcr.io/cloud-builders/docker'
    args: ['push', 'gcr.io/$PROJECT_ID/travelmind-backend']
    id: 'push-backend'
    waitFor: ['build-backend']

  # Deploy Frontend to Cloud Run
  - name: 'gcr.io/cloud-builders/gcloud'
    args:
      - 'run'
      - 'deploy'
      - 'travelmind-frontend'
      - '--image'
      - 'gcr.io/$PROJECT_ID/travelmind-frontend'
      - '--region'
      - 'us-central1'
      - '--platform'
      - 'managed'
      - '--allow-unauthenticated'
      - '--port'
      - '3000'
      - '--memory'
      - '1Gi'
    id: 'deploy-frontend'
    waitFor: ['push-frontend']

  # Deploy Backend to Cloud Run
  - name: 'gcr.io/cloud-builders/gcloud'
    args:
      - 'run'
      - 'deploy'
      - 'travelmind-backend'
      - '--image'
      - 'gcr.io/$PROJECT_ID/travelmind-backend'
      - '--region'
      - 'us-central1'
      - '--platform'
      - 'managed'
      - '--allow-unauthenticated'
      - '--port'
      - '3001'
      - '--memory'
      - '2Gi'
      - '--set-env-vars'
      - 'NODE_ENV=production'
    id: 'deploy-backend'
    waitFor: ['push-backend']

timeout: '1200s'
options:
  machineType: 'E2_HIGHCPU_8'
```

#### `frontend/Dockerfile.cloudrun` (Optimized for Cloud Run)
```dockerfile
# Multi-stage build for Cloud Run
FROM node:18-alpine as builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Production stage with nginx
FROM nginx:alpine

# Copy built app
COPY --from=builder /app/dist /usr/share/nginx/html

# Custom nginx config for Cloud Run
COPY nginx.cloudrun.conf /etc/nginx/conf.d/default.conf

# Cloud Run expects to listen on PORT environment variable
EXPOSE 8080

CMD ["sh", "-c", "envsubst '$$PORT' < /etc/nginx/conf.d/default.conf > /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'"]
```

#### `frontend/nginx.cloudrun.conf` (Nginx config for Cloud Run)
```nginx
server {
    listen 8080;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/javascript application/json;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;

    # Handle React routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Health check for Cloud Run
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
}
```

#### `backend/Dockerfile.cloudrun` (Backend optimized for Cloud Run)
```dockerfile
FROM node:18-alpine

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
RUN chown -R nodejs:nodejs /app
USER nodejs

# Cloud Run port
EXPOSE 8080

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "src/server.js"]
```

### Step 2: Update Backend for Cloud Run

#### `backend/src/server.js` (Update for Cloud Run)
```javascript
const express = require('express');
const cors = require('cors');
// ... other imports

const app = express();

// Cloud Run specific configurations
const PORT = process.env.PORT || 8080; // Cloud Run uses PORT env var
const isDevelopment = process.env.NODE_ENV !== 'production';

// CORS - allow your Cloud Run frontend
app.use(cors({
  origin: [
    'https://travelmind-frontend-[hash]-uc.a.run.app', // Your Cloud Run frontend URL
    'http://localhost:3000' // Local development
  ],
  credentials: true
}));

// ... rest of your app setup

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 TravelMind API running on port ${PORT}`);
});
```

## 🎛️ Google Cloud Console Setup

### Step 1: Create New Project
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click "Select a Project" → "New Project"
3. Name: `travelmind-ai`
4. Click "Create"

### Step 2: Enable Required APIs
```bash
# Run these in Google Cloud Shell (click shell icon in console)
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable redis.googleapis.com
gcloud services enable compute.googleapis.com
```

### Step 3: Set Up GitHub Connection
1. Go to **Cloud Build** → **Triggers**
2. Click **"Connect Repository"**
3. Select **GitHub** → **Authenticate**
4. Choose your `travelmind-ai` repository
5. Click **"Connect"**

### Step 4: Create Build Trigger
1. In **Cloud Build Triggers**, click **"Create Trigger"**
2. **Name**: `deploy-travelmind`
3. **Event**: Push to a branch
4. **Source**: Your connected repository
5. **Branch**: `^main$`
6. **Configuration**: Cloud Build configuration file
7. **Location**: `cloudbuild.yaml`
8. Click **"Create"**

## 🗄️ Set Up Managed Database (Cloud SQL)

### Option 1: Using Console (Easier)
1. Go to **SQL** in Cloud Console
2. Click **"Create Instance"**
3. Choose **MySQL** (compatible with MariaDB)
4. **Instance ID**: `travelmind-db`
5. **Password**: Set a strong password
6. **Region**: `us-central1` (same as Cloud Run)
7. **Machine type**: `db-f1-micro` (cheapest, good for testing)
8. Click **"Create"**

### Option 2: Using Command Line
```bash
# In Google Cloud Shell
gcloud sql instances create travelmind-db \
    --database-version=MYSQL_8_0 \
    --tier=db-f1-micro \
    --region=us-central1 \
    --root-password=your-secure-password

# Create application database
gcloud sql databases create travelmind_db --instance=travelmind-db

# Create application user
gcloud sql users create travelmind \
    --instance=travelmind-db \
    --password=your-app-password
```

## 🧠 Set Up AI Service (Compute Engine for Ollama)

Since Cloud Run doesn't support GPU well for AI models, we'll use a small Compute Engine VM:

```bash
# Create VM for Ollama
gcloud compute instances create ollama-server \
    --zone=us-central1-a \
    --machine-type=e2-standard-2 \
    --image-family=ubuntu-2004-lts \
    --image-project=ubuntu-os-cloud \
    --boot-disk-size=50GB \
    --tags=ollama-server

# SSH into the VM and install Ollama
gcloud compute ssh ollama-server --zone=us-central1-a

# On the VM:
curl -fsSL https://ollama.com/install.sh | sh
sudo systemctl enable ollama
sudo systemctl start ollama

# Pull your AI model
ollama pull llama2

# Open firewall for Ollama
gcloud compute firewall-rules create ollama-allow \
    --allow tcp:11434 \
    --source-ranges 0.0.0.0/0 \
    --target-tags ollama-server
```

## 🔧 Environment Variables for Cloud Run

### Set Backend Environment Variables
```bash
# Get your database connection details
gcloud sql instances describe travelmind-db

# Set environment variables for your backend Cloud Run service
gcloud run services update travelmind-backend \
    --region=us-central1 \
    --set-env-vars="NODE_ENV=production,JWT_SECRET=your-super-secret-key,DB_HOST=/cloudsql/your-project:us-central1:travelmind-db,DB_NAME=travelmind_db,DB_USER=travelmind,DB_PASSWORD=your-app-password,OLLAMA_BASE_URL=http://OLLAMA_VM_EXTERNAL_IP:11434"
```

### Set Frontend Environment Variables
```bash
# Update frontend to point to backend
gcloud run services update travelmind-frontend \
    --region=us-central1 \
    --set-env-vars="VITE_API_BASE_URL=https://travelmind-backend-[hash]-uc.a.run.app/api"
```

## 🚀 Deploy Process

### Option 1: Automatic (Recommended)
1. **Push to GitHub main branch**:
   ```bash
   git add .
   git commit -m "Deploy to Cloud Run"
   git push origin main
   ```

2. **Watch the build**: Go to Cloud Build → History
3. **Get your URLs**: Go to Cloud Run → Services
   - Frontend: `https://travelmind-frontend-[hash]-uc.a.run.app`
   - Backend: `https://travelmind-backend-[hash]-uc.a.run.app`

### Option 2: Manual Deploy
```bash
# In Google Cloud Shell
git clone https://github.com/yourusername/travelmind-ai.git
cd travelmind-ai

# Build and deploy manually
gcloud builds submit --config cloudbuild.yaml
```

## 💰 Estimated Costs

### Monthly Costs (Light Usage):
```
Cloud Run Frontend: $0-5/month (scales to zero)
Cloud Run Backend: $5-15/month  
Cloud SQL (db-f1-micro): $7/month
Compute Engine (e2-standard-2): $25/month (for AI)
Cloud Build: $0 (120 builds/day free)
Total: ~$37-52/month
```

### Cost Optimization Tips:
1. **Use Cloud Run's scale-to-zero** (only pay when used)
2. **Start with smallest Cloud SQL instance**
3. **Consider preemptible VM** for Ollama (60% cheaper)
4. **Use Cloud Storage** for file uploads instead of persistent disks

## 🎯 Custom Domain Setup

### Add Custom Domain
1. Go to **Cloud Run** → **Manage Custom Domains**
2. Click **"Add Mapping"**
3. Select your service
4. Enter your domain: `api.yourdomain.com`
5. Follow DNS setup instructions

### Example DNS Setup:
```
# Add these CNAME records to your domain:
api.yourdomain.com → ghs.googlehosted.com
www.yourdomain.com → ghs.googlehosted.com
```

## 🔍 Monitoring & Debugging

### View Logs:
```bash
# Backend logs
gcloud logs tail "projects/your-project/logs/run.googleapis.com%2Fstderr" \
    --filter="resource.labels.service_name=travelmind-backend"

# Frontend logs  
gcloud logs tail "projects/your-project/logs/run.googleapis.com%2Fstderr" \
    --filter="resource.labels.service_name=travelmind-frontend"
```

### Monitor Performance:
1. Go to **Cloud Run** → **Your Service** → **Metrics**
2. Watch: Request count, Response time, Memory usage
3. Set up **Alerting** for errors or high latency

## 🚨 Troubleshooting

### Common Issues:

1. **Build Fails**:
   ```bash
   # Check build logs
   gcloud builds list
   gcloud builds log BUILD_ID
   ```

2. **Service Won't Start**:
   ```bash
   # Check service logs
   gcloud run services logs read travelmind-backend --region=us-central1
   ```

3. **Database Connection Issues**:
   ```bash
   # Test database connection
   gcloud sql connect travelmind-db --user=root
   ```

4. **CORS Errors**:
   - Update backend CORS settings with your actual Cloud Run URLs
   - Frontend and backend must use HTTPS in production

## ✅ Deployment Checklist

- [ ] Repository has `cloudbuild.yaml`
- [ ] Dockerfiles are optimized for Cloud Run
- [ ] GitHub repository connected to Cloud Build
- [ ] Build trigger created
- [ ] Cloud SQL database created and configured
- [ ] Ollama VM running with firewall rules
- [ ] Environment variables set for both services
- [ ] Custom domain configured (optional)
- [ ] Monitoring and alerting set up

## 🎉 Success!

After following this guide, you'll have:
- ✅ **Auto-deploying** from GitHub
- ✅ **Auto-scaling** web services
- ✅ **Managed database** with backups
- ✅ **AI service** running on dedicated VM
- ✅ **HTTPS** automatically handled
- ✅ **Monitoring** and logging built-in

Your TravelMind.ai app will be live at your Cloud Run URLs, automatically building and deploying every time you push to GitHub!

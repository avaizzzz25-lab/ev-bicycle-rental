#!/bin/bash

# EV Bicycle Rental App Deployment Script
# This script builds and deploys the application using Docker

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="ev-bicycle-rental"
VERSION=${1:-latest}
ENVIRONMENT=${2:-production}

echo -e "${BLUE}🚀 Starting deployment of $APP_NAME v$VERSION for $ENVIRONMENT environment${NC}"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker and try again.${NC}"
    exit 1
fi

# Check if required files exist
if [ ! -f "Dockerfile" ]; then
    echo -e "${RED}❌ Dockerfile not found${NC}"
    exit 1
fi

if [ ! -f "docker-compose.prod.yml" ]; then
    echo -e "${RED}❌ docker-compose.prod.yml not found${NC}"
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating from template...${NC}"
    cp .env.production .env
    echo -e "${YELLOW}⚠️  Please update .env with your production values before continuing${NC}"
    read -p "Press Enter to continue or Ctrl+C to exit..."
fi

# Stop existing containers
echo -e "${YELLOW}🛑 Stopping existing containers...${NC}"
docker-compose -f docker-compose.prod.yml down --remove-orphans || true

# Remove old images (optional)
read -p "Remove old Docker images? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}🗑️  Removing old images...${NC}"
    docker image prune -f
    docker rmi $(docker images "$APP_NAME" -q) 2>/dev/null || true
fi

# Build the application
echo -e "${BLUE}🔨 Building Docker image...${NC}"
docker build -t "$APP_NAME:$VERSION" -t "$APP_NAME:latest" .

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Docker image built successfully${NC}"
else
    echo -e "${RED}❌ Docker build failed${NC}"
    exit 1
fi

# Run database migrations (if needed)
echo -e "${BLUE}📊 Starting database...${NC}"
docker-compose -f docker-compose.prod.yml up -d mongodb redis

# Wait for database to be ready
echo -e "${YELLOW}⏳ Waiting for database to be ready...${NC}"
sleep 10

# Start the application
echo -e "${BLUE}🚀 Starting application...${NC}"
docker-compose -f docker-compose.prod.yml up -d

# Wait for application to start
echo -e "${YELLOW}⏳ Waiting for application to start...${NC}"
sleep 15

# Health check
echo -e "${BLUE}🏥 Performing health check...${NC}"
for i in {1..30}; do
    if curl -f http://localhost:5000/api/health > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Application is healthy and running${NC}"
        break
    fi
    
    if [ $i -eq 30 ]; then
        echo -e "${RED}❌ Health check failed after 30 attempts${NC}"
        echo -e "${YELLOW}📋 Checking container logs...${NC}"
        docker-compose -f docker-compose.prod.yml logs --tail=50 app
        exit 1
    fi
    
    echo -e "${YELLOW}⏳ Health check attempt $i/30...${NC}"
    sleep 2
done

# Show running containers
echo -e "${BLUE}📋 Running containers:${NC}"
docker-compose -f docker-compose.prod.yml ps

# Show application URLs
echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo -e "${BLUE}📱 Application URLs:${NC}"
echo -e "   🌐 Frontend: http://localhost"
echo -e "   🔧 API: http://localhost/api"
echo -e "   ❤️  Health: http://localhost/api/health"
echo -e "   📊 Database: mongodb://localhost:27017"

# Show useful commands
echo -e "${BLUE}🛠️  Useful commands:${NC}"
echo -e "   📋 View logs: docker-compose -f docker-compose.prod.yml logs -f"
echo -e "   🛑 Stop app: docker-compose -f docker-compose.prod.yml down"
echo -e "   🔄 Restart: docker-compose -f docker-compose.prod.yml restart"
echo -e "   📊 Stats: docker stats"

# Optional: Open browser
read -p "Open application in browser? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if command -v xdg-open > /dev/null; then
        xdg-open http://localhost
    elif command -v open > /dev/null; then
        open http://localhost
    elif command -v start > /dev/null; then
        start http://localhost
    else
        echo -e "${YELLOW}⚠️  Could not detect browser command. Please open http://localhost manually${NC}"
    fi
fi

echo -e "${GREEN}🎊 Deployment script completed!${NC}"

# 🐳 Docker Deployment Guide

This guide explains how to deploy the EV Bicycle Rental application using Docker and Docker Compose.

## 📋 Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- At least 2GB RAM available
- Ports 80, 443, 5000, 27017, 6379 available

## 🚀 Quick Start

### 1. Clone and Setup

```bash
git clone <your-repo>
cd ev-bicycle-rental
```

### 2. Configure Environment

```bash
# Copy production environment template
cp .env.production .env

# Edit with your production values
nano .env
```

### 3. Deploy with Script

```bash
# Make deploy script executable
chmod +x deploy.sh

# Deploy the application
./deploy.sh latest production
```

### 4. Access Application

- **Frontend**: http://localhost
- **API**: http://localhost/api
- **Health Check**: http://localhost/api/health

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Nginx       │    │   Node.js App   │    │    MongoDB      │
│  (Load Balancer)│────│   (Backend)     │────│   (Database)    │
│     Port 80     │    │    Port 5000    │    │   Port 27017    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                       ┌─────────────────┐
                       │     Redis       │
                       │    (Cache)      │
                       │   Port 6379     │
                       └─────────────────┘
```

## 📁 Docker Files

### Dockerfile
Multi-stage build that:
1. **Dependencies**: Installs Node.js dependencies
2. **Client Build**: Builds React production bundle
3. **Production**: Creates optimized runtime image

### docker-compose.prod.yml
Production stack with:
- **MongoDB**: Database with authentication
- **Redis**: Caching and session storage
- **App**: Node.js application server
- **Nginx**: Reverse proxy and load balancer

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Application port | `5000` |
| `MONGODB_URI` | MongoDB connection string | Required |
| `REDIS_URL` | Redis connection string | Required |
| `JWT_SECRET` | JWT signing secret | Required |
| `STRIPE_SECRET_KEY` | Stripe API key | Optional |
| `GOOGLE_MAPS_API_KEY` | Google Maps API key | Optional |

### MongoDB Configuration

```yaml
# In docker-compose.prod.yml
mongodb:
  environment:
    MONGO_INITDB_ROOT_USERNAME: admin
    MONGO_INITDB_ROOT_PASSWORD: your-password
    MONGO_INITDB_DATABASE: ev-bicycle-rental
```

### Nginx Configuration

The `nginx.conf` includes:
- **Rate Limiting**: API and auth endpoints
- **SSL/TLS**: HTTPS configuration (commented)
- **Gzip Compression**: Static asset optimization
- **Security Headers**: XSS, CSRF protection
- **Health Checks**: Container health monitoring

## 🛠️ Manual Deployment

### Build Image

```bash
# Build the Docker image
docker build -t ev-bicycle-rental:latest .

# Tag for registry (optional)
docker tag ev-bicycle-rental:latest your-registry/ev-bicycle-rental:latest
```

### Start Services

```bash
# Start all services
docker-compose -f docker-compose.prod.yml up -d

# Start specific service
docker-compose -f docker-compose.prod.yml up -d mongodb
```

### View Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f app
```

## 📊 Monitoring

### Health Checks

```bash
# Application health
curl http://localhost/api/health

# Container health
docker ps
```

### Resource Usage

```bash
# Container stats
docker stats

# Disk usage
docker system df
```

### Database Access

```bash
# Connect to MongoDB
docker exec -it ev-bicycle-mongodb-prod mongosh -u admin -p

# Connect to Redis
docker exec -it ev-bicycle-redis-prod redis-cli -a your-password
```

## 🔄 Updates and Maintenance

### Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild and deploy
./deploy.sh latest production
```

### Database Backup

```bash
# Backup MongoDB
docker exec ev-bicycle-mongodb-prod mongodump --uri="mongodb://admin:password@localhost:27017/ev-bicycle-rental?authSource=admin" --out=/backup

# Copy backup from container
docker cp ev-bicycle-mongodb-prod:/backup ./backup
```

### Scale Services

```bash
# Scale application instances
docker-compose -f docker-compose.prod.yml up -d --scale app=3
```

## 🛡️ Security

### SSL/TLS Setup

1. **Obtain SSL Certificate**:
   ```bash
   # Using Let's Encrypt
   certbot certonly --standalone -d your-domain.com
   ```

2. **Update Nginx Config**:
   ```bash
   # Uncomment HTTPS server block in nginx.conf
   # Update certificate paths
   ```

3. **Mount Certificates**:
   ```yaml
   # In docker-compose.prod.yml
   nginx:
     volumes:
       - /etc/letsencrypt/live/your-domain.com:/etc/nginx/ssl:ro
   ```

### Security Best Practices

- ✅ Use strong passwords for database
- ✅ Enable MongoDB authentication
- ✅ Configure firewall rules
- ✅ Regular security updates
- ✅ Monitor access logs
- ✅ Use HTTPS in production

## 🚨 Troubleshooting

### Common Issues

**Container won't start**:
```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs app

# Check container status
docker ps -a
```

**Database connection failed**:
```bash
# Verify MongoDB is running
docker-compose -f docker-compose.prod.yml ps mongodb

# Check MongoDB logs
docker-compose -f docker-compose.prod.yml logs mongodb
```

**Port conflicts**:
```bash
# Check port usage
netstat -tulpn | grep :80
netstat -tulpn | grep :5000
```

### Performance Issues

**High memory usage**:
```bash
# Limit container memory
docker-compose -f docker-compose.prod.yml up -d --memory=1g app
```

**Slow response times**:
```bash
# Check container resources
docker stats

# Scale application
docker-compose -f docker-compose.prod.yml up -d --scale app=2
```

## 📞 Support

For deployment issues:
1. Check container logs
2. Verify environment variables
3. Test database connectivity
4. Review Nginx configuration
5. Contact support with logs

## 🎯 Production Checklist

- [ ] Environment variables configured
- [ ] SSL certificates installed
- [ ] Database backups scheduled
- [ ] Monitoring setup
- [ ] Log rotation configured
- [ ] Security headers enabled
- [ ] Rate limiting configured
- [ ] Health checks working
- [ ] Load testing completed
- [ ] Disaster recovery plan ready

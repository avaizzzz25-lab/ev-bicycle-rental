# 🚀 GitHub Actions Setup Guide

This guide explains how to set up automated testing and deployment for the EV Bicycle Rental application using GitHub Actions.

## 📋 Prerequisites

- GitHub account
- Git installed locally
- Project code ready for upload

## 🔧 Setup Steps

### Step 1: Create GitHub Repository

1. **Go to GitHub.com** and sign in
2. **Click "New Repository"**
3. **Repository Settings:**
   - Name: `ev-bicycle-rental`
   - Description: `Electric bicycle rental application with React frontend and Node.js backend`
   - Visibility: Public or Private
   - Initialize: Don't initialize (we have existing code)

### Step 2: Push Code to GitHub

```bash
# Initialize Git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: EV Bicycle Rental App with Docker support"

# Add GitHub remote
git remote add origin https://github.com/YOUR_USERNAME/ev-bicycle-rental.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Configure GitHub Secrets

Go to your repository → Settings → Secrets and variables → Actions

Add these secrets for deployment:

| Secret Name | Description | Example |
|-------------|-------------|---------|
| `DOCKER_USERNAME` | Docker Hub username | `your-dockerhub-username` |
| `DOCKER_PASSWORD` | Docker Hub password/token | `your-dockerhub-token` |
| `MONGODB_URI` | Production MongoDB URI | `mongodb+srv://...` |
| `JWT_SECRET` | Production JWT secret | `your-super-secret-key` |
| `STRIPE_SECRET_KEY` | Stripe API key | `sk_live_...` |

## 🔄 GitHub Actions Workflows

### 1. CI/CD Pipeline (`.github/workflows/ci.yml`)

**Triggers:** Push to main/develop, Pull requests

**Jobs:**
- ✅ **Backend Test**: API endpoints, database connection
- ✅ **Frontend Test**: React build, component testing
- ✅ **Security Scan**: Dependency audit, secret detection
- ✅ **Docker Build**: Container build and test
- ✅ **Performance Test**: Load testing with Apache Bench
- ✅ **Deployment Check**: Final readiness verification

### 2. Docker Testing (`.github/workflows/docker-test.yml`)

**Triggers:** Push to main/develop

**Tests:**
- ✅ Docker image build
- ✅ Container health checks
- ✅ Docker Compose stack
- ✅ API endpoint functionality
- ✅ Service integration

### 3. Deployment (`.github/workflows/deploy.yml`)

**Triggers:** Push to main, Manual dispatch

**Features:**
- ✅ Multi-platform Docker builds (AMD64, ARM64)
- ✅ Docker Hub publishing
- ✅ Staging/Production environments
- ✅ Health checks
- ✅ Deployment notifications

## 📊 Workflow Status

After pushing to GitHub, you'll see:

### ✅ **Successful Workflow Run:**
```
✅ Backend Test: All API endpoints working
✅ Frontend Test: React build successful
✅ Security Scan: No critical vulnerabilities
✅ Docker Build: Container builds and runs
✅ Performance Test: Response times < 100ms
✅ Deployment Check: Ready for production
```

### ❌ **Failed Workflow (Troubleshooting):**

**Common Issues:**

1. **Build Failures:**
   ```bash
   # Check logs in GitHub Actions tab
   # Fix dependency issues
   npm audit fix
   ```

2. **Docker Build Issues:**
   ```bash
   # Test locally first
   docker build -t test .
   docker run -p 5000:5000 test
   ```

3. **Test Failures:**
   ```bash
   # Run tests locally
   cd server && npm test
   cd client && npm test
   ```

## 🎯 Monitoring and Alerts

### GitHub Actions Dashboard

1. **Go to your repository**
2. **Click "Actions" tab**
3. **View workflow runs:**
   - ✅ Green: All tests passed
   - ❌ Red: Tests failed
   - 🟡 Yellow: Tests running

### Email Notifications

GitHub automatically sends emails for:
- ✅ Successful deployments
- ❌ Failed builds
- 🔄 Workflow status changes

## 🚀 Deployment Environments

### Staging Environment
- **Trigger:** Push to `develop` branch
- **URL:** `https://staging.your-domain.com`
- **Purpose:** Testing before production

### Production Environment
- **Trigger:** Push to `main` branch or manual dispatch
- **URL:** `https://your-domain.com`
- **Purpose:** Live application

## 📈 Performance Monitoring

### Automated Tests Include:
- **Load Testing:** 100 concurrent requests
- **Response Time:** < 100ms for health checks
- **Memory Usage:** Container resource limits
- **Database Performance:** Connection pooling tests

### Metrics Tracked:
- ✅ API response times
- ✅ Container startup time
- ✅ Database query performance
- ✅ Frontend bundle size
- ✅ Security vulnerability count

## 🛡️ Security Features

### Automated Security Checks:
- ✅ **Dependency Audit:** npm audit for vulnerabilities
- ✅ **Secret Detection:** Prevents committing secrets
- ✅ **Container Scanning:** Docker image security
- ✅ **Code Quality:** ESLint and security rules

### Security Best Practices:
- ✅ Environment variables for secrets
- ✅ Minimal Docker images
- ✅ Non-root container users
- ✅ Regular dependency updates

## 🔧 Manual Workflow Triggers

### Deploy to Staging:
1. Go to Actions tab
2. Select "Deploy to Production"
3. Click "Run workflow"
4. Choose "staging" environment

### Deploy to Production:
1. Go to Actions tab
2. Select "Deploy to Production"
3. Click "Run workflow"
4. Choose "production" environment

## 📋 Workflow Commands

### Local Testing Before Push:
```bash
# Test backend
cd server && npm test

# Test frontend
cd client && npm test

# Test Docker build
docker build -t ev-bicycle-rental .

# Test Docker Compose
docker-compose -f docker-compose.prod.yml up -d
curl http://localhost/api/health
docker-compose -f docker-compose.prod.yml down
```

### Workflow Status Commands:
```bash
# Check workflow status
gh workflow list

# View workflow runs
gh run list

# View specific run
gh run view [run-id]
```

## 🎉 Success Indicators

### ✅ **All Systems Green:**
- All workflow badges show ✅
- Docker images build successfully
- All tests pass consistently
- Performance metrics within limits
- Security scans show no critical issues

### 📊 **Ready for Production:**
- CI/CD pipeline: ✅ PASSING
- Docker build: ✅ SUCCESSFUL
- Security scan: ✅ CLEAN
- Performance test: ✅ OPTIMAL
- Deployment: ✅ READY

## 🆘 Support

### GitHub Actions Documentation:
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [Docker Build Action](https://github.com/docker/build-push-action)
- [Node.js CI](https://docs.github.com/en/actions/automating-builds-and-tests/building-and-testing-nodejs)

### Troubleshooting:
1. Check workflow logs in GitHub Actions tab
2. Test commands locally first
3. Verify environment variables
4. Check Docker Hub credentials
5. Review security settings

**Your EV Bicycle Rental app will have enterprise-grade CI/CD with automated testing, security scanning, and deployment!** 🚀

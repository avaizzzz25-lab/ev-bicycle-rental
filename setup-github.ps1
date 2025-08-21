# GitHub Setup Script for EV Bicycle Rental App
# Run this script after Git is installed

param(
    [Parameter(Mandatory=$true)]
    [string]$GitHubUsername,
    
    [Parameter(Mandatory=$true)]
    [string]$RepositoryName = "ev-bicycle-rental"
)

Write-Host "🚀 Setting up GitHub repository for EV Bicycle Rental App" -ForegroundColor Green
Write-Host "Username: $GitHubUsername" -ForegroundColor Blue
Write-Host "Repository: $RepositoryName" -ForegroundColor Blue

# Check if Git is installed
try {
    $gitVersion = git --version
    Write-Host "✅ Git is installed: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Git and restart PowerShell" -ForegroundColor Yellow
    exit 1
}

# Initialize Git repository
Write-Host "🔧 Initializing Git repository..." -ForegroundColor Blue
git init

# Configure Git (if not already configured)
$gitUser = git config --global user.name
$gitEmail = git config --global user.email

if (-not $gitUser) {
    $userName = Read-Host "Enter your full name for Git"
    git config --global user.name "$userName"
    Write-Host "✅ Git user name set to: $userName" -ForegroundColor Green
}

if (-not $gitEmail) {
    $userEmail = Read-Host "Enter your email for Git"
    git config --global user.email "$userEmail"
    Write-Host "✅ Git email set to: $userEmail" -ForegroundColor Green
}

# Add all files
Write-Host "📁 Adding files to Git..." -ForegroundColor Blue
git add .

# Create initial commit
Write-Host "💾 Creating initial commit..." -ForegroundColor Blue
git commit -m "Initial commit: EV Bicycle Rental App with Docker support

Features:
- Complete Node.js backend with authentication
- React frontend with Material-UI
- Docker containerization with multi-stage build
- MongoDB and Redis integration
- Nginx reverse proxy
- GitHub Actions CI/CD pipeline
- Production-ready configuration"

# Add remote origin
$repoUrl = "https://github.com/$GitHubUsername/$RepositoryName.git"
Write-Host "🔗 Adding remote origin: $repoUrl" -ForegroundColor Blue
git remote add origin $repoUrl

# Set main branch
Write-Host "🌿 Setting main branch..." -ForegroundColor Blue
git branch -M main

# Display next steps
Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Create repository on GitHub:" -ForegroundColor White
Write-Host "   - Go to https://github.com/new" -ForegroundColor Gray
Write-Host "   - Repository name: $RepositoryName" -ForegroundColor Gray
Write-Host "   - Description: Electric bicycle rental application" -ForegroundColor Gray
Write-Host "   - Don't initialize with README (we have existing code)" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Push code to GitHub:" -ForegroundColor White
Write-Host "   git push -u origin main" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Configure GitHub Secrets:" -ForegroundColor White
Write-Host "   - Go to repository Settings → Secrets and variables → Actions" -ForegroundColor Gray
Write-Host "   - Add DOCKER_USERNAME and DOCKER_PASSWORD" -ForegroundColor Gray
Write-Host "   - Add production environment variables" -ForegroundColor Gray
Write-Host ""
Write-Host "4. GitHub Actions will automatically:" -ForegroundColor White
Write-Host "   ✅ Test the backend API" -ForegroundColor Green
Write-Host "   ✅ Build the React frontend" -ForegroundColor Green
Write-Host "   ✅ Run security scans" -ForegroundColor Green
Write-Host "   ✅ Build and test Docker containers" -ForegroundColor Green
Write-Host "   ✅ Run performance tests" -ForegroundColor Green
Write-Host ""

# Ask if user wants to push now
$pushNow = Read-Host "Do you want to push to GitHub now? (y/N)"
if ($pushNow -eq 'y' -or $pushNow -eq 'Y') {
    Write-Host "🚀 Pushing to GitHub..." -ForegroundColor Blue
    try {
        git push -u origin main
        Write-Host "✅ Successfully pushed to GitHub!" -ForegroundColor Green
        Write-Host "🎉 Check your repository at: https://github.com/$GitHubUsername/$RepositoryName" -ForegroundColor Green
        Write-Host "📊 GitHub Actions will start running automatically!" -ForegroundColor Green
    } catch {
        Write-Host "❌ Failed to push to GitHub" -ForegroundColor Red
        Write-Host "Make sure you've created the repository on GitHub first" -ForegroundColor Yellow
        Write-Host "Then run: git push -u origin main" -ForegroundColor Gray
    }
} else {
    Write-Host "⏸️  Skipping push. Run 'git push -u origin main' when ready." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📚 For detailed setup instructions, see GITHUB-SETUP.md" -ForegroundColor Blue
Write-Host "🐳 For Docker deployment guide, see DOCKER.md" -ForegroundColor Blue
Write-Host "✅ For testing checklist, see TESTING-CHECKLIST.md" -ForegroundColor Blue
Write-Host ""
Write-Host "🎊 GitHub Actions setup complete!" -ForegroundColor Green

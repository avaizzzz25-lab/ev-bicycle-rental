# Test Authentication System
Write-Host "🔐 Testing Electric Bicycle Rental Authentication System" -ForegroundColor Green
Write-Host ("=" * 60) -ForegroundColor Green

# Test data for user registration
$registerData = @{
    firstName = "John"
    lastName = "Doe"
    email = "john.doe@example.com"
    password = "SecurePass123!"
    confirmPassword = "SecurePass123!"
    phone = "+1234567890"
    dateOfBirth = "1990-01-15"
    address = @{
        street = "123 Main Street"
        city = "New York"
        state = "NY"
        zipCode = "10001"
        country = "US"
    }
    drivingLicense = @{
        number = "DL123456789"
        expiryDate = "2026-12-31"
    }
} | ConvertTo-Json -Depth 3

Write-Host "`n1️⃣ Testing User Registration..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method POST -Body $registerData -ContentType "application/json"
    Write-Host "✅ Registration successful!" -ForegroundColor Green
    Write-Host "User ID: $($response.data.user._id)" -ForegroundColor Cyan
    Write-Host "Email: $($response.data.user.email)" -ForegroundColor Cyan
    Write-Host "Access Token: $($response.data.tokens.accessToken.Substring(0, 20))..." -ForegroundColor Cyan
    
    # Store token for further tests
    $global:accessToken = $response.data.tokens.accessToken
    $global:userEmail = $response.data.user.email
} catch {
    Write-Host "❌ Registration failed:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    if ($_.Exception.Response) {
        $errorResponse = $_.Exception.Response.GetResponseStream()
        $reader = New-Object System.IO.StreamReader($errorResponse)
        $errorBody = $reader.ReadToEnd()
        Write-Host $errorBody -ForegroundColor Red
    }
}

Write-Host "`n2️⃣ Testing User Login..." -ForegroundColor Yellow
$loginData = @{
    email = "john.doe@example.com"
    password = "SecurePass123!"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -Body $loginData -ContentType "application/json"
    Write-Host "✅ Login successful!" -ForegroundColor Green
    Write-Host "Welcome: $($response.data.user.firstName) $($response.data.user.lastName)" -ForegroundColor Cyan
    Write-Host "Last Login: $($response.data.user.lastLogin)" -ForegroundColor Cyan
    
    # Update token
    $global:accessToken = $response.data.tokens.accessToken
} catch {
    Write-Host "❌ Login failed:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

Write-Host "`n3️⃣ Testing Protected Route (Get Profile)..." -ForegroundColor Yellow
if ($global:accessToken) {
    $headers = @{
        "Authorization" = "Bearer $global:accessToken"
        "Content-Type" = "application/json"
    }
    
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/profile" -Method GET -Headers $headers
        Write-Host "✅ Profile retrieved successfully!" -ForegroundColor Green
        Write-Host "Full Name: $($response.data.user.fullName)" -ForegroundColor Cyan
        Write-Host "Age: $($response.data.user.age)" -ForegroundColor Cyan
        Write-Host "Member Since: $($response.data.user.memberSince)" -ForegroundColor Cyan
        Write-Host "Total Rentals: $($response.data.user.totalRentals)" -ForegroundColor Cyan
    } catch {
        Write-Host "❌ Profile retrieval failed:" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
    }
} else {
    Write-Host "❌ No access token available for testing protected route" -ForegroundColor Red
}

Write-Host "`n4️⃣ Testing Profile Update..." -ForegroundColor Yellow
if ($global:accessToken) {
    $updateData = @{
        firstName = "Johnny"
        phone = "+1987654321"
    } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/profile" -Method PUT -Body $updateData -Headers $headers
        Write-Host "✅ Profile updated successfully!" -ForegroundColor Green
        Write-Host "Updated Name: $($response.data.user.firstName) $($response.data.user.lastName)" -ForegroundColor Cyan
        Write-Host "Updated Phone: $($response.data.user.phone)" -ForegroundColor Cyan
    } catch {
        Write-Host "❌ Profile update failed:" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
    }
}

Write-Host "`n5️⃣ Testing Invalid Login..." -ForegroundColor Yellow
$invalidLoginData = @{
    email = "john.doe@example.com"
    password = "WrongPassword123!"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -Body $invalidLoginData -ContentType "application/json"
    Write-Host "❌ Invalid login should have failed!" -ForegroundColor Red
} catch {
    Write-Host "✅ Invalid login correctly rejected!" -ForegroundColor Green
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Cyan
}

Write-Host "`n6️⃣ Testing Logout..." -ForegroundColor Yellow
if ($global:accessToken) {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/logout" -Method POST -Headers $headers
        Write-Host "✅ Logout successful!" -ForegroundColor Green
        Write-Host "Message: $($response.message)" -ForegroundColor Cyan
    } catch {
        Write-Host "❌ Logout failed:" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
    }
}

Write-Host "`n7️⃣ Testing Access After Logout..." -ForegroundColor Yellow
if ($global:accessToken) {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/profile" -Method GET -Headers $headers
        Write-Host "❌ Access should have been denied after logout!" -ForegroundColor Red
    } catch {
        Write-Host "✅ Access correctly denied after logout!" -ForegroundColor Green
        Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Cyan
    }
}

Write-Host "`n🎉 Authentication System Testing Complete!" -ForegroundColor Green
Write-Host ("=" * 60) -ForegroundColor Green

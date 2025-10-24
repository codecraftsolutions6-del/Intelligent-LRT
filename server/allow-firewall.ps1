# PowerShell script to allow Node.js server through Windows Firewall
# Run this as Administrator

$ruleName = "LRT Backend Server - Port 5001"
$port = 5001

# Check if rule already exists
$existingRule = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue

if ($existingRule) {
    Write-Host "Firewall rule already exists. Removing old rule..." -ForegroundColor Yellow
    Remove-NetFirewallRule -DisplayName $ruleName
}

# Add new firewall rule
Write-Host "Adding firewall rule to allow incoming connections on port $port..." -ForegroundColor Green

New-NetFirewallRule `
    -DisplayName $ruleName `
    -Direction Inbound `
    -Protocol TCP `
    -LocalPort $port `
    -Action Allow `
    -Profile Any `
    -Enabled True

Write-Host "Firewall rule added successfully!" -ForegroundColor Green
Write-Host "Your backend server on port $port should now be accessible from other devices on the network." -ForegroundColor Cyan

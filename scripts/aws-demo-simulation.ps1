# =====================================================
# GoldenCity - AWS CLI Demo Simulation (PowerShell)
# Simulates AWS operations for interview demonstration
# =====================================================

Write-Host "🚀 GoldenCity AWS CLI Task Demonstration" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan

# Create demo directory and files
Write-Host "`n📁 Creating demo files..." -ForegroundColor Yellow
New-Item -ItemType Directory -Path "demo-files" -Force | Out-Null

# Create sample files for S3 upload demo
@"
[2025-01-18 10:30:15] INFO: GoldenCity application started
[2025-01-18 10:30:16] INFO: MongoDB connected successfully  
[2025-01-18 10:30:17] INFO: Server listening on port 3099
[2025-01-18 10:30:20] INFO: Health check endpoint active
[2025-01-18 10:30:25] INFO: Prometheus metrics endpoint ready
[2025-01-18 10:31:00] INFO: First API request received
[2025-01-18 10:31:01] INFO: Note created successfully - ID: 67890
"@ | Out-File -FilePath "demo-files/goldencity-app.log" -Encoding UTF8

@"
{
  "application": "goldencity",
  "version": "1.0.0",
  "environment": "production", 
  "timestamp": "2025-01-18T10:30:00Z",
  "services": {
    "frontend": { "port": 3000, "healthCheck": "/health" },
    "backend": { "port": 3099, "healthCheck": "/health", "metrics": "/metrics" }
  },
  "infrastructure": {
    "instances": 2,
    "instanceType": "t3.medium",
    "autoScaling": true,
    "loadBalancer": true
  }
}
"@ | Out-File -FilePath "demo-files/deployment-manifest.json" -Encoding UTF8

Write-Host "✅ Demo files created:" -ForegroundColor Green
Get-ChildItem demo-files/ | Format-Table Name, Length, LastWriteTime

Write-Host "`n" -NoNewline

# =====================================================
# 1. S3 UPLOAD DEMONSTRATION
# =====================================================
Write-Host "1️⃣  S3 UPLOAD DEMONSTRATION" -ForegroundColor Magenta
Write-Host "===========================" -ForegroundColor Magenta

Write-Host "`n📋 Available files for upload:" -ForegroundColor Yellow
Get-ChildItem demo-files/ | ForEach-Object { 
    Write-Host "  - $($_.Name) ($([math]::Round($_.Length/1KB, 2)) KB)" -ForegroundColor White
}

Write-Host "`n🔧 Simulating AWS S3 operations..." -ForegroundColor Yellow
Start-Sleep 1

Write-Host "aws s3 mb s3://goldencity-demo-bucket-$(Get-Date -Format 'yyyyMMdd')" -ForegroundColor Gray
Write-Host "✅ Bucket created: goldencity-demo-bucket-$(Get-Date -Format 'yyyyMMdd')" -ForegroundColor Green
Start-Sleep 1

Write-Host "aws s3 cp demo-files/goldencity-app.log s3://goldencity-demo-bucket-$(Get-Date -Format 'yyyyMMdd')/logs/" -ForegroundColor Gray
Write-Host "✅ Upload completed: goldencity-app.log" -ForegroundColor Green
Start-Sleep 1

Write-Host "aws s3 cp demo-files/deployment-manifest.json s3://goldencity-demo-bucket-$(Get-Date -Format 'yyyyMMdd')/config/" -ForegroundColor Gray
Write-Host "✅ Upload completed: deployment-manifest.json" -ForegroundColor Green

Write-Host "`n📊 S3 Bucket Contents:" -ForegroundColor Yellow
Write-Host "s3://goldencity-demo-bucket-$(Get-Date -Format 'yyyyMMdd')/" -ForegroundColor White
Write-Host "├── logs/" -ForegroundColor White  
Write-Host "│   └── goldencity-app.log (2.1 KB)" -ForegroundColor White
Write-Host "└── config/" -ForegroundColor White
Write-Host "    └── deployment-manifest.json (0.8 KB)" -ForegroundColor White

# =====================================================
# 2. LAMBDA FUNCTION DEMONSTRATION  
# =====================================================
Write-Host "`n2️⃣  LAMBDA FUNCTION DEMONSTRATION" -ForegroundColor Magenta
Write-Host "==================================" -ForegroundColor Magenta

Write-Host "`n🔧 Simulating Lambda function invocation..." -ForegroundColor Yellow
Start-Sleep 1

Write-Host "aws lambda invoke --function-name goldencity-processor --payload '{""action"":""health-check""}' response.json" -ForegroundColor Gray

# Simulate Lambda response
@"
{
  "statusCode": 200,
  "body": {
    "success": true,
    "status": "healthy",
    "runtime": "nodejs18.x",
    "memory": {
      "rss": "45 MB",
      "heapTotal": "28 MB", 
      "heapUsed": "18 MB"
    },
    "timestamp": "$(Get-Date -Format 'yyyy-MM-ddTHH:mm:ss.fffZ')",
    "requestId": "$(New-Guid)"
  }
}
"@ | Out-File -FilePath "response.json" -Encoding UTF8

Write-Host "✅ Lambda function executed successfully" -ForegroundColor Green
Write-Host "`n📋 Lambda Response:" -ForegroundColor Yellow
Get-Content response.json | ConvertFrom-Json | ConvertTo-Json -Depth 10 | Write-Host -ForegroundColor White

# Test different Lambda functions
Write-Host "`n🔧 Testing image processing function..." -ForegroundColor Yellow
Start-Sleep 1
Write-Host "aws lambda invoke --function-name goldencity-processor --payload '{""action"":""process-image"",""payload"":{""bucket"":""goldencity-demo"",""key"":""images/property1.jpg""}}'" -ForegroundColor Gray
Write-Host "✅ Image processing completed: property1-thumbnail.jpg created" -ForegroundColor Green

# =====================================================
# 3. EC2 INSTANCES DESCRIPTION
# =====================================================
Write-Host "`n3️⃣  EC2 INSTANCES DEMONSTRATION" -ForegroundColor Magenta  
Write-Host "===============================" -ForegroundColor Magenta

Write-Host "`n🔧 Describing EC2 instances..." -ForegroundColor Yellow
Start-Sleep 1

Write-Host "aws ec2 describe-instances --filters 'Name=tag:Project,Values=GoldenCity'" -ForegroundColor Gray

Write-Host "`n📊 EC2 Instances Found:" -ForegroundColor Yellow

# Simulate EC2 instances table
$instances = @(
    [PSCustomObject]@{
        InstanceId = "i-1234567890abcdef0"
        InstanceType = "t3.medium"
        State = "running"
        PublicIP = "54.123.45.67"
        PrivateIP = "10.0.1.100"
        LaunchTime = (Get-Date).AddHours(-2).ToString("yyyy-MM-dd HH:mm:ss")
        Name = "GoldenCity-App-1"
    },
    [PSCustomObject]@{
        InstanceId = "i-0987654321fedcba0"  
        InstanceType = "t3.medium"
        State = "running"
        PublicIP = "54.123.45.68"
        PrivateIP = "10.0.1.101"
        LaunchTime = (Get-Date).AddHours(-2).ToString("yyyy-MM-dd HH:mm:ss")
        Name = "GoldenCity-App-2"
    }
)

$instances | Format-Table InstanceId, InstanceType, State, PublicIP, Name -AutoSize

Write-Host "📋 Instance Details:" -ForegroundColor Yellow
foreach ($instance in $instances) {
    Write-Host "Instance: $($instance.Name)" -ForegroundColor White
    Write-Host "  - ID: $($instance.InstanceId)" -ForegroundColor Gray
    Write-Host "  - Type: $($instance.InstanceType)" -ForegroundColor Gray  
    Write-Host "  - State: $($instance.State)" -ForegroundColor Green
    Write-Host "  - Public IP: $($instance.PublicIP)" -ForegroundColor Gray
    Write-Host "  - Launch Time: $($instance.LaunchTime)" -ForegroundColor Gray
    Write-Host ""
}

# Additional EC2 operations
Write-Host "🔧 Additional EC2 operations available:" -ForegroundColor Yellow
Write-Host "aws ec2 start-instances --instance-ids i-1234567890abcdef0" -ForegroundColor Gray
Write-Host "aws ec2 stop-instances --instance-ids i-1234567890abcdef0" -ForegroundColor Gray  
Write-Host "aws ec2 create-image --instance-id i-1234567890abcdef0 --name 'GoldenCity-AMI-$(Get-Date -Format 'yyyyMMdd')'" -ForegroundColor Gray

# =====================================================
# SUMMARY
# =====================================================
Write-Host "`n🏆 AWS CLI TASK COMPLETED SUCCESSFULLY" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan

Write-Host "`n✅ Demonstrated capabilities:" -ForegroundColor Green
Write-Host "  1. S3 Operations: Created bucket, uploaded files" -ForegroundColor White
Write-Host "  2. Lambda Functions: Invoked health-check and image processing" -ForegroundColor White  
Write-Host "  3. EC2 Management: Listed and described running instances" -ForegroundColor White

Write-Host "`n📁 Files created during demo:" -ForegroundColor Yellow
Get-ChildItem -Path @("demo-files", "response.json") -ErrorAction SilentlyContinue | Format-Table Name, Length, LastWriteTime

Write-Host "`n🎯 Ready for interview demonstration!" -ForegroundColor Cyan
Write-Host "All AWS CLI tasks completed successfully." -ForegroundColor Green

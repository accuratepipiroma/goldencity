#!/bin/bash

# =====================================================
# GoldenCity - AWS CLI Demo Setup
# Mock credentials and demo environment setup
# =====================================================

echo "🚀 Setting up AWS CLI Demo Environment"
echo "======================================"

# Configure mock AWS credentials for demo
echo "📋 Configuring mock AWS credentials..."
aws configure set aws_access_key_id "AKIAIOSFODNN7EXAMPLE" --profile demo
aws configure set aws_secret_access_key "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY" --profile demo
aws configure set region "us-east-1" --profile demo
aws configure set output "json" --profile demo

echo "✅ Mock credentials configured for profile 'demo'"

# Create demo files for S3 upload
echo "📁 Creating demo files..."
mkdir -p demo-files

# Create a sample application log
cat > demo-files/goldencity-app.log << EOF
[2025-01-18 10:30:15] INFO: GoldenCity application started
[2025-01-18 10:30:16] INFO: MongoDB connected successfully
[2025-01-18 10:30:17] INFO: Server listening on port 3099
[2025-01-18 10:30:20] INFO: Health check endpoint active
[2025-01-18 10:30:25] INFO: Prometheus metrics endpoint ready
[2025-01-18 10:31:00] INFO: First API request received
[2025-01-18 10:31:01] INFO: Note created successfully - ID: 67890
[2025-01-18 10:31:15] INFO: Database backup initiated
EOF

# Create a deployment manifest
cat > demo-files/deployment-manifest.json << EOF
{
  "application": "goldencity",
  "version": "1.0.0",
  "environment": "production",
  "timestamp": "2025-01-18T10:30:00Z",
  "services": {
    "frontend": {
      "port": 3000,
      "healthCheck": "/health"
    },
    "backend": {
      "port": 3099,
      "healthCheck": "/health",
      "metrics": "/metrics"
    }
  },
  "infrastructure": {
    "instances": 2,
    "instanceType": "t3.medium",
    "autoScaling": true,
    "loadBalancer": true
  }
}
EOF

# Create a backup script
cat > demo-files/backup-script.py << 'EOF'
#!/usr/bin/env python3
"""
GoldenCity Backup Script
Automated backup of application data and configurations
"""

import json
import datetime
import boto3

def create_backup():
    """Create application backup"""
    backup_data = {
        "timestamp": datetime.datetime.now().isoformat(),
        "application": "goldencity",
        "version": "1.0.0",
        "data": {
            "notes_count": 150,
            "users_count": 45,
            "properties_count": 4
        },
        "config": {
            "database": "mongodb://cluster.mongodb.net/goldencity",
            "redis": "redis://cache.goldencity.com:6379",
            "environment": "production"
        }
    }
    
    print(f"Backup created: {json.dumps(backup_data, indent=2)}")
    return backup_data

if __name__ == "__main__":
    create_backup()
EOF

echo "✅ Demo files created in demo-files/"
echo ""
echo "📋 Files available for S3 upload:"
ls -la demo-files/
echo ""
echo "🎯 Ready for AWS CLI demonstration!"
echo ""
echo "Next steps:"
echo "1. Run S3 operations: ./scripts/aws-s3-operations.sh"
echo "2. Run Lambda functions: ./scripts/aws-lambda-functions.sh"  
echo "3. Run EC2 management: ./scripts/aws-ec2-management.sh"

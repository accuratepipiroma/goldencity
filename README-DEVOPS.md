# 🚀 GoldenCity - DevOps Implementation Guide

This document details the complete DevOps implementation for the GoldenCity Real Estate Platform project.

## 📋 **Table of Contents**

1. [Architecture Analysis](#architecture-analysis)
2. [Dockerization](#dockerization)
3. [Infrastructure as Code](#infrastructure-as-code)
4. [Professional Logging](#professional-logging)
5. [Prometheus Monitoring](#prometheus-monitoring)
6. [AWS CLI Scripts](#aws-cli-scripts)
7. [Deployment Commands](#deployment-commands)

---

## 🏗️ **Architecture Analysis**

### **Technology Stack**
- **Frontend:** React 18.3.1 + Tailwind CSS + Three.js + Framer Motion
- **Backend:** Node.js + Express 4.19.2 + MongoDB/Mongoose
- **Database:** MongoDB Atlas (cloud)
- **Architecture:** Separated full-stack (Frontend:3000, Backend:3099)

### **Project Structure**
```
demo_version/
├── src/                    # Frontend React
├── server/                 # Backend Node.js
├── docker/                 # Docker configurations
├── terraform/              # Infrastructure as code
├── scripts/                # AWS CLI scripts
└── logs/                   # Application logs
```

---

## 🐳 **Dockerization**

### **Multi-Stage Dockerfile**

The project includes an optimized Dockerfile with the following features:

- **Multi-stage build** to optimize image size
- **Security:** Non-root user, dumb-init for signal handling
- **Integrated health checks**
- **Cache optimization** with dependency separation

### **Complete Docker Compose**

```yaml
# Included services:
- goldencity-app     # Main application
- mongodb           # Database
- redis             # Cache/sessions
- prometheus        # Monitoring
- grafana          # Dashboard
- nginx            # Reverse proxy
```

### **Docker Commands**

```bash
# Build
docker build -t goldencity:latest .

# Full development
docker-compose up -d

# Application only
docker-compose up goldencity-app

# View logs
docker-compose logs -f goldencity-app

# Cleanup
docker-compose down -v
```

---

## ☁️ **Infrastructure as Code**

### **Terraform AWS**

Complete AWS infrastructure with:

- **VPC** with public/private subnets
- **Auto Scaling Group** with Load Balancer
- **Security Groups** configured
- **CloudWatch** alarms
- **EC2** optimized instances

### **Terraform Deployment**

```bash
cd terraform/

# Initialize
terraform init

# Plan
terraform plan -var-file="terraform.tfvars"

# Apply
terraform apply -var-file="terraform.tfvars"

# Destroy
terraform destroy -var-file="terraform.tfvars"
```

### **Main Variables**
```hcl
# terraform.tfvars
aws_region = "us-east-1"
environment = "prod"
instance_type = "t3.medium"
min_instances = 2
max_instances = 6
mongo_uri = "mongodb+srv://..."
```

---

## 📊 **Professional Logging**

### **Winston Logger**

Structured logging system with:

- **Daily rotation** of files
- **Multiple levels** (error, warn, info, debug)
- **JSON format** for analysis
- **Separated logs** by category
- **Integrated HTTP middleware**

### **Configuration**

```javascript
// server/config/logger.js
const logger = require('./config/logger');

// Usage in controllers
logger.api('API request processed', { 
  method: 'POST', 
  endpoint: '/api/notes',
  duration: '150ms'
});

logger.database('MongoDB connected', {
  host: 'cluster.mongodb.net',
  database: 'goldencity'
});
```

### **Log Files**
- `logs/goldencity-YYYY-MM-DD.log` - General logs
- `logs/error-YYYY-MM-DD.log` - Error logs only
- `logs/exceptions.log` - Unhandled exceptions
- `logs/rejections.log` - Promise rejections

---

## 📈 **Prometheus Monitoring**

### **Implemented Metrics**

- **HTTP Requests:** Total, duration, status codes
- **Database:** Connection status, operations
- **Application:** Memory, CPU, active connections
- **Notes API:** CRUD operations, counters
- **System:** Operating system metrics

### **Monitoring Endpoints**

```bash
# Prometheus metrics
curl http://localhost:3099/metrics

# Health check
curl http://localhost:3099/health

# Grafana dashboard
http://localhost:3001
```

### **Configured Alerts**
- CPU > 80% for 2 minutes
- Memory > 85%
- HTTP errors > 5% in 5 minutes
- Database disconnected

---

## ☁️ **AWS CLI Scripts**

### **1. S3 Operations (`scripts/aws-s3-operations.sh`)**

```bash
# Interactive mode
./scripts/aws-s3-operations.sh

# Command line
./scripts/aws-s3-operations.sh create    # Create bucket
./scripts/aws-s3-operations.sh upload    # Upload assets
./scripts/aws-s3-operations.sh backup    # Create backup
./scripts/aws-s3-operations.sh cdn       # Setup CloudFront
```

**Features:**
- ✅ S3 bucket creation with policies
- ✅ Asset upload with optimized cache
- ✅ Compressed automatic backups
- ✅ CloudFront CDN setup
- ✅ Pre-signed URLs
- ✅ Old file cleanup

### **2. Lambda Functions (`scripts/aws-lambda-functions.sh`)**

```bash
# Full deployment
./scripts/aws-lambda-functions.sh deploy

# Test function
./scripts/aws-lambda-functions.sh test

# View logs
./scripts/aws-lambda-functions.sh logs
```

**Lambda Functions:**
- 🖼️ Image processing
- 📧 Notification sending
- 💾 Automatic backups
- 🔍 Health checks

### **3. EC2 Management (`scripts/aws-ec2-management.sh`)**

```bash
# Launch instance
./scripts/aws-ec2-management.sh launch

# SSH connect
./scripts/aws-ec2-management.sh connect i-1234567890abcdef0

# Deploy application
./scripts/aws-ec2-management.sh deploy i-1234567890abcdef0
```

---

## 🚀 **Deployment Commands**

### **Local Development**
```bash
# Install dependencies
npm install

# Development (frontend + backend)
npm run start:both

# Backend only
npm run start:backend

# Frontend only
npm start
```

### **Docker Production**
```bash
# Build and deploy
docker-compose -f docker-compose.yml up -d

# Monitoring
docker-compose logs -f goldencity-app

# Scaling
docker-compose up -d --scale goldencity-app=3
```

### **AWS Production**
```bash
# 1. Configure credentials
aws configure

# 2. Deploy infrastructure
cd terraform && terraform apply

# 3. Upload assets
./scripts/aws-s3-operations.sh upload

# 4. Configure Lambda
./scripts/aws-lambda-functions.sh deploy

# 5. Launch instances
./scripts/aws-ec2-management.sh launch
```

---

## 📋 **Production Checklist**

### **Pre-Deployment**
- [ ] Environment variables configured
- [ ] SSL certificates obtained
- [ ] MongoDB Atlas database configured
- [ ] AWS credentials configured
- [ ] DNS domains configured

### **Monitoring**
- [ ] Prometheus configured
- [ ] Grafana dashboards imported
- [ ] Alerts configured
- [ ] Centralized logs
- [ ] Health checks working

### **Security**
- [ ] Security Groups configured
- [ ] IAM roles with minimum permissions
- [ ] Secrets in AWS Secrets Manager
- [ ] HTTPS enabled
- [ ] Automatic backup configured

### **Performance**
- [ ] CDN configured
- [ ] Cache headers optimized
- [ ] Auto-scaling configured
- [ ] Load balancer configured
- [ ] Compression enabled

---

## 🔧 **Troubleshooting**

### **Common Issues**

1. **Port in use**
```bash
# Kill Node.js processes
taskkill /F /IM node.exe
# or
Get-Process | Where-Object {$_.ProcessName -eq "node"} | Stop-Process -Force
```

2. **MongoDB disconnected**
```bash
# Verify URI in .env
echo $MONGO_URI
# Verify connectivity
curl -I https://cloud.mongodb.com
```

3. **Docker build fails**
```bash
# Clean cache
docker system prune -a
# Rebuild without cache
docker build --no-cache -t goldencity:latest .
```

### **Useful Logs**
```bash
# Application logs
tail -f logs/goldencity-$(date +%Y-%m-%d).log

# Docker logs
docker-compose logs -f --tail=100 goldencity-app

# AWS logs
aws logs describe-log-groups
aws logs get-log-events --log-group-name /aws/lambda/goldencity-processor
```

---

## 📞 **Support**

For technical support or deployment questions:

- **Documentation:** This README
- **Logs:** Review files in `logs/`
- **Monitoring:** Grafana dashboard
- **Metrics:** Prometheus `/metrics`

---

**🏆 Complete DevOps Implementation - Enterprise Professional Level**

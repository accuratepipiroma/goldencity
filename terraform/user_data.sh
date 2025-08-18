#!/bin/bash

# =====================================================
# GoldenCity - EC2 User Data Script
# Automated deployment and configuration
# =====================================================

# Update system
yum update -y

# Install Docker
amazon-linux-extras install docker -y
systemctl start docker
systemctl enable docker
usermod -a -G docker ec2-user

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.24.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose
ln -s /usr/local/bin/docker-compose /usr/bin/docker-compose

# Install Node.js and npm (alternative deployment method)
curl -sL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/amazon_linux/amd64/latest/amazon-cloudwatch-agent.rpm
rpm -U ./amazon-cloudwatch-agent.rpm

# Create application directory
mkdir -p /opt/goldencity
cd /opt/goldencity

# Create environment file
cat > .env << EOF
NODE_ENV=production
PORT=3099
BACKEND_PORT=3099
MONGO_URI=${mongo_uri}
JWT_SECRET=WFFWf15115U842UGUBWF81EE858UYBY51BGBJ5E51Q
JWT_EXPIRE=7d
COOKIE_EXPIRE=5
REACT_APP_BACKEND_URL=http://localhost:3099
EOF

# Create docker-compose for production
cat > docker-compose.prod.yml << 'EOF'
version: '3.8'

services:
  goldencity-app:
    image: goldencity:latest
    container_name: goldencity-app
    restart: unless-stopped
    ports:
      - "3099:3099"
      - "80:80"
    environment:
      - NODE_ENV=production
    env_file:
      - .env
    volumes:
      - ./logs:/app/logs
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3099/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

  # Prometheus for monitoring
  prometheus:
    image: prom/prometheus:latest
    container_name: prometheus
    restart: unless-stopped
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/etc/prometheus/console_libraries'
      - '--web.console.templates=/etc/prometheus/consoles'
      - '--storage.tsdb.retention.time=200h'
      - '--web.enable-lifecycle'
EOF

# Create Prometheus configuration
cat > prometheus.yml << 'EOF'
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'goldencity-app'
    static_configs:
      - targets: ['goldencity-app:3099']
    metrics_path: '/metrics'
    scrape_interval: 30s

  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']
EOF

# Create systemd service for the application
cat > /etc/systemd/system/goldencity.service << 'EOF'
[Unit]
Description=GoldenCity Real Estate Platform
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=true
WorkingDirectory=/opt/goldencity
ExecStart=/usr/local/bin/docker-compose -f docker-compose.prod.yml up -d
ExecStop=/usr/local/bin/docker-compose -f docker-compose.prod.yml down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
EOF

# Create CloudWatch configuration
cat > /opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json << 'EOF'
{
  "agent": {
    "metrics_collection_interval": 60,
    "run_as_user": "cwagent"
  },
  "logs": {
    "logs_collected": {
      "files": {
        "collect_list": [
          {
            "file_path": "/opt/goldencity/logs/*.log",
            "log_group_name": "/aws/ec2/goldencity",
            "log_stream_name": "{instance_id}/application.log"
          }
        ]
      }
    }
  },
  "metrics": {
    "namespace": "GoldenCity/Application",
    "metrics_collected": {
      "cpu": {
        "measurement": [
          "cpu_usage_idle",
          "cpu_usage_iowait",
          "cpu_usage_user",
          "cpu_usage_system"
        ],
        "metrics_collection_interval": 60
      },
      "disk": {
        "measurement": [
          "used_percent"
        ],
        "metrics_collection_interval": 60,
        "resources": [
          "*"
        ]
      },
      "diskio": {
        "measurement": [
          "io_time"
        ],
        "metrics_collection_interval": 60,
        "resources": [
          "*"
        ]
      },
      "mem": {
        "measurement": [
          "mem_used_percent"
        ],
        "metrics_collection_interval": 60
      }
    }
  }
}
EOF

# Create health check endpoint
mkdir -p /var/www/html
echo "healthy" > /var/www/html/health

# Set up log rotation
cat > /etc/logrotate.d/goldencity << 'EOF'
/opt/goldencity/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0644 ec2-user ec2-user
    postrotate
        docker-compose -f /opt/goldencity/docker-compose.prod.yml restart goldencity-app
    endscript
}
EOF

# Create deployment script
cat > deploy.sh << 'EOF'
#!/bin/bash
echo "Starting GoldenCity deployment..."

# Pull latest image (in production, this would be from ECR or Docker Hub)
# docker pull your-registry/goldencity:latest

# Stop existing containers
docker-compose -f docker-compose.prod.yml down

# Start new containers
docker-compose -f docker-compose.prod.yml up -d

# Wait for health check
sleep 30

# Verify deployment
if curl -f http://localhost:3099/health; then
    echo "✅ Deployment successful!"
else
    echo "❌ Deployment failed!"
    exit 1
fi
EOF

chmod +x deploy.sh

# Start CloudWatch agent
/opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
    -a fetch-config \
    -m ec2 \
    -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json \
    -s

# Enable and start services
systemctl daemon-reload
systemctl enable goldencity.service

# Create logs directory
mkdir -p logs
chown -R ec2-user:ec2-user /opt/goldencity

# Start the application (after Docker image is available)
# systemctl start goldencity.service

echo "✅ GoldenCity infrastructure setup complete!"
echo "📝 Next steps:"
echo "1. Build and push Docker image to registry"
echo "2. Run: systemctl start goldencity.service"
echo "3. Access application at: http://$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)"

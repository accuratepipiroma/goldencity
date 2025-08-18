#!/bin/bash

# =====================================================
# GoldenCity - AWS EC2 Management Script
# Launch, manage, and monitor EC2 instances
# =====================================================

set -e  # Exit on any error

# Configuration
INSTANCE_TYPE="t3.medium"
AMI_ID="ami-0c02fb55956c7d316"  # Amazon Linux 2 AMI (update as needed)
KEY_NAME="goldencity-keypair"
SECURITY_GROUP="goldencity-sg"
REGION="us-east-1"
PROFILE="default"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" >&2
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Check AWS CLI
check_aws_cli() {
    log "Checking AWS CLI setup..."
    
    if ! command -v aws &> /dev/null; then
        error "AWS CLI not found"
        exit 1
    fi
    
    if ! aws sts get-caller-identity --profile $PROFILE &> /dev/null; then
        error "AWS credentials not configured"
        exit 1
    fi
    
    success "AWS CLI configured correctly"
}

# Create key pair
create_key_pair() {
    log "Creating key pair: $KEY_NAME"
    
    if aws ec2 describe-key-pairs --key-names $KEY_NAME --profile $PROFILE &> /dev/null; then
        warning "Key pair already exists"
        return 0
    fi
    
    aws ec2 create-key-pair \
        --key-name $KEY_NAME \
        --profile $PROFILE \
        --query 'KeyMaterial' \
        --output text > ~/.ssh/$KEY_NAME.pem
    
    chmod 400 ~/.ssh/$KEY_NAME.pem
    success "Key pair created: ~/.ssh/$KEY_NAME.pem"
}

# Create security group
create_security_group() {
    log "Creating security group: $SECURITY_GROUP"
    
    # Get default VPC
    local vpc_id=$(aws ec2 describe-vpcs \
        --filters "Name=isDefault,Values=true" \
        --profile $PROFILE \
        --query 'Vpcs[0].VpcId' \
        --output text)
    
    if aws ec2 describe-security-groups --group-names $SECURITY_GROUP --profile $PROFILE &> /dev/null; then
        warning "Security group already exists"
        return 0
    fi
    
    # Create security group
    local sg_id=$(aws ec2 create-security-group \
        --group-name $SECURITY_GROUP \
        --description "GoldenCity application security group" \
        --vpc-id $vpc_id \
        --profile $PROFILE \
        --query 'GroupId' \
        --output text)
    
    # Add rules
    aws ec2 authorize-security-group-ingress \
        --group-id $sg_id \
        --protocol tcp \
        --port 22 \
        --cidr 0.0.0.0/0 \
        --profile $PROFILE
    
    aws ec2 authorize-security-group-ingress \
        --group-id $sg_id \
        --protocol tcp \
        --port 80 \
        --cidr 0.0.0.0/0 \
        --profile $PROFILE
    
    aws ec2 authorize-security-group-ingress \
        --group-id $sg_id \
        --protocol tcp \
        --port 443 \
        --cidr 0.0.0.0/0 \
        --profile $PROFILE
    
    aws ec2 authorize-security-group-ingress \
        --group-id $sg_id \
        --protocol tcp \
        --port 3099 \
        --cidr 0.0.0.0/0 \
        --profile $PROFILE
    
    success "Security group created: $sg_id"
}

# Launch EC2 instance
launch_instance() {
    log "Launching EC2 instance..."
    
    # Create user data script
    cat > /tmp/user-data.sh << 'EOF'
#!/bin/bash
yum update -y
yum install -y docker git

# Start Docker
systemctl start docker
systemctl enable docker
usermod -a -G docker ec2-user

# Install Node.js
curl -sL https://rpm.nodesource.com/setup_18.x | bash -
yum install -y nodejs

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.24.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Create application directory
mkdir -p /opt/goldencity
chown ec2-user:ec2-user /opt/goldencity

# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/amazon_linux/amd64/latest/amazon-cloudwatch-agent.rpm
rpm -U ./amazon-cloudwatch-agent.rpm

echo "EC2 setup completed" > /tmp/setup-complete.txt
EOF
    
    # Launch instance
    local instance_id=$(aws ec2 run-instances \
        --image-id $AMI_ID \
        --count 1 \
        --instance-type $INSTANCE_TYPE \
        --key-name $KEY_NAME \
        --security-groups $SECURITY_GROUP \
        --user-data file:///tmp/user-data.sh \
        --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=GoldenCity-App},{Key=Project,Value=GoldenCity}]' \
        --profile $PROFILE \
        --query 'Instances[0].InstanceId' \
        --output text)
    
    success "Instance launched: $instance_id"
    
    # Wait for instance to be running
    log "Waiting for instance to be running..."
    aws ec2 wait instance-running --instance-ids $instance_id --profile $PROFILE
    
    # Get public IP
    local public_ip=$(aws ec2 describe-instances \
        --instance-ids $instance_id \
        --profile $PROFILE \
        --query 'Reservations[0].Instances[0].PublicIpAddress' \
        --output text)
    
    success "Instance is running at: $public_ip"
    log "SSH command: ssh -i ~/.ssh/$KEY_NAME.pem ec2-user@$public_ip"
}

# List instances
list_instances() {
    log "Listing EC2 instances..."
    
    aws ec2 describe-instances \
        --filters "Name=tag:Project,Values=GoldenCity" \
        --profile $PROFILE \
        --query 'Reservations[*].Instances[*].[InstanceId,State.Name,InstanceType,PublicIpAddress,Tags[?Key==`Name`].Value|[0]]' \
        --output table
}

# Connect to instance
connect_instance() {
    local instance_id=$1
    
    if [ -z "$instance_id" ]; then
        error "Please provide instance ID"
        return 1
    fi
    
    local public_ip=$(aws ec2 describe-instances \
        --instance-ids $instance_id \
        --profile $PROFILE \
        --query 'Reservations[0].Instances[0].PublicIpAddress' \
        --output text)
    
    if [ "$public_ip" = "null" ] || [ -z "$public_ip" ]; then
        error "Instance has no public IP or is not running"
        return 1
    fi
    
    log "Connecting to instance: $instance_id ($public_ip)"
    ssh -i ~/.ssh/$KEY_NAME.pem ec2-user@$public_ip
}

# Deploy application to instance
deploy_to_instance() {
    local instance_id=$1
    
    if [ -z "$instance_id" ]; then
        error "Please provide instance ID"
        return 1
    fi
    
    local public_ip=$(aws ec2 describe-instances \
        --instance-ids $instance_id \
        --profile $PROFILE \
        --query 'Reservations[0].Instances[0].PublicIpAddress' \
        --output text)
    
    log "Deploying application to instance: $instance_id"
    
    # Create deployment script
    cat > /tmp/deploy.sh << 'EOF'
#!/bin/bash
cd /opt/goldencity

# Clone or update repository
if [ -d ".git" ]; then
    git pull origin main
else
    git clone https://github.com/your-repo/goldencity.git .
fi

# Build and start application
npm install
npm run build

# Create environment file
cat > .env << EOL
NODE_ENV=production
PORT=3099
MONGO_URI=your-mongodb-uri
EOL

# Start with Docker Compose
docker-compose up -d

echo "Deployment completed"
EOF
    
    # Copy and execute deployment script
    scp -i ~/.ssh/$KEY_NAME.pem /tmp/deploy.sh ec2-user@$public_ip:/tmp/
    ssh -i ~/.ssh/$KEY_NAME.pem ec2-user@$public_ip "chmod +x /tmp/deploy.sh && sudo /tmp/deploy.sh"
    
    success "Application deployed successfully"
    log "Access at: http://$public_ip"
}

# Monitor instance
monitor_instance() {
    local instance_id=$1
    
    if [ -z "$instance_id" ]; then
        error "Please provide instance ID"
        return 1
    fi
    
    log "Monitoring instance: $instance_id"
    
    # Get CloudWatch metrics
    aws cloudwatch get-metric-statistics \
        --namespace AWS/EC2 \
        --metric-name CPUUtilization \
        --dimensions Name=InstanceId,Value=$instance_id \
        --statistics Average \
        --start-time $(date -u -d '1 hour ago' +%Y-%m-%dT%H:%M:%S) \
        --end-time $(date -u +%Y-%m-%dT%H:%M:%S) \
        --period 300 \
        --profile $PROFILE \
        --output table
}

# Stop instance
stop_instance() {
    local instance_id=$1
    
    if [ -z "$instance_id" ]; then
        error "Please provide instance ID"
        return 1
    fi
    
    log "Stopping instance: $instance_id"
    aws ec2 stop-instances --instance-ids $instance_id --profile $PROFILE
    success "Instance stop initiated"
}

# Start instance
start_instance() {
    local instance_id=$1
    
    if [ -z "$instance_id" ]; then
        error "Please provide instance ID"
        return 1
    fi
    
    log "Starting instance: $instance_id"
    aws ec2 start-instances --instance-ids $instance_id --profile $PROFILE
    success "Instance start initiated"
}

# Terminate instance
terminate_instance() {
    local instance_id=$1
    
    if [ -z "$instance_id" ]; then
        error "Please provide instance ID"
        return 1
    fi
    
    read -p "Are you sure you want to terminate instance $instance_id? (y/N): " confirm
    if [[ $confirm =~ ^[Yy]$ ]]; then
        log "Terminating instance: $instance_id"
        aws ec2 terminate-instances --instance-ids $instance_id --profile $PROFILE
        success "Instance termination initiated"
    else
        log "Operation cancelled"
    fi
}

# Create AMI from instance
create_ami() {
    local instance_id=$1
    local ami_name="goldencity-$(date +%Y%m%d-%H%M%S)"
    
    if [ -z "$instance_id" ]; then
        error "Please provide instance ID"
        return 1
    fi
    
    log "Creating AMI from instance: $instance_id"
    
    local ami_id=$(aws ec2 create-image \
        --instance-id $instance_id \
        --name $ami_name \
        --description "GoldenCity application AMI" \
        --profile $PROFILE \
        --query 'ImageId' \
        --output text)
    
    success "AMI creation initiated: $ami_id"
    log "AMI Name: $ami_name"
}

# Show menu
show_menu() {
    echo
    echo "======================================"
    echo "   GoldenCity AWS EC2 Management"
    echo "======================================"
    echo "1. Check AWS CLI setup"
    echo "2. Create key pair"
    echo "3. Create security group"
    echo "4. Launch instance"
    echo "5. List instances"
    echo "6. Connect to instance"
    echo "7. Deploy application"
    echo "8. Monitor instance"
    echo "9. Stop instance"
    echo "10. Start instance"
    echo "11. Terminate instance"
    echo "12. Create AMI"
    echo "0. Exit"
    echo "======================================"
}

# Main execution
main() {
    if [ $# -eq 0 ]; then
        while true; do
            show_menu
            read -p "Select an option [0-12]: " choice
            
            case $choice in
                1) check_aws_cli ;;
                2) create_key_pair ;;
                3) create_security_group ;;
                4) launch_instance ;;
                5) list_instances ;;
                6) 
                    read -p "Enter instance ID: " instance_id
                    connect_instance "$instance_id"
                    ;;
                7) 
                    read -p "Enter instance ID: " instance_id
                    deploy_to_instance "$instance_id"
                    ;;
                8) 
                    read -p "Enter instance ID: " instance_id
                    monitor_instance "$instance_id"
                    ;;
                9) 
                    read -p "Enter instance ID: " instance_id
                    stop_instance "$instance_id"
                    ;;
                10) 
                    read -p "Enter instance ID: " instance_id
                    start_instance "$instance_id"
                    ;;
                11) 
                    read -p "Enter instance ID: " instance_id
                    terminate_instance "$instance_id"
                    ;;
                12) 
                    read -p "Enter instance ID: " instance_id
                    create_ami "$instance_id"
                    ;;
                0) 
                    log "Goodbye!"
                    exit 0
                    ;;
                *)
                    error "Invalid option"
                    ;;
            esac
            
            echo
            read -p "Press Enter to continue..."
        done
    else
        case $1 in
            "check") check_aws_cli ;;
            "keypair") create_key_pair ;;
            "sg") create_security_group ;;
            "launch") launch_instance ;;
            "list") list_instances ;;
            "connect") connect_instance "$2" ;;
            "deploy") deploy_to_instance "$2" ;;
            "monitor") monitor_instance "$2" ;;
            "stop") stop_instance "$2" ;;
            "start") start_instance "$2" ;;
            "terminate") terminate_instance "$2" ;;
            "ami") create_ami "$2" ;;
            *)
                echo "Usage: $0 [check|keypair|sg|launch|list|connect|deploy|monitor|stop|start|terminate|ami] [instance-id]"
                exit 1
                ;;
        esac
    fi
}

main "$@"

#!/bin/bash

# =====================================================
# GoldenCity - AWS S3 Operations Script
# Upload files, manage buckets, and sync assets
# =====================================================

set -e  # Exit on any error

# Configuration
BUCKET_NAME="goldencity-assets-$(date +%Y%m%d)"
REGION="us-east-1"
PROFILE="default"  # Change to your AWS profile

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

# Check AWS CLI installation
check_aws_cli() {
    log "Checking AWS CLI installation..."
    
    if ! command -v aws &> /dev/null; then
        error "AWS CLI not found. Please install AWS CLI first."
        echo "Installation: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html"
        exit 1
    fi
    
    # Check credentials
    if ! aws sts get-caller-identity --profile $PROFILE &> /dev/null; then
        error "AWS credentials not configured for profile: $PROFILE"
        echo "Run: aws configure --profile $PROFILE"
        exit 1
    fi
    
    success "AWS CLI configured correctly"
    aws sts get-caller-identity --profile $PROFILE
}

# Create S3 bucket
create_bucket() {
    log "Creating S3 bucket: $BUCKET_NAME"
    
    # Check if bucket already exists
    if aws s3api head-bucket --bucket "$BUCKET_NAME" --profile $PROFILE 2>/dev/null; then
        warning "Bucket $BUCKET_NAME already exists"
        return 0
    fi
    
    # Create bucket
    if [ "$REGION" = "us-east-1" ]; then
        aws s3api create-bucket \
            --bucket "$BUCKET_NAME" \
            --profile $PROFILE
    else
        aws s3api create-bucket \
            --bucket "$BUCKET_NAME" \
            --region "$REGION" \
            --create-bucket-configuration LocationConstraint="$REGION" \
            --profile $PROFILE
    fi
    
    # Enable versioning
    aws s3api put-bucket-versioning \
        --bucket "$BUCKET_NAME" \
        --versioning-configuration Status=Enabled \
        --profile $PROFILE
    
    # Set bucket policy for public read access (adjust as needed)
    cat > /tmp/bucket-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::$BUCKET_NAME/public/*"
        }
    ]
}
EOF
    
    aws s3api put-bucket-policy \
        --bucket "$BUCKET_NAME" \
        --policy file:///tmp/bucket-policy.json \
        --profile $PROFILE
    
    # Enable CORS for web access
    cat > /tmp/cors-config.json << EOF
{
    "CORSRules": [
        {
            "AllowedHeaders": ["*"],
            "AllowedMethods": ["GET", "HEAD"],
            "AllowedOrigins": ["*"],
            "ExposeHeaders": [],
            "MaxAgeSeconds": 3000
        }
    ]
}
EOF
    
    aws s3api put-bucket-cors \
        --bucket "$BUCKET_NAME" \
        --cors-configuration file:///tmp/cors-config.json \
        --profile $PROFILE
    
    success "Bucket created successfully: $BUCKET_NAME"
}

# Upload application assets
upload_assets() {
    log "Uploading GoldenCity assets to S3..."
    
    # Create build if it doesn't exist
    if [ ! -d "build" ]; then
        log "Building React application..."
        npm run build
    fi
    
    # Upload build files
    log "Uploading build files..."
    aws s3 sync build/ s3://$BUCKET_NAME/app/ \
        --profile $PROFILE \
        --delete \
        --cache-control "public, max-age=31536000" \
        --exclude "*.html" \
        --exclude "service-worker.js"
    
    # Upload HTML files with different cache control
    aws s3 sync build/ s3://$BUCKET_NAME/app/ \
        --profile $PROFILE \
        --include "*.html" \
        --include "service-worker.js" \
        --cache-control "public, max-age=0, must-revalidate"
    
    # Upload server data
    if [ -d "server/data" ]; then
        log "Uploading server data..."
        aws s3 sync server/data/ s3://$BUCKET_NAME/data/ \
            --profile $PROFILE \
            --exclude "*.log"
    fi
    
    # Upload Docker configurations
    log "Uploading Docker configurations..."
    aws s3 cp Dockerfile s3://$BUCKET_NAME/deploy/Dockerfile --profile $PROFILE
    aws s3 cp docker-compose.yml s3://$BUCKET_NAME/deploy/docker-compose.yml --profile $PROFILE
    
    # Upload Terraform configurations
    if [ -d "terraform" ]; then
        log "Uploading Terraform configurations..."
        aws s3 sync terraform/ s3://$BUCKET_NAME/infrastructure/ \
            --profile $PROFILE \
            --exclude "*.tfstate*" \
            --exclude ".terraform/*"
    fi
    
    success "Assets uploaded successfully"
}

# Create a backup
create_backup() {
    local backup_name="goldencity-backup-$(date +%Y%m%d-%H%M%S)"
    log "Creating backup: $backup_name"
    
    # Create backup directory
    mkdir -p /tmp/$backup_name
    
    # Copy important files
    cp -r server/ /tmp/$backup_name/
    cp -r src/ /tmp/$backup_name/
    cp package*.json /tmp/$backup_name/
    cp .env.example /tmp/$backup_name/
    cp README*.md /tmp/$backup_name/
    
    # Create tar archive
    cd /tmp
    tar -czf $backup_name.tar.gz $backup_name/
    
    # Upload to S3
    aws s3 cp $backup_name.tar.gz s3://$BUCKET_NAME/backups/ \
        --profile $PROFILE \
        --storage-class STANDARD_IA
    
    # Cleanup
    rm -rf /tmp/$backup_name*
    
    success "Backup created: s3://$BUCKET_NAME/backups/$backup_name.tar.gz"
}

# List bucket contents
list_contents() {
    log "Listing S3 bucket contents..."
    aws s3 ls s3://$BUCKET_NAME/ --recursive --human-readable --summarize --profile $PROFILE
}

# Download logs from S3
download_logs() {
    log "Downloading application logs..."
    
    mkdir -p ./downloaded-logs
    aws s3 sync s3://$BUCKET_NAME/logs/ ./downloaded-logs/ \
        --profile $PROFILE \
        --exclude "*" \
        --include "*.log"
    
    success "Logs downloaded to ./downloaded-logs/"
}

# Set up CloudFront distribution
setup_cloudfront() {
    log "Setting up CloudFront distribution for $BUCKET_NAME..."
    
    cat > /tmp/cloudfront-config.json << EOF
{
    "CallerReference": "goldencity-$(date +%s)",
    "Comment": "GoldenCity CDN Distribution",
    "DefaultCacheBehavior": {
        "TargetOriginId": "S3-$BUCKET_NAME",
        "ViewerProtocolPolicy": "redirect-to-https",
        "MinTTL": 0,
        "ForwardedValues": {
            "QueryString": false,
            "Cookies": {
                "Forward": "none"
            }
        },
        "TrustedSigners": {
            "Enabled": false,
            "Quantity": 0
        }
    },
    "Origins": {
        "Quantity": 1,
        "Items": [
            {
                "Id": "S3-$BUCKET_NAME",
                "DomainName": "$BUCKET_NAME.s3.amazonaws.com",
                "S3OriginConfig": {
                    "OriginAccessIdentity": ""
                }
            }
        ]
    },
    "Enabled": true,
    "PriceClass": "PriceClass_100"
}
EOF
    
    local distribution_id=$(aws cloudfront create-distribution \
        --distribution-config file:///tmp/cloudfront-config.json \
        --profile $PROFILE \
        --query 'Distribution.Id' \
        --output text)
    
    success "CloudFront distribution created: $distribution_id"
    log "Distribution domain will be available shortly at:"
    aws cloudfront get-distribution --id $distribution_id --profile $PROFILE \
        --query 'Distribution.DomainName' --output text
}

# Generate pre-signed URLs
generate_presigned_url() {
    local object_key=$1
    local expiry=${2:-3600}  # Default 1 hour
    
    if [ -z "$object_key" ]; then
        error "Please provide object key"
        echo "Usage: generate_presigned_url <object-key> [expiry-seconds]"
        return 1
    fi
    
    log "Generating pre-signed URL for: $object_key"
    
    local url=$(aws s3 presign s3://$BUCKET_NAME/$object_key \
        --expires-in $expiry \
        --profile $PROFILE)
    
    success "Pre-signed URL (expires in ${expiry}s):"
    echo "$url"
}

# Clean up old files
cleanup_old_files() {
    local days=${1:-30}
    log "Cleaning up files older than $days days..."
    
    aws s3api list-objects-v2 \
        --bucket $BUCKET_NAME \
        --profile $PROFILE \
        --query "Contents[?LastModified<='$(date -d "$days days ago" --iso-8601)'].Key" \
        --output text | \
    while read key; do
        if [ "$key" != "None" ] && [ -n "$key" ]; then
            log "Deleting old file: $key"
            aws s3 rm s3://$BUCKET_NAME/$key --profile $PROFILE
        fi
    done
    
    success "Cleanup completed"
}

# Main menu
show_menu() {
    echo
    echo "======================================"
    echo "   GoldenCity AWS S3 Operations"
    echo "======================================"
    echo "1. Check AWS CLI setup"
    echo "2. Create S3 bucket"
    echo "3. Upload application assets"
    echo "4. Create backup"
    echo "5. List bucket contents"
    echo "6. Download logs"
    echo "7. Setup CloudFront CDN"
    echo "8. Generate pre-signed URL"
    echo "9. Cleanup old files"
    echo "0. Exit"
    echo "======================================"
}

# Main execution
main() {
    if [ $# -eq 0 ]; then
        # Interactive mode
        while true; do
            show_menu
            read -p "Select an option [0-9]: " choice
            
            case $choice in
                1) check_aws_cli ;;
                2) create_bucket ;;
                3) upload_assets ;;
                4) create_backup ;;
                5) list_contents ;;
                6) download_logs ;;
                7) setup_cloudfront ;;
                8) 
                    read -p "Enter object key: " obj_key
                    read -p "Enter expiry seconds (default 3600): " exp_time
                    generate_presigned_url "$obj_key" "${exp_time:-3600}"
                    ;;
                9)
                    read -p "Enter days (default 30): " cleanup_days
                    cleanup_old_files "${cleanup_days:-30}"
                    ;;
                0) 
                    log "Goodbye!"
                    exit 0
                    ;;
                *)
                    error "Invalid option. Please try again."
                    ;;
            esac
            
            echo
            read -p "Press Enter to continue..."
        done
    else
        # Command line mode
        case $1 in
            "check") check_aws_cli ;;
            "create") create_bucket ;;
            "upload") upload_assets ;;
            "backup") create_backup ;;
            "list") list_contents ;;
            "logs") download_logs ;;
            "cdn") setup_cloudfront ;;
            "presign") generate_presigned_url "$2" "$3" ;;
            "cleanup") cleanup_old_files "$2" ;;
            *)
                echo "Usage: $0 [check|create|upload|backup|list|logs|cdn|presign|cleanup]"
                exit 1
                ;;
        esac
    fi
}

# Run main function
main "$@"

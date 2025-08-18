#!/bin/bash

# =====================================================
# GoldenCity - AWS Lambda Operations Script
# Deploy and manage serverless functions
# =====================================================

set -e  # Exit on any error

# Configuration
FUNCTION_NAME="goldencity-processor"
REGION="us-east-1"
PROFILE="default"  # Change to your AWS profile
RUNTIME="nodejs18.x"
ROLE_NAME="goldencity-lambda-role"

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
        exit 1
    fi
    
    if ! aws sts get-caller-identity --profile $PROFILE &> /dev/null; then
        error "AWS credentials not configured for profile: $PROFILE"
        echo "Run: aws configure --profile $PROFILE"
        exit 1
    fi
    
    success "AWS CLI configured correctly"
    aws sts get-caller-identity --profile $PROFILE
}

# Create IAM role for Lambda
create_lambda_role() {
    log "Creating IAM role for Lambda: $ROLE_NAME"
    
    # Check if role exists
    if aws iam get-role --role-name $ROLE_NAME --profile $PROFILE &> /dev/null; then
        warning "Role $ROLE_NAME already exists"
        return 0
    fi
    
    # Trust policy for Lambda
    cat > /tmp/trust-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Principal": {
                "Service": "lambda.amazonaws.com"
            },
            "Action": "sts:AssumeRole"
        }
    ]
}
EOF
    
    # Create role
    aws iam create-role \
        --role-name $ROLE_NAME \
        --assume-role-policy-document file:///tmp/trust-policy.json \
        --profile $PROFILE
    
    # Attach basic execution policy
    aws iam attach-role-policy \
        --role-name $ROLE_NAME \
        --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole \
        --profile $PROFILE
    
    # Attach VPC execution policy (if needed)
    aws iam attach-role-policy \
        --role-name $ROLE_NAME \
        --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole \
        --profile $PROFILE
    
    # Create custom policy for GoldenCity operations
    cat > /tmp/goldencity-policy.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:GetObject",
                "s3:PutObject",
                "s3:DeleteObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::goldencity-*",
                "arn:aws:s3:::goldencity-*/*"
            ]
        },
        {
            "Effect": "Allow",
            "Action": [
                "logs:CreateLogGroup",
                "logs:CreateLogStream",
                "logs:PutLogEvents",
                "logs:DescribeLogStreams",
                "logs:DescribeLogGroups"
            ],
            "Resource": "arn:aws:logs:*:*:*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "sns:Publish"
            ],
            "Resource": "arn:aws:sns:*:*:goldencity-*"
        }
    ]
}
EOF
    
    aws iam create-policy \
        --policy-name GoldenCityLambdaPolicy \
        --policy-document file:///tmp/goldencity-policy.json \
        --profile $PROFILE
    
    # Get account ID for policy ARN
    local account_id=$(aws sts get-caller-identity --profile $PROFILE --query Account --output text)
    
    aws iam attach-role-policy \
        --role-name $ROLE_NAME \
        --policy-arn arn:aws:iam::$account_id:policy/GoldenCityLambdaPolicy \
        --profile $PROFILE
    
    success "Lambda role created successfully"
}

# Create Lambda function code
create_lambda_code() {
    log "Creating Lambda function code..."
    
    mkdir -p lambda-functions/goldencity-processor
    cd lambda-functions/goldencity-processor
    
    # Create package.json
    cat > package.json << EOF
{
  "name": "goldencity-processor",
  "version": "1.0.0",
  "description": "GoldenCity serverless processor",
  "main": "index.js",
  "dependencies": {
    "aws-sdk": "^2.1400.0"
  }
}
EOF
    
    # Create main Lambda function
    cat > index.js << 'EOF'
const AWS = require('aws-sdk');

// Initialize AWS services
const s3 = new AWS.S3();
const sns = new AWS.SNS();

/**
 * GoldenCity Lambda Processor
 * Handles various background tasks for the application
 */
exports.handler = async (event, context) => {
    console.log('Event received:', JSON.stringify(event, null, 2));
    
    try {
        const { action, payload } = event;
        
        switch (action) {
            case 'process-image':
                return await processImage(payload);
            case 'send-notification':
                return await sendNotification(payload);
            case 'backup-data':
                return await backupData(payload);
            case 'health-check':
                return await healthCheck();
            default:
                throw new Error(`Unknown action: ${action}`);
        }
    } catch (error) {
        console.error('Lambda execution error:', error);
        
        return {
            statusCode: 500,
            body: JSON.stringify({
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            })
        };
    }
};

/**
 * Process uploaded images
 */
async function processImage(payload) {
    const { bucket, key } = payload;
    
    console.log(`Processing image: s3://${bucket}/${key}`);
    
    // Get image from S3
    const imageData = await s3.getObject({
        Bucket: bucket,
        Key: key
    }).promise();
    
    // Here you would add image processing logic
    // For example: resize, optimize, generate thumbnails
    
    // Store processed image
    const processedKey = `processed/${key}`;
    await s3.putObject({
        Bucket: bucket,
        Key: processedKey,
        Body: imageData.Body,
        ContentType: imageData.ContentType,
        Metadata: {
            'processed-at': new Date().toISOString(),
            'original-size': imageData.ContentLength.toString()
        }
    }).promise();
    
    return {
        statusCode: 200,
        body: JSON.stringify({
            success: true,
            message: 'Image processed successfully',
            originalKey: key,
            processedKey: processedKey,
            timestamp: new Date().toISOString()
        })
    };
}

/**
 * Send notifications via SNS
 */
async function sendNotification(payload) {
    const { topicArn, message, subject } = payload;
    
    console.log(`Sending notification to: ${topicArn}`);
    
    const result = await sns.publish({
        TopicArn: topicArn,
        Message: JSON.stringify(message),
        Subject: subject || 'GoldenCity Notification'
    }).promise();
    
    return {
        statusCode: 200,
        body: JSON.stringify({
            success: true,
            messageId: result.MessageId,
            timestamp: new Date().toISOString()
        })
    };
}

/**
 * Backup application data
 */
async function backupData(payload) {
    const { sourceBucket, backupBucket, prefix } = payload;
    
    console.log(`Backing up data from ${sourceBucket} to ${backupBucket}`);
    
    // List objects to backup
    const objects = await s3.listObjectsV2({
        Bucket: sourceBucket,
        Prefix: prefix
    }).promise();
    
    const backupPromises = objects.Contents.map(async (object) => {
        const copyParams = {
            Bucket: backupBucket,
            CopySource: `${sourceBucket}/${object.Key}`,
            Key: `backup-${new Date().toISOString().split('T')[0]}/${object.Key}`,
            StorageClass: 'STANDARD_IA'
        };
        
        return s3.copyObject(copyParams).promise();
    });
    
    await Promise.all(backupPromises);
    
    return {
        statusCode: 200,
        body: JSON.stringify({
            success: true,
            message: `Backed up ${objects.Contents.length} objects`,
            timestamp: new Date().toISOString()
        })
    };
}

/**
 * Health check function
 */
async function healthCheck() {
    const memoryUsage = process.memoryUsage();
    
    return {
        statusCode: 200,
        body: JSON.stringify({
            success: true,
            status: 'healthy',
            runtime: process.version,
            memory: {
                rss: Math.round(memoryUsage.rss / 1024 / 1024) + ' MB',
                heapTotal: Math.round(memoryUsage.heapTotal / 1024 / 1024) + ' MB',
                heapUsed: Math.round(memoryUsage.heapUsed / 1024 / 1024) + ' MB'
            },
            timestamp: new Date().toISOString()
        })
    };
}
EOF
    
    # Install dependencies
    npm install
    
    # Create deployment package
    zip -r ../goldencity-processor.zip .
    cd ../..
    
    success "Lambda function code created"
}

# Deploy Lambda function
deploy_lambda() {
    log "Deploying Lambda function: $FUNCTION_NAME"
    
    # Get role ARN
    local account_id=$(aws sts get-caller-identity --profile $PROFILE --query Account --output text)
    local role_arn="arn:aws:iam::$account_id:role/$ROLE_NAME"
    
    # Check if function exists
    if aws lambda get-function --function-name $FUNCTION_NAME --profile $PROFILE &> /dev/null; then
        log "Updating existing function..."
        
        aws lambda update-function-code \
            --function-name $FUNCTION_NAME \
            --zip-file fileb://lambda-functions/goldencity-processor.zip \
            --profile $PROFILE
        
        aws lambda update-function-configuration \
            --function-name $FUNCTION_NAME \
            --runtime $RUNTIME \
            --handler index.handler \
            --timeout 30 \
            --memory-size 256 \
            --profile $PROFILE
    else
        log "Creating new function..."
        
        aws lambda create-function \
            --function-name $FUNCTION_NAME \
            --runtime $RUNTIME \
            --role $role_arn \
            --handler index.handler \
            --zip-file fileb://lambda-functions/goldencity-processor.zip \
            --timeout 30 \
            --memory-size 256 \
            --description "GoldenCity background processor" \
            --environment Variables="{NODE_ENV=production}" \
            --profile $PROFILE
    fi
    
    success "Lambda function deployed successfully"
}

# Test Lambda function
test_lambda() {
    log "Testing Lambda function..."
    
    # Test health check
    cat > /tmp/test-payload.json << EOF
{
    "action": "health-check"
}
EOF
    
    log "Running health check test..."
    aws lambda invoke \
        --function-name $FUNCTION_NAME \
        --payload file:///tmp/test-payload.json \
        --profile $PROFILE \
        /tmp/lambda-response.json
    
    log "Response:"
    cat /tmp/lambda-response.json | jq '.'
    
    success "Lambda test completed"
}

# Create API Gateway integration
create_api_gateway() {
    log "Creating API Gateway integration..."
    
    # Create REST API
    local api_id=$(aws apigateway create-rest-api \
        --name "goldencity-api" \
        --description "GoldenCity Lambda API" \
        --profile $PROFILE \
        --query 'id' \
        --output text)
    
    # Get root resource ID
    local root_id=$(aws apigateway get-resources \
        --rest-api-id $api_id \
        --profile $PROFILE \
        --query 'items[0].id' \
        --output text)
    
    # Create resource
    local resource_id=$(aws apigateway create-resource \
        --rest-api-id $api_id \
        --parent-id $root_id \
        --path-part "process" \
        --profile $PROFILE \
        --query 'id' \
        --output text)
    
    # Create method
    aws apigateway put-method \
        --rest-api-id $api_id \
        --resource-id $resource_id \
        --http-method POST \
        --authorization-type NONE \
        --profile $PROFILE
    
    # Get account ID and region for Lambda ARN
    local account_id=$(aws sts get-caller-identity --profile $PROFILE --query Account --output text)
    local lambda_arn="arn:aws:lambda:$REGION:$account_id:function:$FUNCTION_NAME"
    
    # Create integration
    aws apigateway put-integration \
        --rest-api-id $api_id \
        --resource-id $resource_id \
        --http-method POST \
        --type AWS_PROXY \
        --integration-http-method POST \
        --uri "arn:aws:apigateway:$REGION:lambda:path/2015-03-31/functions/$lambda_arn/invocations" \
        --profile $PROFILE
    
    # Grant API Gateway permission to invoke Lambda
    aws lambda add-permission \
        --function-name $FUNCTION_NAME \
        --statement-id api-gateway-invoke \
        --action lambda:InvokeFunction \
        --principal apigateway.amazonaws.com \
        --source-arn "arn:aws:execute-api:$REGION:$account_id:$api_id/*/*" \
        --profile $PROFILE
    
    # Deploy API
    aws apigateway create-deployment \
        --rest-api-id $api_id \
        --stage-name prod \
        --profile $PROFILE
    
    success "API Gateway created successfully"
    log "API Endpoint: https://$api_id.execute-api.$REGION.amazonaws.com/prod/process"
}

# List Lambda functions
list_functions() {
    log "Listing Lambda functions..."
    aws lambda list-functions --profile $PROFILE --output table
}

# Get function logs
get_logs() {
    local log_group="/aws/lambda/$FUNCTION_NAME"
    log "Getting logs for function: $FUNCTION_NAME"
    
    # Get latest log stream
    local log_stream=$(aws logs describe-log-streams \
        --log-group-name $log_group \
        --order-by LastEventTime \
        --descending \
        --max-items 1 \
        --profile $PROFILE \
        --query 'logStreams[0].logStreamName' \
        --output text)
    
    if [ "$log_stream" != "None" ]; then
        aws logs get-log-events \
            --log-group-name $log_group \
            --log-stream-name $log_stream \
            --profile $PROFILE \
            --query 'events[*].[timestamp,message]' \
            --output table
    else
        warning "No log streams found for function: $FUNCTION_NAME"
    fi
}

# Delete Lambda function
delete_function() {
    log "Deleting Lambda function: $FUNCTION_NAME"
    
    read -p "Are you sure you want to delete the function? (y/N): " confirm
    if [[ $confirm =~ ^[Yy]$ ]]; then
        aws lambda delete-function \
            --function-name $FUNCTION_NAME \
            --profile $PROFILE
        
        success "Lambda function deleted"
    else
        log "Operation cancelled"
    fi
}

# Main menu
show_menu() {
    echo
    echo "======================================"
    echo "   GoldenCity AWS Lambda Operations"
    echo "======================================"
    echo "1. Check AWS CLI setup"
    echo "2. Create IAM role"
    echo "3. Create Lambda code"
    echo "4. Deploy Lambda function"
    echo "5. Test Lambda function"
    echo "6. Create API Gateway"
    echo "7. List functions"
    echo "8. Get function logs"
    echo "9. Delete function"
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
                2) create_lambda_role ;;
                3) create_lambda_code ;;
                4) deploy_lambda ;;
                5) test_lambda ;;
                6) create_api_gateway ;;
                7) list_functions ;;
                8) get_logs ;;
                9) delete_function ;;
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
            "role") create_lambda_role ;;
            "code") create_lambda_code ;;
            "deploy") deploy_lambda ;;
            "test") test_lambda ;;
            "api") create_api_gateway ;;
            "list") list_functions ;;
            "logs") get_logs ;;
            "delete") delete_function ;;
            *)
                echo "Usage: $0 [check|role|code|deploy|test|api|list|logs|delete]"
                exit 1
                ;;
        esac
    fi
}

# Run main function
main "$@"

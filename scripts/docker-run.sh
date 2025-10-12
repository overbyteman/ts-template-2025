#!/bin/bash

# Docker run script for TS Template 2025
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
APP="auth"
TAG="latest"
PORT="3001"
ENV_FILE=""
DETACH=false
REMOVE=false

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to show usage
show_usage() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -a, --app APP        Application to run (default: auth)"
    echo "  -t, --tag TAG        Docker tag (default: latest)"
    echo "  -p, --port PORT      Host port to map (default: 3001)"
    echo "  -e, --env-file FILE  Environment file to load"
    echo "  -d, --detach         Run in detached mode"
    echo "  -r, --remove         Remove container after exit"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                           # Run auth:latest on port 3001"
    echo "  $0 -a auth -t v1.0.0        # Run auth:v1.0.0"
    echo "  $0 -p 8080 -d               # Run on port 8080 in detached mode"
    echo "  $0 -e .env.production       # Run with environment file"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -a|--app)
            APP="$2"
            shift 2
            ;;
        -t|--tag)
            TAG="$2"
            shift 2
            ;;
        -p|--port)
            PORT="$2"
            shift 2
            ;;
        -e|--env-file)
            ENV_FILE="$2"
            shift 2
            ;;
        -d|--detach)
            DETACH=true
            shift
            ;;
        -r|--remove)
            REMOVE=true
            shift
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Set image name
IMAGE_NAME="ts-template-2025-$APP"
FULL_IMAGE_NAME="$IMAGE_NAME:$TAG"
CONTAINER_NAME="ts-template-2025-$APP-$TAG"

print_status "Running Docker container: $FULL_IMAGE_NAME"
print_status "Container name: $CONTAINER_NAME"
print_status "Port mapping: $PORT:3001"

# Check if image exists
if ! docker images "$IMAGE_NAME" --format "{{.Tag}}" | grep -q "^$TAG$"; then
    print_warning "Image $FULL_IMAGE_NAME not found. Building it first..."
    ./scripts/docker-build.sh -a "$APP" -t "$TAG"
fi

# Build docker run command
DOCKER_CMD="docker run"

# Add container name
DOCKER_CMD="$DOCKER_CMD --name $CONTAINER_NAME"

# Add port mapping
DOCKER_CMD="$DOCKER_CMD -p $PORT:3001"

# Add environment file if specified
if [ -n "$ENV_FILE" ]; then
    if [ -f "$ENV_FILE" ]; then
        DOCKER_CMD="$DOCKER_CMD --env-file $ENV_FILE"
        print_status "Using environment file: $ENV_FILE"
    else
        print_error "Environment file not found: $ENV_FILE"
        exit 1
    fi
fi

# Add volume mounts for data persistence
DOCKER_CMD="$DOCKER_CMD -v ${APP}_data:/app/data"
DOCKER_CMD="$DOCKER_CMD -v ${APP}_logs:/app/logs"

# Add detach flag if requested
if [ "$DETACH" = true ]; then
    DOCKER_CMD="$DOCKER_CMD -d"
fi

# Add remove flag if requested
if [ "$REMOVE" = true ]; then
    DOCKER_CMD="$DOCKER_CMD --rm"
fi

# Add image name
DOCKER_CMD="$DOCKER_CMD $FULL_IMAGE_NAME"

print_status "Executing: $DOCKER_CMD"

# Run the container
if eval "$DOCKER_CMD"; then
    print_success "Container started successfully!"
    
    if [ "$DETACH" = true ]; then
        print_status "Container is running in detached mode"
        print_status "Container ID: $(docker ps -q -f name=$CONTAINER_NAME)"
        print_status "To view logs: docker logs $CONTAINER_NAME"
        print_status "To stop: docker stop $CONTAINER_NAME"
        print_status "To remove: docker rm $CONTAINER_NAME"
    else
        print_status "Container is running in foreground mode"
        print_status "Press Ctrl+C to stop"
    fi
    
    print_status "Application should be available at: http://localhost:$PORT"
    print_status "Health check: http://localhost:$PORT/health"
    print_status "API docs: http://localhost:$PORT/docs"
else
    print_error "Failed to start container"
    exit 1
fi

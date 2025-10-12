#!/bin/bash

# Docker build script for TS Template 2025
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
PUSH=false
PLATFORM="linux/amd64"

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
    echo "  -a, --app APP        Application to build (default: auth)"
    echo "  -t, --tag TAG        Docker tag (default: latest)"
    echo "  -p, --push           Push to registry after build"
    echo "  --platform PLATFORM  Target platform (default: linux/amd64)"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                           # Build auth:latest"
    echo "  $0 -a auth -t v1.0.0        # Build auth:v1.0.0"
    echo "  $0 -a auth -t v1.0.0 -p     # Build and push auth:v1.0.0"
    echo "  $0 --platform linux/arm64   # Build for ARM64"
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
        -p|--push)
            PUSH=true
            shift
            ;;
        --platform)
            PLATFORM="$2"
            shift 2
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

# Validate app
if [ ! -d "apps/$APP" ]; then
    print_error "App '$APP' not found in apps/"
    exit 1
fi

# Set image name
IMAGE_NAME="ts-template-2025-$APP"
FULL_IMAGE_NAME="$IMAGE_NAME:$TAG"

print_status "Building Docker image: $FULL_IMAGE_NAME"
print_status "Platform: $PLATFORM"
print_status "App: $APP"

# Check if Dockerfile exists
DOCKERFILE="apps/$APP/Dockerfile"
if [ ! -f "$DOCKERFILE" ]; then
    print_error "Dockerfile not found: $DOCKERFILE"
    exit 1
fi

# Build the Docker image
print_status "Building image..."
if docker build \
    --platform "$PLATFORM" \
    --tag "$FULL_IMAGE_NAME" \
    --file "$DOCKERFILE" \
    .; then
    print_success "Image built successfully: $FULL_IMAGE_NAME"
else
    print_error "Failed to build image"
    exit 1
fi

# Show image info
print_status "Image information:"
docker images "$IMAGE_NAME" --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}"

# Push to registry if requested
if [ "$PUSH" = true ]; then
    print_status "Pushing image to registry..."
    if docker push "$FULL_IMAGE_NAME"; then
        print_success "Image pushed successfully: $FULL_IMAGE_NAME"
    else
        print_error "Failed to push image"
        exit 1
    fi
fi

print_success "Docker build completed successfully!"
print_status "To run the container:"
echo "  docker run -p 3001:3001 $FULL_IMAGE_NAME"
print_status "To run with docker-compose:"
echo "  docker-compose up $APP"

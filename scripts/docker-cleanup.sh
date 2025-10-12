#!/bin/bash

# Docker cleanup script for TS Template 2025
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
CLEANUP_IMAGES=false
CLEANUP_CONTAINERS=false
CLEANUP_VOLUMES=false
CLEANUP_NETWORKS=false
CLEANUP_ALL=false
FORCE=false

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
    echo "  -i, --images         Clean up unused images"
    echo "  -c, --containers     Clean up stopped containers"
    echo "  -v, --volumes        Clean up unused volumes"
    echo "  -n, --networks       Clean up unused networks"
    echo "  -a, --all            Clean up everything (images, containers, volumes, networks)"
    echo "  -f, --force          Force cleanup without confirmation"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 -i                # Clean up unused images"
    echo "  $0 -c -v             # Clean up containers and volumes"
    echo "  $0 -a -f             # Clean up everything without confirmation"
}

# Function to confirm action
confirm() {
    if [ "$FORCE" = true ]; then
        return 0
    fi
    
    read -p "Are you sure you want to continue? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        return 0
    else
        return 1
    fi
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -i|--images)
            CLEANUP_IMAGES=true
            shift
            ;;
        -c|--containers)
            CLEANUP_CONTAINERS=true
            shift
            ;;
        -v|--volumes)
            CLEANUP_VOLUMES=true
            shift
            ;;
        -n|--networks)
            CLEANUP_NETWORKS=true
            shift
            ;;
        -a|--all)
            CLEANUP_ALL=true
            shift
            ;;
        -f|--force)
            FORCE=true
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

# If no options specified, show usage
if [ "$CLEANUP_IMAGES" = false ] && [ "$CLEANUP_CONTAINERS" = false ] && [ "$CLEANUP_VOLUMES" = false ] && [ "$CLEANUP_NETWORKS" = false ] && [ "$CLEANUP_ALL" = false ]; then
    show_usage
    exit 1
fi

# Set all flags if --all is specified
if [ "$CLEANUP_ALL" = true ]; then
    CLEANUP_IMAGES=true
    CLEANUP_CONTAINERS=true
    CLEANUP_VOLUMES=true
    CLEANUP_NETWORKS=true
fi

print_status "Starting Docker cleanup..."

# Clean up images
if [ "$CLEANUP_IMAGES" = true ]; then
    print_status "Cleaning up unused images..."
    
    # Show images that will be removed
    UNUSED_IMAGES=$(docker images -f "dangling=true" -q)
    if [ -n "$UNUSED_IMAGES" ]; then
        print_warning "The following unused images will be removed:"
        docker images -f "dangling=true" --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}\t{{.CreatedAt}}"
        
        if confirm; then
            if docker image prune -f; then
                print_success "Unused images cleaned up successfully"
            else
                print_error "Failed to clean up unused images"
            fi
        else
            print_warning "Skipping image cleanup"
        fi
    else
        print_status "No unused images found"
    fi
fi

# Clean up containers
if [ "$CLEANUP_CONTAINERS" = true ]; then
    print_status "Cleaning up stopped containers..."
    
    # Show containers that will be removed
    STOPPED_CONTAINERS=$(docker ps -a -f "status=exited" -q)
    if [ -n "$STOPPED_CONTAINERS" ]; then
        print_warning "The following stopped containers will be removed:"
        docker ps -a -f "status=exited" --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.CreatedAt}}"
        
        if confirm; then
            if docker container prune -f; then
                print_success "Stopped containers cleaned up successfully"
            else
                print_error "Failed to clean up stopped containers"
            fi
        else
            print_warning "Skipping container cleanup"
        fi
    else
        print_status "No stopped containers found"
    fi
fi

# Clean up volumes
if [ "$CLEANUP_VOLUMES" = true ]; then
    print_status "Cleaning up unused volumes..."
    
    # Show volumes that will be removed
    UNUSED_VOLUMES=$(docker volume ls -f "dangling=true" -q)
    if [ -n "$UNUSED_VOLUMES" ]; then
        print_warning "The following unused volumes will be removed:"
        docker volume ls -f "dangling=true" --format "table {{.Driver}}\t{{.Name}}\t{{.Size}}"
        
        if confirm; then
            if docker volume prune -f; then
                print_success "Unused volumes cleaned up successfully"
            else
                print_error "Failed to clean up unused volumes"
            fi
        else
            print_warning "Skipping volume cleanup"
        fi
    else
        print_status "No unused volumes found"
    fi
fi

# Clean up networks
if [ "$CLEANUP_NETWORKS" = true ]; then
    print_status "Cleaning up unused networks..."
    
    # Show networks that will be removed
    UNUSED_NETWORKS=$(docker network ls -f "type=custom" -q)
    if [ -n "$UNUSED_NETWORKS" ]; then
        print_warning "The following unused networks will be removed:"
        docker network ls -f "type=custom" --format "table {{.Name}}\t{{.Driver}}\t{{.Scope}}"
        
        if confirm; then
            if docker network prune -f; then
                print_success "Unused networks cleaned up successfully"
            else
                print_error "Failed to clean up unused networks"
            fi
        else
            print_warning "Skipping network cleanup"
        fi
    else
        print_status "No unused networks found"
    fi
fi

# Show final status
print_status "Docker cleanup completed!"
print_status "Current Docker status:"
echo "Images: $(docker images -q | wc -l)"
echo "Containers: $(docker ps -a -q | wc -l)"
echo "Volumes: $(docker volume ls -q | wc -l)"
echo "Networks: $(docker network ls -q | wc -l)"

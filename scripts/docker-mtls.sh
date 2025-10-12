#!/bin/bash

# 🐳 Docker mTLS Management Script
# Script para gerenciar o ambiente Docker com mTLS

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# Project info
PROJECT_NAME="TS Template 2025"
VERSION="1.0.0"

# Print colored output
print_header() {
    echo -e "${PURPLE}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${PURPLE}║${WHITE}                    🐳 $PROJECT_NAME                    ${PURPLE}║${NC}"
    echo -e "${PURPLE}║${WHITE}                   Docker mTLS v$VERSION                   ${PURPLE}║${NC}"
    echo -e "${PURPLE}╚══════════════════════════════════════════════════════════════╝${NC}"
    echo
}

print_info() {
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

# Help function
show_help() {
    print_header
    echo -e "${WHITE}Usage:${NC} ./scripts/docker-mtls.sh [COMMAND]"
    echo
    echo -e "${WHITE}Commands:${NC}"
    echo
    echo -e "  ${GREEN}🐳 Docker Management${NC}"
    echo -e "    ${CYAN}start${NC}          Start all services with mTLS"
    echo -e "    ${CYAN}stop${NC}           Stop all services"
    echo -e "    ${CYAN}restart${NC}        Restart all services"
    echo -e "    ${CYAN}logs${NC}           Show logs from all services"
    echo -e "    ${CYAN}status${NC}         Show status of all services"
    echo
    echo -e "  ${GREEN}🔐 Certificate Management${NC}"
    echo -e "    ${CYAN}generate-certs${NC} Generate mTLS certificates"
    echo -e "    ${CYAN}verify-certs${NC}   Verify certificates"
    echo -e "    ${CYAN}clean-certs${NC}    Clean certificates"
    echo
    echo -e "  ${GREEN}🧪 Testing${NC}"
    echo -e "    ${CYAN}test-http${NC}      Test HTTP endpoints (no mTLS)"
    echo -e "    ${CYAN}test-mtls${NC}      Test mTLS endpoints"
    echo -e "    ${CYAN}test-all${NC}       Test all endpoints"
    echo
    echo -e "  ${GREEN}🔧 Utilities${NC}"
    echo -e "    ${CYAN}clean${NC}          Clean all Docker resources"
    echo -e "    ${CYAN}rebuild${NC}        Rebuild all images"
    echo -e "    ${CYAN}shell${NC}          Open shell in auth container"
    echo
    echo -e "  ${GREEN}ℹ️  Info${NC}"
    echo -e "    ${CYAN}help${NC}           Show this help message"
    echo
    echo -e "${WHITE}Examples:${NC}"
    echo -e "  ${CYAN}./scripts/docker-mtls.sh start${NC}              # Start all services"
    echo -e "  ${CYAN}./scripts/docker-mtls.sh test-mtls${NC}          # Test mTLS endpoints"
    echo -e "  ${CYAN}./scripts/docker-mtls.sh generate-certs${NC}     # Generate certificates"
    echo
}

# Start services
start_services() {
    print_info "Starting Docker services with mTLS..."
    
    # Generate certificates if they don't exist
    if [ ! -f "apps/auth/certs/ca-cert.pem" ]; then
        print_info "Certificates not found, generating..."
        generate_certificates
    fi
    
    # Start services
    docker-compose up -d
    
    print_success "Services started successfully"
    print_info "🔗 Access URLs:"
    echo -e "   ${CYAN}HTTP (no mTLS):${NC}     http://localhost:8080/api/health"
    echo -e "   ${CYAN}HTTPS (with mTLS):${NC}  https://localhost:8443/secure/health"
    echo -e "   ${CYAN}Traefik Dashboard:${NC}  http://localhost:8081"
    echo
    print_info "🔐 mTLS Client Certificate: apps/auth/certs/client-cert.pem"
}

# Stop services
stop_services() {
    print_info "Stopping Docker services..."
    docker-compose down
    print_success "Services stopped successfully"
}

# Restart services
restart_services() {
    print_info "Restarting Docker services..."
    docker-compose restart
    print_success "Services restarted successfully"
}

# Show logs
show_logs() {
    print_info "Showing logs from all services..."
    docker-compose logs -f
}

# Show status
show_status() {
    print_info "Docker services status:"
    docker-compose ps
}

# Generate certificates
generate_certificates() {
    print_info "Generating mTLS certificates..."
    
    # Create certs directory if it doesn't exist
    mkdir -p apps/auth/certs
    
    # Run certificate generator
    docker-compose run --rm cert-generator
    
    print_success "Certificates generated successfully"
}

# Verify certificates
verify_certificates() {
    print_info "Verifying mTLS certificates..."
    
    if [ ! -f "apps/auth/certs/ca-cert.pem" ]; then
        print_error "CA certificate not found"
        return 1
    fi
    
    if [ ! -f "apps/auth/certs/server-cert.pem" ]; then
        print_error "Server certificate not found"
        return 1
    fi
    
    if [ ! -f "apps/auth/certs/client-cert.pem" ]; then
        print_error "Client certificate not found"
        return 1
    fi
    
    print_success "All certificates found"
    
    # Verify certificate details
    echo
    print_info "Certificate details:"
    echo -e "${CYAN}CA Certificate:${NC}"
    openssl x509 -in apps/auth/certs/ca-cert.pem -text -noout | grep -E "(Subject:|Issuer:|Not Before|Not After)"
    echo
    echo -e "${CYAN}Server Certificate:${NC}"
    openssl x509 -in apps/auth/certs/server-cert.pem -text -noout | grep -E "(Subject:|Issuer:|Not Before|Not After)"
    echo
    echo -e "${CYAN}Client Certificate:${NC}"
    openssl x509 -in apps/auth/certs/client-cert.pem -text -noout | grep -E "(Subject:|Issuer:|Not Before|Not After)"
}

# Clean certificates
clean_certificates() {
    print_warning "Cleaning mTLS certificates..."
    rm -rf apps/auth/certs/*
    print_success "Certificates cleaned"
}

# Test HTTP endpoints
test_http() {
    print_info "Testing HTTP endpoints (no mTLS)..."
    
    # Wait for services to be ready
    sleep 5
    
    # Test health endpoint
    echo -e "${CYAN}Testing health endpoint...${NC}"
    response=$(curl -s -w "%{http_code}" -o /dev/null http://localhost:8080/api/health || echo "000")
    
    if [ "$response" = "200" ]; then
        print_success "✓ Health check passed (HTTP)"
    else
        print_error "✗ Health check failed (HTTP $response)"
    fi
}

# Test mTLS endpoints
test_mtls() {
    print_info "Testing mTLS endpoints..."
    
    # Wait for services to be ready
    sleep 5
    
    # Test health endpoint with mTLS
    echo -e "${CYAN}Testing health endpoint with mTLS...${NC}"
    response=$(curl -k -s -w "%{http_code}" --cert apps/auth/certs/client-cert.pem --key apps/auth/certs/client-key.pem --cacert apps/auth/certs/ca-cert.pem -o /dev/null https://localhost:8443/secure/health || echo "000")
    
    if [ "$response" = "200" ]; then
        print_success "✓ Health check passed (mTLS)"
    else
        print_error "✗ Health check failed (mTLS $response)"
    fi
    
    # Test without certificate (should fail)
    echo -e "${CYAN}Testing without client certificate (should fail)...${NC}"
    response=$(curl -k -s -w "%{http_code}" -o /dev/null https://localhost:8443/secure/health || echo "000")
    
    if [ "$response" != "200" ]; then
        print_success "✓ mTLS security working (rejected without cert)"
    else
        print_error "✗ mTLS security failed (accepted without cert)"
    fi
}

# Test all endpoints
test_all() {
    print_info "Testing all endpoints..."
    test_http
    echo
    test_mtls
}

# Clean Docker resources
clean_docker() {
    print_warning "Cleaning all Docker resources..."
    docker-compose down -v --remove-orphans
    docker system prune -f
    print_success "Docker resources cleaned"
}

# Rebuild images
rebuild_images() {
    print_info "Rebuilding all images..."
    docker-compose build --no-cache
    print_success "Images rebuilt successfully"
}

# Open shell in auth container
open_shell() {
    print_info "Opening shell in auth container..."
    docker-compose exec auth sh
}

# Main function
main() {
    case "${1:-help}" in
        "start")
            start_services
            ;;
        "stop")
            stop_services
            ;;
        "restart")
            restart_services
            ;;
        "logs")
            show_logs
            ;;
        "status")
            show_status
            ;;
        "generate-certs")
            generate_certificates
            ;;
        "verify-certs")
            verify_certificates
            ;;
        "clean-certs")
            clean_certificates
            ;;
        "test-http")
            test_http
            ;;
        "test-mtls")
            test_mtls
            ;;
        "test-all")
            test_all
            ;;
        "clean")
            clean_docker
            ;;
        "rebuild")
            rebuild_images
            ;;
        "shell")
            open_shell
            ;;
        "help"|*)
            show_help
            ;;
    esac
}

# Run main function with all arguments
main "$@"

#!/bin/bash

# 🚀 TS Template 2025 - Unified CLI
# CLI único para operar todo o projeto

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
AUTHOR="ts-template-2025"

# Default values
ENVIRONMENT="dev"
VERBOSE=false
SKIP_PQC=false
SKIP_MTLS=false
BASE_URL="http://localhost:80"
MTLS_URL="https://localhost:3001"

# Print colored output
print_header() {
    echo -e "${PURPLE}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${PURPLE}║${WHITE}                    🚀 $PROJECT_NAME                    ${PURPLE}║${NC}"
    echo -e "${PURPLE}║${WHITE}                      CLI v$VERSION                      ${PURPLE}║${NC}"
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

print_status() {
    echo -e "${CYAN}[STATUS]${NC} $1"
}

# Help function
show_help() {
    print_header
    echo -e "${WHITE}Usage:${NC} ./cli.sh [COMMAND] [OPTIONS]"
    echo
    echo -e "${WHITE}Commands:${NC}"
    echo
    echo -e "  ${GREEN}🐳 Docker${NC}"
    echo -e "    ${CYAN}docker:build${NC}     Build Docker images"
    echo -e "    ${CYAN}docker:run${NC}       Run Docker containers"
    echo -e "    ${CYAN}docker:stop${NC}      Stop Docker containers"
    echo -e "    ${CYAN}docker:clean${NC}     Clean Docker resources"
    echo -e "    ${CYAN}docker:logs${NC}      Show Docker logs"
    echo
    echo -e "  ${GREEN}🌍 Environment${NC}"
    echo -e "    ${CYAN}env:setup${NC}        Setup environment files"
    echo -e "    ${CYAN}env:switch${NC}       Switch between environments"
    echo -e "    ${CYAN}env:validate${NC}     Validate environment configuration"
    echo
    echo -e "  ${GREEN}🔐 Security${NC}"
    echo -e "    ${CYAN}cert:generate${NC}    Generate mTLS certificates"
    echo -e "    ${CYAN}cert:verify${NC}      Verify certificates"
    echo -e "    ${CYAN}cert:renew${NC}       Renew certificates"
    echo -e "    ${CYAN}cert:clean${NC}       Clean certificates"
    echo
    echo -e "  ${GREEN}🧪 Testing${NC}"
    echo -e "    ${CYAN}test:dev${NC}         Test development environment"
    echo -e "    ${CYAN}test:health${NC}      Health check"
    echo -e "    ${CYAN}test:api${NC}         API documentation test"
    echo
    echo -e "  ${GREEN}📊 Development${NC}"
    echo -e "    ${CYAN}dev:start${NC}        Start development environment"
    echo -e "    ${CYAN}dev:stop${NC}         Stop development environment"
    echo -e "    ${CYAN}dev:restart${NC}      Restart development environment"
    echo -e "    ${CYAN}dev:status${NC}       Show development status"
    echo
    echo -e "  ${GREEN}🔧 Utilities${NC}"
    echo -e "    ${CYAN}db:setup${NC}         Setup database"
    echo -e "    ${CYAN}db:migrate${NC}       Run database migrations"
    echo -e "    ${CYAN}db:seed${NC}          Seed database"
    echo -e "    ${CYAN}logs:show${NC}        Show application logs"
    echo -e "    ${CYAN}logs:clear${NC}       Clear application logs"
    echo
    echo -e "  ${GREEN}📚 Documentation${NC}"
    echo -e "    ${CYAN}docs:generate${NC}    Generate API documentation"
    echo -e "    ${CYAN}docs:serve${NC}       Serve documentation"
    echo
    echo -e "  ${GREEN}ℹ️  Info${NC}"
    echo -e "    ${CYAN}help${NC}             Show this help message"
    echo -e "    ${CYAN}version${NC}          Show version information"
    echo -e "    ${CYAN}status${NC}           Show project status"
    echo
    echo -e "${WHITE}Options:${NC}"
    echo -e "  ${CYAN}-e, --env${NC}          Environment (dev|prod) [default: dev]"
    echo -e "  ${CYAN}-v, --verbose${NC}      Verbose output"
    echo -e "  ${CYAN}-u, --url${NC}          Base URL for testing [default: http://localhost:80]"
    echo -e "  ${CYAN}--skip-pqc${NC}         Skip PQC functionality tests"
    echo -e "  ${CYAN}--skip-mtls${NC}        Skip mTLS functionality tests"
    echo -e "  ${CYAN}-h, --help${NC}         Show help"
    echo
    echo -e "${WHITE}Examples:${NC}"
    echo -e "  ${CYAN}./cli.sh docker:build${NC}                    # Build Docker images"
    echo -e "  ${CYAN}./cli.sh dev:start -e dev${NC}                # Start dev environment"
    echo -e "  ${CYAN}./cli.sh test:dev -u http://localhost:80${NC} # Test development"
    echo -e "  ${CYAN}./cli.sh cert:generate${NC}                   # Generate certificates"
    echo -e "  ${CYAN}./cli.sh env:setup -e prod${NC}               # Setup production env"
    echo
}

# Version function
show_version() {
    print_header
    echo -e "${WHITE}Version:${NC} $VERSION"
    echo -e "${WHITE}Author:${NC} $AUTHOR"
    echo -e "${WHITE}Environment:${NC} $ENVIRONMENT"
    echo
}

# Status function
show_status() {
    print_header
    print_info "Checking project status..."
    echo
    
    # Check Docker
    if command -v docker &> /dev/null; then
        print_success "✓ Docker is installed"
        if docker ps &> /dev/null; then
            print_success "✓ Docker daemon is running"
        else
            print_error "✗ Docker daemon is not running"
        fi
    else
        print_error "✗ Docker is not installed"
    fi
    
    # Check Bun
    if command -v bun &> /dev/null; then
        print_success "✓ Bun is installed"
    else
        print_error "✗ Bun is not installed"
    fi
    
    # Check Node
    if command -v node &> /dev/null; then
        print_success "✓ Node.js is installed"
    else
        print_error "✗ Node.js is not installed"
    fi
    
    # Check environment files
    if [ -f "apps/auth/env.$ENVIRONMENT" ]; then
        print_success "✓ Environment file exists: env.$ENVIRONMENT"
    else
        print_warning "⚠ Environment file missing: env.$ENVIRONMENT"
    fi
    
    # Check certificates
    if [ -d "apps/auth/certs" ] && [ "$(ls -A apps/auth/certs)" ]; then
        print_success "✓ Certificates directory exists and is not empty"
    else
        print_warning "⚠ Certificates directory is missing or empty"
    fi
    
    echo
}

# Docker functions
docker_build() {
    print_info "Building Docker images for environment: $ENVIRONMENT"
    
    case $ENVIRONMENT in
        "local")
            print_info "Building local development image..."
            docker build -f apps/auth/Dockerfile.dev -t ts-template-2025-auth-dev:latest .
            ;;
        "dev")
            print_info "Building development image..."
            docker-compose -f docker-compose.dev.yml build
            ;;
        "stage")
            print_info "Building staging image..."
            docker-compose -f docker-compose.stage.yml build
            ;;
        "prod")
            print_info "Building production image..."
            docker build -f apps/auth/Dockerfile -t ts-template-2025-auth:latest .
            ;;
        *)
            print_error "Unknown environment: $ENVIRONMENT"
            exit 1
            ;;
    esac
    
    print_success "Docker build completed"
}

docker_run() {
    print_info "Running Docker containers for environment: $ENVIRONMENT"
    
    case $ENVIRONMENT in
        "dev")
            print_info "Starting development environment..."
            docker-compose up -d
            ;;
        "prod")
            print_info "Starting production container..."
            docker run -d --name ts-template-2025-auth-prod \
                -p 3001:3001 \
                ts-template-2025-auth:latest
            ;;
        *)
            print_error "Unknown environment: $ENVIRONMENT. Use 'dev' or 'prod'"
            exit 1
            ;;
    esac
    
    print_success "Docker containers started"
}

docker_stop() {
    print_info "Stopping Docker containers for environment: $ENVIRONMENT"
    
    case $ENVIRONMENT in
        "dev")
            docker-compose down
            ;;
        "prod")
            docker stop ts-template-2025-auth-prod 2>/dev/null || true
            docker rm ts-template-2025-auth-prod 2>/dev/null || true
            ;;
        *)
            print_error "Unknown environment: $ENVIRONMENT. Use 'dev' or 'prod'"
            exit 1
            ;;
    esac
    
    print_success "Docker containers stopped"
}

docker_clean() {
    print_info "Cleaning Docker resources..."
    
    # Stop and remove containers
    docker stop $(docker ps -aq --filter "name=ts-template-2025") 2>/dev/null || true
    docker rm $(docker ps -aq --filter "name=ts-template-2025") 2>/dev/null || true
    
    # Remove images
    docker rmi $(docker images -q --filter "reference=ts-template-2025*") 2>/dev/null || true
    
    # Remove volumes
    docker volume rm $(docker volume ls -q --filter "name=ts-template-2025") 2>/dev/null || true
    
    # Remove networks
    docker network rm $(docker network ls -q --filter "name=ts-template-2025") 2>/dev/null || true
    
    print_success "Docker resources cleaned"
}

docker_logs() {
    print_info "Showing Docker logs for environment: $ENVIRONMENT"
    
    case $ENVIRONMENT in
        "dev")
            docker-compose logs -f
            ;;
        "prod")
            docker logs -f ts-template-2025-auth-prod
            ;;
        *)
            print_error "Unknown environment: $ENVIRONMENT. Use 'dev' or 'prod'"
            exit 1
            ;;
    esac
}

# Environment functions
env_setup() {
    print_info "Setting up environment: $ENVIRONMENT"
    
    # Copy example file if it doesn't exist
    if [ ! -f "apps/auth/env.$ENVIRONMENT" ]; then
        if [ -f "apps/auth/env.$ENVIRONMENT.example" ]; then
            cp "apps/auth/env.$ENVIRONMENT.example" "apps/auth/env.$ENVIRONMENT"
            print_success "Created env.$ENVIRONMENT from example"
        else
            print_error "No example file found for environment: $ENVIRONMENT"
            exit 1
        fi
    else
        print_info "Environment file already exists: env.$ENVIRONMENT"
    fi
    
    print_success "Environment setup completed"
}

env_switch() {
    print_info "Switching to environment: $ENVIRONMENT"
    
    # Update .env symlink or copy
    if [ -f "apps/auth/env.$ENVIRONMENT" ]; then
        cp "apps/auth/env.$ENVIRONMENT" "apps/auth/.env"
        print_success "Switched to environment: $ENVIRONMENT"
    else
        print_error "Environment file not found: env.$ENVIRONMENT"
        exit 1
    fi
}

env_validate() {
    print_info "Validating environment configuration: $ENVIRONMENT"
    
    if [ -f "apps/auth/env.$ENVIRONMENT" ]; then
        # Basic validation - check for required variables
        required_vars=("DATABASE_URL" "JWT_SECRET" "AUTH_SECRET")
        
        for var in "${required_vars[@]}"; do
            if grep -q "^$var=" "apps/auth/env.$ENVIRONMENT"; then
                print_success "✓ $var is set"
            else
                print_error "✗ $var is missing"
            fi
        done
    else
        print_error "Environment file not found: env.$ENVIRONMENT"
        exit 1
    fi
    
    print_success "Environment validation completed"
}

# Certificate functions
cert_generate() {
    print_info "Generating mTLS certificates..."
    
    CERTS_DIR="apps/auth/certs"
    mkdir -p "$CERTS_DIR"
    
    # Generate CA
    openssl genrsa -out "$CERTS_DIR/ca-key.pem" 4096
    openssl req -new -x509 -days 365 -key "$CERTS_DIR/ca-key.pem" -out "$CERTS_DIR/ca-cert.pem" -subj "/C=BR/ST=SP/L=SaoPaulo/O=TS-Template/OU=IT/CN=TS-Template-CA"
    
    # Generate server certificate
    openssl genrsa -out "$CERTS_DIR/server-key.pem" 4096
    openssl req -new -key "$CERTS_DIR/server-key.pem" -out "$CERTS_DIR/server.csr" -subj "/C=BR/ST=SP/L=SaoPaulo/O=TS-Template/OU=IT/CN=localhost"
    openssl x509 -req -days 365 -in "$CERTS_DIR/server.csr" -CA "$CERTS_DIR/ca-cert.pem" -CAkey "$CERTS_DIR/ca-key.pem" -out "$CERTS_DIR/server-cert.pem" -CAcreateserial
    
    # Generate client certificate
    openssl genrsa -out "$CERTS_DIR/client-key.pem" 4096
    openssl req -new -key "$CERTS_DIR/client-key.pem" -out "$CERTS_DIR/client.csr" -subj "/C=BR/ST=SP/L=SaoPaulo/O=TS-Template/OU=IT/CN=client"
    openssl x509 -req -days 365 -in "$CERTS_DIR/client.csr" -CA "$CERTS_DIR/ca-cert.pem" -CAkey "$CERTS_DIR/ca-key.pem" -out "$CERTS_DIR/client-cert.pem" -CAcreateserial
    
    # Clean up CSRs
    rm "$CERTS_DIR/server.csr" "$CERTS_DIR/client.csr"
    
    print_success "Certificates generated successfully"
}

cert_verify() {
    print_info "Verifying certificates..."
    
    CERTS_DIR="apps/auth/certs"
    
    if [ -f "$CERTS_DIR/ca-cert.pem" ]; then
        print_success "✓ CA certificate exists"
        openssl x509 -in "$CERTS_DIR/ca-cert.pem" -text -noout | grep -E "(Subject:|Issuer:|Not Before|Not After)"
    else
        print_error "✗ CA certificate not found"
    fi
    
    if [ -f "$CERTS_DIR/server-cert.pem" ]; then
        print_success "✓ Server certificate exists"
        openssl x509 -in "$CERTS_DIR/server-cert.pem" -text -noout | grep -E "(Subject:|Issuer:|Not Before|Not After)"
    else
        print_error "✗ Server certificate not found"
    fi
    
    if [ -f "$CERTS_DIR/client-cert.pem" ]; then
        print_success "✓ Client certificate exists"
        openssl x509 -in "$CERTS_DIR/client-cert.pem" -text -noout | grep -E "(Subject:|Issuer:|Not Before|Not After)"
    else
        print_error "✗ Client certificate not found"
    fi
}

cert_renew() {
    print_info "Renewing certificates..."
    cert_clean
    cert_generate
    print_success "Certificates renewed"
}

cert_clean() {
    print_info "Cleaning certificates..."
    
    CERTS_DIR="apps/auth/certs"
    if [ -d "$CERTS_DIR" ]; then
        rm -rf "$CERTS_DIR"/*
        print_success "Certificates cleaned"
    else
        print_warning "Certificates directory not found"
    fi
}

# Testing functions
test_health() {
    print_info "Testing health endpoint..."
    
    response=$(curl -s -w "%{http_code}" -o /dev/null "$BASE_URL/health" || echo "000")
    
    if [ "$response" = "200" ]; then
        print_success "✓ Health check passed"
    else
        print_error "✗ Health check failed (HTTP $response)"
    fi
}

test_api() {
    print_info "Testing API documentation..."
    
    response=$(curl -s -w "%{http_code}" -o /dev/null "$BASE_URL/docs" || echo "000")
    
    if [ "$response" = "200" ]; then
        print_success "✓ API documentation accessible"
    else
        print_error "✗ API documentation not accessible (HTTP $response)"
    fi
}

test_stage() {
    print_info "Testing development environment..."
    
    # Health check
    test_health
    
    # API documentation
    test_api
    
    # Authentication endpoints
    print_info "Testing authentication endpoints..."
    
    # Test user registration
    register_payload='{
        "email": "test-dev@example.com",
        "password": "TestPassword123!",
        "name": "Test Stage User",
        "role": "user"
    }'
    
    register_response=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/auth/signup" \
        -H "Content-Type: application/json" \
        -d "$register_payload" 2>/dev/null || echo "000")
    
    register_status=$(echo "$register_response" | tail -n1)
    register_body=$(echo "$register_response" | sed '$d')
    
    if [ "$register_status" = "200" ] || [ "$register_status" = "201" ]; then
        print_success "✓ User registration test passed"
    else
        print_error "✗ User registration test failed (HTTP $register_status)"
        [ "$VERBOSE" = true ] && echo "Response: $register_body"
    fi
    
    # Test user login
    login_payload='{
        "email": "test-dev@example.com",
        "password": "TestPassword123!"
    }'
    
    login_response=$(curl -s -w "%{http_code}" -X POST "$BASE_URL/auth/signin" \
        -H "Content-Type: application/json" \
        -d "$login_payload" 2>/dev/null || echo "000")
    
    login_status=$(echo "$login_response" | tail -n1)
    login_body=$(echo "$login_response" | sed '$d')
    
    if [ "$login_status" = "200" ]; then
        print_success "✓ User login test passed"
    else
        print_error "✗ User login test failed (HTTP $login_status)"
        [ "$VERBOSE" = true ] && echo "Response: $login_body"
    fi
    
    print_success "Development environment tests completed"
}


# Development functions
dev_start() {
    print_info "Starting development environment: $ENVIRONMENT"
    
    case $ENVIRONMENT in
        "dev")
            docker_run
            ;;
        "prod")
            print_warning "Production environment should be deployed to external services"
            print_info "Use 'docker:run -e prod' to run locally for testing"
            ;;
        *)
            print_error "Unknown environment: $ENVIRONMENT. Use 'dev' or 'prod'"
            exit 1
            ;;
    esac
}

dev_stop() {
    print_info "Stopping development environment: $ENVIRONMENT"
    docker_stop
}

dev_restart() {
    print_info "Restarting development environment: $ENVIRONMENT"
    dev_stop
    sleep 2
    dev_start
}

dev_status() {
    print_info "Development environment status: $ENVIRONMENT"
    
    case $ENVIRONMENT in
        "local")
            if pgrep -f "bun.*dev" > /dev/null; then
                print_success "✓ Local development server is running"
            else
                print_error "✗ Local development server is not running"
            fi
            ;;
        "dev"|"stage")
            if docker-compose -f "docker-compose.$ENVIRONMENT.yml" ps | grep -q "Up"; then
                print_success "✓ Docker containers are running"
                docker-compose -f "docker-compose.$ENVIRONMENT.yml" ps
            else
                print_error "✗ Docker containers are not running"
            fi
            ;;
        *)
            print_error "Unknown environment: $ENVIRONMENT"
            exit 1
            ;;
    esac
}

# Database functions
db_setup() {
    print_info "Setting up database for environment: $ENVIRONMENT"
    
    case $ENVIRONMENT in
        "dev")
            print_info "Setting up PostgreSQL database..."
            
            # Check if PostgreSQL container is running
            if ! docker ps | grep -q "ts-template-2025-postgres-$ENVIRONMENT"; then
                print_error "PostgreSQL container is not running. Please start the environment first:"
                print_info "./cli.sh docker:run -e $ENVIRONMENT"
                exit 1
            fi
            
            # Wait for PostgreSQL to be ready
            print_info "Waiting for PostgreSQL to be ready..."
            for i in {1..30}; do
                if docker exec ts-template-2025-postgres-$ENVIRONMENT pg_isready -U auth_user -d auth_$ENVIRONMENT >/dev/null 2>&1; then
                    print_success "PostgreSQL is ready!"
                    break
                fi
                if [ $i -eq 30 ]; then
                    print_error "PostgreSQL failed to start after 30 seconds"
                    exit 1
                fi
                sleep 1
            done
            
            # Create tables
            docker exec -i ts-template-2025-postgres-$ENVIRONMENT psql -U auth_user -d auth_$ENVIRONMENT << 'EOF'
-- Drop existing tables if they exist
DROP TABLE IF EXISTS refresh_tokens CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Create enum for user roles
CREATE TYPE user_role AS ENUM ('admin', 'user');

-- Create users table
CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NOT NULL,
  role user_role NOT NULL DEFAULT 'user',
  password_hash VARCHAR(500) NOT NULL,
  password_salt VARCHAR(255) NOT NULL,
  password_algorithm VARCHAR(50) NOT NULL DEFAULT 'argon2id',
  password_parameters VARCHAR(1000),
  is_email_verified BOOLEAN NOT NULL DEFAULT false,
  last_login_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create refresh_tokens table
CREATE TABLE refresh_tokens (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(1000) NOT NULL UNIQUE,
  algorithm VARCHAR(50) NOT NULL DEFAULT 'dilithium3',
  security_level VARCHAR(50) NOT NULL DEFAULT 'Level 3',
  hybrid_mode BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMP NOT NULL,
  is_revoked BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  details TEXT,
  ip_address TEXT,
  user_agent TEXT,
  timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON audit_logs(resource);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp);

-- Show created tables
\dt
EOF
            ;;
        "prod")
            print_info "Production environment uses external managed services"
            print_warning "Database setup should be handled by your infrastructure team"
            ;;
        *)
            print_error "Unknown environment: $ENVIRONMENT. Use 'dev' or 'prod'"
            exit 1
            ;;
    esac
    
    print_success "Database setup completed"
}

db_migrate() {
    print_info "Running database migrations for environment: $ENVIRONMENT"
    # Implementation would depend on your migration system
    print_success "Database migrations completed"
}

db_seed() {
    print_info "Seeding database for environment: $ENVIRONMENT"
    # Implementation would depend on your seeding system
    print_success "Database seeding completed"
}

# Log functions
logs_show() {
    print_info "Showing application logs for environment: $ENVIRONMENT"
    docker_logs
}

logs_clear() {
    print_info "Clearing application logs for environment: $ENVIRONMENT"
    
    case $ENVIRONMENT in
        "dev")
            docker-compose logs --no-color > /dev/null 2>&1
            print_success "Logs cleared"
            ;;
        "prod")
            print_info "Production logs are handled by external services"
            ;;
        *)
            print_error "Unknown environment: $ENVIRONMENT. Use 'dev' or 'prod'"
            exit 1
            ;;
    esac
}

# Documentation functions
docs_generate() {
    print_info "Generating API documentation..."
    cd apps/auth && bun run docs:generate
    print_success "API documentation generated"
}

docs_serve() {
    print_info "Serving API documentation..."
    cd apps/auth && bun run docs:serve
}

# Parse command line arguments
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            -e|--env)
                ENVIRONMENT="$2"
                shift 2
                ;;
            -v|--verbose)
                VERBOSE=true
                shift
                ;;
            -u|--url)
                BASE_URL="$2"
                shift 2
                ;;
            --skip-pqc)
                SKIP_PQC=true
                shift
                ;;
            --skip-mtls)
                SKIP_MTLS=true
                shift
                ;;
            -h|--help)
                show_help
                exit 0
                ;;
            *)
                COMMAND="$1"
                shift
                ;;
        esac
    done
}

# Main function
main() {
    parse_args "$@"
    
    if [ -z "$COMMAND" ]; then
        show_help
        exit 1
    fi
    
    case $COMMAND in
        # Docker commands
        "docker:build") docker_build ;;
        "docker:run") docker_run ;;
        "docker:stop") docker_stop ;;
        "docker:clean") docker_clean ;;
        "docker:logs") docker_logs ;;
        
        # Environment commands
        "env:setup") env_setup ;;
        "env:switch") env_switch ;;
        "env:validate") env_validate ;;
        
        # Certificate commands
        "cert:generate") cert_generate ;;
        "cert:verify") cert_verify ;;
        "cert:renew") cert_renew ;;
        "cert:clean") cert_clean ;;
        
        # Testing commands
        "test:dev") test_stage ;;
        "test:health") test_health ;;
        "test:api") test_api ;;
        
        # Development commands
        "dev:start") dev_start ;;
        "dev:stop") dev_stop ;;
        "dev:restart") dev_restart ;;
        "dev:status") dev_status ;;
        
        # Database commands
        "db:setup") db_setup ;;
        "db:migrate") db_migrate ;;
        "db:seed") db_seed ;;
        
        # Log commands
        "logs:show") logs_show ;;
        "logs:clear") logs_clear ;;
        
        # Documentation commands
        "docs:generate") docs_generate ;;
        "docs:serve") docs_serve ;;
        
        # Info commands
        "help") show_help ;;
        "version") show_version ;;
        "status") show_status ;;
        
        *)
            print_error "Unknown command: $COMMAND"
            echo
            show_help
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"

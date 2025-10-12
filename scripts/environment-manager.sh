#!/bin/bash

# Environment Manager Script for TS Template 2025
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
ENVIRONMENT=""
ACTION=""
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
    echo "  -e, --env ENV        Environment (local, dev, stage, prod)"
    echo "  -a, --action ACTION  Action (start, stop, restart, status, logs)"
    echo "  -f, --force          Force action without confirmation"
    echo "  -h, --help           Show this help message"
    echo ""
    echo "Environments:"
    echo "  local                SQLite database, console email"
    echo "  dev                  PostgreSQL database, SMTP email (MailHog)"
    echo "  stage                PostgreSQL database, SMTP email"
    echo "  prod                 PostgreSQL database, SMTP email, SSL"
    echo ""
    echo "Actions:"
    echo "  start                Start the environment"
    echo "  stop                 Stop the environment"
    echo "  restart              Restart the environment"
    echo "  status               Show environment status"
    echo "  logs                 Show environment logs"
    echo ""
    echo "Examples:"
    echo "  $0 -e local -a start        # Start local environment"
    echo "  $0 -e dev -a restart        # Restart dev environment"
    echo "  $0 -e prod -a status        # Show prod environment status"
    echo "  $0 -e stage -a logs         # Show stage environment logs"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -e|--env)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -a|--action)
            ACTION="$2"
            shift 2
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

# Validate environment
if [ -z "$ENVIRONMENT" ]; then
    print_error "Environment is required"
    show_usage
    exit 1
fi

if [[ ! "$ENVIRONMENT" =~ ^(local|dev|stage|prod)$ ]]; then
    print_error "Invalid environment: $ENVIRONMENT"
    print_error "Valid environments: local, dev, stage, prod"
    exit 1
fi

# Validate action
if [ -z "$ACTION" ]; then
    print_error "Action is required"
    show_usage
    exit 1
fi

if [[ ! "$ACTION" =~ ^(start|stop|restart|status|logs)$ ]]; then
    print_error "Invalid action: $ACTION"
    print_error "Valid actions: start, stop, restart, status, logs"
    exit 1
fi

# Set compose file
COMPOSE_FILE="docker-compose.${ENVIRONMENT}.yml"

# Check if compose file exists
if [ ! -f "$COMPOSE_FILE" ]; then
    print_error "Compose file not found: $COMPOSE_FILE"
    exit 1
fi

print_status "Managing environment: $ENVIRONMENT"
print_status "Action: $ACTION"
print_status "Compose file: $COMPOSE_FILE"

# Execute action
case $ACTION in
    start)
        print_status "Starting $ENVIRONMENT environment..."
        docker-compose -f "$COMPOSE_FILE" up -d
        print_success "$ENVIRONMENT environment started successfully!"
        print_status "Services:"
        docker-compose -f "$COMPOSE_FILE" ps
        ;;
    stop)
        print_status "Stopping $ENVIRONMENT environment..."
        docker-compose -f "$COMPOSE_FILE" down
        print_success "$ENVIRONMENT environment stopped successfully!"
        ;;
    restart)
        print_status "Restarting $ENVIRONMENT environment..."
        docker-compose -f "$COMPOSE_FILE" restart
        print_success "$ENVIRONMENT environment restarted successfully!"
        print_status "Services:"
        docker-compose -f "$COMPOSE_FILE" ps
        ;;
    status)
        print_status "Status of $ENVIRONMENT environment:"
        docker-compose -f "$COMPOSE_FILE" ps
        ;;
    logs)
        print_status "Logs of $ENVIRONMENT environment:"
        docker-compose -f "$COMPOSE_FILE" logs -f
        ;;
esac

# Show environment info
case $ENVIRONMENT in
    local)
        print_status "Local environment info:"
        print_status "  - Database: SQLite (file: ./data/auth-local.db)"
        print_status "  - Email: Console output"
        print_status "  - Access: http://localhost:80/docs"
        ;;
    dev)
        print_status "Development environment info:"
        print_status "  - Database: PostgreSQL (auth_dev)"
        print_status "  - Email: MailHog (http://localhost:8025)"
        print_status "  - Access: http://localhost:80/docs"
        ;;
    stage)
        print_status "Staging environment info:"
        print_status "  - Database: PostgreSQL (auth_stage)"
        print_status "  - Email: SMTP"
        print_status "  - Access: http://auth-stage.example.com/docs"
        ;;
    prod)
        print_status "Production environment info:"
        print_status "  - Database: External PostgreSQL (AWS RDS, Google Cloud SQL, etc.)"
        print_status "  - Email: External SMTP (SendGrid, AWS SES, etc.)"
        print_status "  - Redis: External (AWS ElastiCache, Redis Cloud, etc.)"
        print_status "  - Observability: External (DataDog, New Relic, Sentry, etc.)"
        print_status "  - Access: https://auth.example.com/docs"
        print_warning "  - Requires external services configuration!"
        ;;
esac

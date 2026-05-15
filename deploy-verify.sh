#!/bin/bash
# Deployment verification script for Student Management System

set -e

echo "========================================="
echo "Student Management System - Deployment Check"
echo "========================================="
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

check_file() {
  if [ -f "$1" ]; then
    echo -e "${GREEN}✓${NC} Found: $1"
    return 0
  else
    echo -e "${RED}✗${NC} Missing: $1"
    return 1
  fi
}

check_directory() {
  if [ -d "$1" ]; then
    echo -e "${GREEN}✓${NC} Found: $1"
    return 0
  else
    echo -e "${RED}✗${NC} Missing: $1"
    return 1
  fi
}

echo "Checking directory structure..."
check_directory "backend" || exit 1
check_directory "frontend" || exit 1
check_directory "go-service" || exit 1
check_directory "blockchain" || exit 1
check_directory "seed_db" || exit 1
echo ""

echo "Checking backend files..."
check_file "backend/Dockerfile" || exit 1
check_file "backend/package.json" || exit 1
check_file "backend/src/index.ts" || exit 1
echo ""

echo "Checking frontend files..."
check_file "frontend/Dockerfile" || exit 1
check_file "frontend/package.json" || exit 1
check_file "frontend/src/main.tsx" || exit 1
echo ""

echo "Checking blockchain files..."
check_file "blockchain/package.json" || exit 1
check_file "blockchain/contracts/CertificateRegistry.sol" || exit 1
echo ""

echo "Checking Go service files..."
check_file "go-service/Dockerfile" || exit 1
check_file "go-service/go.mod" || exit 1
check_file "go-service/src/main.go" || exit 1
echo ""

echo "Checking Docker setup..."
check_file "docker-compose.yml" || exit 1
check_file ".dockerignore" || exit 1
echo ""

echo "Checking database setup..."
check_file "seed_db/init.sql" || exit 1
echo ""

echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}All critical files found!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo "Next steps:"
echo "1. Install dependencies: npm install in backend, frontend, and blockchain"
echo "2. Build Docker images: docker-compose build"
echo "3. Start services: docker-compose up"
echo ""

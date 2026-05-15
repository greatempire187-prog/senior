# Student Management System — Developer Skill Test

A production-grade full-stack school management platform demonstrating modern development practices across frontend, backend, microservices, DevOps, and blockchain technologies.

## Overview

This project implements a comprehensive student management platform with:

- **Frontend**: React 18 + TypeScript + Material-UI + Redux Toolkit
- **Backend**: Node.js + Express + PostgreSQL + JWT + Zod validation
- **Microservice**: Go + PDF generation
- **Blockchain**: Solidity smart contracts + Hardhat + Ethers.js
- **Infrastructure**: Docker Compose for complete stack orchestration

## Architecture

```
skill-test/
├── backend/          # Node.js/Express API
├── frontend/         # React/Vite SPA
├── go-service/       # PDF report microservice
├── blockchain/       # Solidity contracts + Hardhat
├── seed_db/          # PostgreSQL initialization
└── docker-compose.yml
```

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+ (for local development)
- Go 1.22+ (for Go service development)
- Git

### Option 1: Full Stack with Docker (Recommended)

```bash
# Clone and enter project
cd skill-test

# Build and run all services
docker-compose up --build

# Services available at:
# Frontend:  http://localhost:4173
# Backend:   http://localhost:3001
# Go Service: http://localhost:4001
```

### Option 2: Local Development

#### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
# Runs on http://localhost:3001
```

#### Frontend Setup

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

#### Go Service Setup

```bash
cd go-service
go mod download
BACKEND_URL=http://localhost:3001 PORT=4001 go run src/main.go
# Runs on http://localhost:4001
```

## Environment Variables

### Backend (.env)

```env
PORT=3001
DB_HOST=db
DB_PORT=5432
DB_NAME=student_management
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
CSRF_SECRET=csrf-secret-change-in-production
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:3001/api
```

### Go Service

```env
BACKEND_URL=http://localhost:3001
PORT=4001
```

### Blockchain

```env
POLYGON_RPC_URL=https://polygon-rpc.com
PRIVATE_KEY=your-private-key
```

## API Documentation

### Authentication

All endpoints (except auth) require an `Authorization: Bearer <token>` header.

#### Register

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123",
  "role": "student"
}

Response:
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "student"
  }
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword123"
}

Response:
{
  "data": {
    "accessToken": "jwt-token",
    "refreshToken": "refresh-token",
    "userId": "uuid",
    "role": "student"
  }
}
```

### Students

#### List All Students

```http
GET /api/students?limit=10&offset=0
Authorization: Bearer <token>

Response:
{
  "data": [
    {
      "id": "uuid",
      "name": "John Doe",
      "email": "john@example.com",
      "classId": "uuid",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### Get Single Student

```http
GET /api/students/:id
Authorization: Bearer <token>

Response:
{
  "data": { /* student object */ }
}
```

#### Create Student

```http
POST /api/students
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "classId": "uuid"
}

Response: 201 Created
{
  "data": { /* created student */ }
}
```

#### Update Student

```http
PUT /api/students/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Smith",
  "email": "jane.smith@example.com"
}

Response:
{
  "data": { /* updated student */ }
}
```

#### Delete Student

```http
DELETE /api/students/:id
Authorization: Bearer <token>

Response: 204 No Content
```

### Notices

#### Get All Notices

```http
GET /api/notices
Authorization: Bearer <token>

Response:
{
  "data": [
    {
      "id": "uuid",
      "title": "Campus Update",
      "description": "Academic calendar has been updated.",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### Create Notice

```http
POST /api/notices
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "New Event",
  "description": "Join us for the annual sports day..."
}

Response: 201 Created
{
  "data": { /* created notice */ }
}
```

### PDF Reports (Go Service)

#### Generate Student Report

```http
GET /api/v1/students/:id/report
Authorization: Bearer <token>

Response: 200 OK
Content-Type: application/pdf
[PDF binary data]
```

### Blockchain - Certificates

#### Issue Certificate

```solidity
function issueCertificate(address recipient, string calldata metadataUri) 
  returns (bytes32 certificateId)
```

#### Verify Certificate

```solidity
function verifyCertificate(bytes32 certificateId) 
  returns (bool valid, address issuer, address recipient, string memory metadataUri, uint256 issuedAt)
```

#### Revoke Certificate

```solidity
function revokeCertificate(bytes32 certificateId)
```

## Frontend Usage

### Pages

1. **Login** (`/auth/login`) - User authentication
2. **Register** (`/auth/register`) - New account creation
3. **Dashboard** (`/`) - Overview and quick actions
4. **Students** (`/app/students`) - Student list with CRUD
5. **Add Student** (`/app/students/add`) - Create new student
6. **Notices** (`/app/notices`) - Display announcements
7. **Add Notice** (`/app/notices/add`) - Create announcements
8. **Certificates** (`/app/certificates`) - Blockchain certificate management

### Features

- **Form Validation**: React Hook Form + Zod schema validation
- **State Management**: Redux Toolkit + RTK Query
- **Styling**: Material-UI v6 with responsive design
- **Authentication**: JWT token management with localStorage
- **API Integration**: Automatic Authorization header injection

## Backend Architecture

### Layered Structure

```
src/
├── config/          # Database & environment configuration
├── middlewares/     # Auth, CSRF, rate limiting, error handling
├── modules/         # Feature modules (students, notices, auth)
│  ├── auth/         # Authentication controller, service, repository
│  ├── students/     # Student management
│  └── notices/      # Notice management
├── routes/          # Express route definitions
├── shared/          # Common utilities and response helpers
└── index.ts         # Application entry point
```

### Database Schema

**Users Table**

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Students Table**

```sql
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  class_id UUID REFERENCES classes(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Notices Table**

```sql
CREATE TABLE notices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## Security Features

- **Authentication**: JWT with access/refresh token rotation
- **Password Hashing**: Argon2 secure hashing
- **CSRF Protection**: Token-based CSRF protection
- **Rate Limiting**: API endpoint rate limiting
- **CORS**: Configured CORS with credentials
- **Input Validation**: Zod schema validation on all endpoints
- **RBAC**: Role-based access control (admin, staff, teacher, student)

## Blockchain Integration

### Contract: CertificateRegistry.sol

Manages on-chain certificate issuance, verification, and revocation.

**Features:**
- Issue certificates with metadata URI
- Verify certificate authenticity
- Revoke invalid certificates
- Event emission for tracking
- Access control for issuers

**Deploy:**

```bash
cd blockchain
npx hardhat compile
npx hardhat run scripts/deploy.js --network localhost
```

**Test:**

```bash
npx hardhat test
```

## Go Microservice

Standalone service for PDF report generation.

### Endpoint

```
GET /api/v1/students/:id/report
```

### Flow

1. Receives student ID
2. Fetches student data from backend API
3. Generates PDF using gofpdf
4. Returns PDF as attachment

### Build & Run

```bash
cd go-service
go mod download
go build -o report ./src/main.go
./report
```

## Testing

### Backend Tests

```bash
cd backend
npm test
```

Includes:
- Unit tests for controllers
- Service layer tests
- Repository mock tests
- Validation tests
- Authorization tests

### Blockchain Tests

```bash
cd blockchain
npx hardhat test
```

Tests:
- Certificate issuance flow
- Verification logic
- Revocation mechanics
- Access control

## Troubleshooting

### Backend fails to connect to database

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:**
- Ensure PostgreSQL is running
- Check DB_HOST in .env (use `db` in Docker)
- Verify DB_PORT matches configuration

### Frontend API errors

```
Error: Failed to fetch
```

**Solutions:**
- Verify backend is running on correct port
- Check VITE_API_URL environment variable
- Ensure Authorization headers are being sent
- Review browser console for CORS issues

### Go service fails to generate PDF

```
Error: Unable to fetch student details
```

**Solutions:**
- Verify BACKEND_URL environment variable
- Ensure backend is accessible from Go service
- Check student ID exists
- Review go-service logs

### Blockchain deployment issues

**MetaMask connection fails:**
- Verify Hardhat local network is running
- Check contract address in frontend
- Ensure private key is set for transaction signing

## Docker Deployment

### Build Images

```bash
docker-compose build
```

### Run Services

```bash
docker-compose up
```

### View Logs

```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f report-service
```

### Stop Services

```bash
docker-compose down
```

### Clean Up

```bash
docker-compose down -v  # Remove volumes
docker system prune     # Remove unused images
```

## Performance Optimization

### Backend

- Connection pooling with pg
- Query pagination (limit/offset)
- Index on frequently queried columns
- Middleware caching for static assets

### Frontend

- Code splitting with React lazy loading
- Image optimization
- Minified production builds
- Redux caching of API responses

### Database

- UUID primary keys for distributed systems
- Indexed foreign keys
- TIMESTAMPTZ for timezone awareness
- Connection pooling

## Development Workflow

1. **Feature branch**: `git checkout -b feature/student-import`
2. **Make changes** across stack
3. **Test locally**: `npm test`, `npx hardhat test`
4. **Run full stack**: `docker-compose up --build`
5. **Commit & push**: `git push origin feature/student-import`
6. **Submit PR** with test coverage

## Production Deployment

### Pre-deployment Checklist

- [ ] Environment variables set (never in code)
- [ ] Database backups configured
- [ ] SSL/TLS certificates obtained
- [ ] Rate limiting thresholds tuned
- [ ] Logging aggregation configured
- [ ] Monitoring alerts set up
- [ ] Secrets rotated
- [ ] Tests passing

### Environment Setup

```bash
# Production .env
NODE_ENV=production
JWT_SECRET=<strong-random-secret>
CSRF_SECRET=<strong-random-secret>
DB_PASSWORD=<strong-database-password>
FRONTEND_URL=https://yourdomain.com
POLYGON_RPC_URL=<valid-rpc-endpoint>
```

### Deployment

```bash
# Build images
docker-compose -f docker-compose.yml build

# Deploy to production environment
docker stack deploy -c docker-compose.yml student-management
```

## Monitoring & Logging

Implement application monitoring:

- **Metrics**: CPU, memory, request latency
- **Logs**: Centralized logging (ELK, Datadog)
- **Alerts**: Performance degradation notifications
- **Tracing**: Distributed request tracing

## Contributing

1. Fork the repository
2. Create feature branch
3. Write tests for new functionality
4. Submit pull request
5. Code review and merge

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:

- GitHub Issues: Report bugs and feature requests
- Documentation: See inline code comments
- Community: Join discussions in GitHub Discussions

---

**Built with modern development practices and production-grade architecture.**
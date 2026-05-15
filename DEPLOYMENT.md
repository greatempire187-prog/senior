# Deployment Guide

Production deployment instructions for the Student Management System.

## Pre-Deployment Checklist

- [ ] All environment variables set securely
- [ ] Database backups configured
- [ ] SSL/TLS certificates obtained
- [ ] Domain DNS configured
- [ ] Rate limiting thresholds tuned
- [ ] Logging aggregation configured
- [ ] Monitoring and alerting set up
- [ ] Security audit completed
- [ ] All tests passing
- [ ] Database migrations verified

## Local Development

### Initial Setup

```bash
# Clone repository
git clone <repo-url>
cd skill-test

# Install dependencies
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
cd blockchain && npm install && cd ..
cd go-service && go mod download && cd ..

# Setup environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Initialize database
docker-compose up -d db
npm run migrate --prefix backend
```

### Running Services

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Go Service
cd go-service
go run src/main.go

# Terminal 4: Blockchain (for certificate testing)
cd blockchain
npx hardhat node
```

Access at:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001
- Go Service: http://localhost:4001
- Hardhat Node: http://localhost:8545

## Docker Deployment

### Build Images

```bash
# Build all services
docker-compose build

# Or build specific service
docker-compose build backend
```

### Run Stack

```bash
# Production deployment with specific compose file
docker-compose -f docker-compose.yml up -d

# View logs
docker-compose logs -f

# Check service health
docker-compose ps
```

### Environment Configuration

Create `.env` file in project root:

```env
# Database
DB_HOST=db
DB_PORT=5432
DB_NAME=student_management
DB_USER=postgres
DB_PASSWORD=secure_password_here

# Backend
PORT=3001
NODE_ENV=production
JWT_SECRET=generate_strong_secret_here
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
CSRF_SECRET=generate_strong_csrf_secret_here
FRONTEND_URL=https://yourdomain.com

# Frontend
VITE_API_URL=https://yourdomain.com/api

# Go Service
BACKEND_URL=http://backend:3001
GO_PORT=4001

# Blockchain
POLYGON_RPC_URL=https://polygon-rpc.com/
PRIVATE_KEY=your_private_key_here
```

## Kubernetes Deployment

### Create Namespace

```bash
kubectl create namespace student-management
```

### Create ConfigMaps and Secrets

```bash
# Create ConfigMap for configuration
kubectl create configmap app-config \
  --from-literal=NODE_ENV=production \
  --from-literal=JWT_EXPIRES_IN=15m \
  -n student-management

# Create Secrets for sensitive data
kubectl create secret generic app-secrets \
  --from-literal=JWT_SECRET=$(openssl rand -base64 32) \
  --from-literal=CSRF_SECRET=$(openssl rand -base64 32) \
  --from-literal=DB_PASSWORD=$(openssl rand -base64 32) \
  -n student-management
```

### Deploy Services

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: student-management
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: backend:latest
        ports:
        - containerPort: 3001
        env:
        - name: PORT
          value: "3001"
        - name: DB_HOST
          value: "postgres"
        - name: DB_PORT
          value: "5432"
        - name: JWT_SECRET
          valueFrom:
            secretKeyRef:
              name: app-secrets
              key: JWT_SECRET
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /api/students
            port: 3001
          initialDelaySeconds: 30
          periodSeconds: 10
```

### Apply Configuration

```bash
kubectl apply -f deployment.yaml -n student-management
```

## Cloud Deployment

### AWS (ECS/Fargate)

1. Build and push Docker images to ECR:

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Tag images
docker tag backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/backend:latest

# Push
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/backend:latest
```

2. Create ECS task definitions and services

3. Configure RDS for PostgreSQL

4. Set up ALB for routing

### Google Cloud Run

```bash
# Build and push to Google Container Registry
gcloud builds submit --tag gcr.io/project-id/backend

# Deploy service
gcloud run deploy backend \
  --image gcr.io/project-id/backend \
  --platform managed \
  --region us-central1 \
  --set-env-vars DB_HOST=cloud-sql-instance
```

### Heroku

```bash
# Create app
heroku create student-management

# Add PostgreSQL addon
heroku addons:create heroku-postgresql:standard-0

# Set environment variables
heroku config:set JWT_SECRET=<strong-secret>

# Deploy
git push heroku main
```

## Security Hardening

### SSL/TLS Configuration

```nginx
# nginx.conf
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location /api {
        proxy_pass http://backend:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Firewall Rules

```bash
# UFW on Ubuntu
ufw default deny incoming
ufw default allow outgoing
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 22/tcp
ufw enable
```

### Database Backups

```bash
# Create backup
docker exec -t db pg_dump -U postgres student_management > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore from backup
docker exec -i db psql -U postgres student_management < backup_file.sql
```

## Monitoring

### Health Checks

```bash
# Backend health
curl http://localhost:3001/api/students

# Go service health
curl http://localhost:4001/health

# Database connection
docker exec db pg_isready -U postgres
```

### Logging

Configure centralized logging:

```javascript
// backend/src/index.ts - Add logging middleware
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

app.use((req, res, next) => {
  logger.info({
    timestamp: new Date(),
    method: req.method,
    path: req.path,
    ip: req.ip
  });
  next();
});
```

### Performance Monitoring

```bash
# Monitor container resources
docker stats

# Monitor system resources
top
free -h
df -h
```

## Scaling

### Horizontal Scaling

Deploy multiple instances with load balancing:

```bash
# Docker Compose scale
docker-compose up -d --scale backend=3

# Kubernetes scale
kubectl scale deployment backend --replicas=3 -n student-management
```

### Vertical Scaling

Increase container/VM resources in cloud provider:

- CPU: Up to available limits
- Memory: Adjust based on heap usage
- Storage: Add volumes as needed

## Rollback Procedure

```bash
# Docker - rollback to previous image
docker-compose down
git revert <commit-hash>
docker-compose build
docker-compose up -d

# Kubernetes - rollback deployment
kubectl rollout history deployment/backend -n student-management
kubectl rollout undo deployment/backend -n student-management
```

## Performance Tuning

### Database

```sql
-- Create indexes
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_students_class_id ON students(class_id);
CREATE INDEX idx_notices_created_at ON notices(created_at DESC);

-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM students WHERE email = 'test@example.com';
```

### Application

```javascript
// Connection pooling
const pool = new Pool({
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Cache responses
app.use(cache('5 minutes'));
```

## Disaster Recovery

### Backup Strategy

```bash
# Daily automated backups
0 2 * * * /scripts/backup-db.sh

# Weekly full system backup
0 3 * * 0 /scripts/backup-all.sh

# Archive backups to S3
aws s3 sync /backups/ s3://bucket-name/backups/
```

### Recovery Plan

1. **Database Recovery**: Restore from latest backup
2. **Application Recovery**: Redeploy from git commit
3. **Data Verification**: Run integrity checks
4. **Smoke Tests**: Verify all critical paths

## Post-Deployment Verification

```bash
# Check all services are running
docker-compose ps

# Verify database connectivity
docker exec db psql -U postgres -d student_management -c "\dt"

# Test API endpoints
curl http://localhost:3001/api/students

# Monitor logs for errors
docker-compose logs --tail=100

# Run smoke tests
npm test --prefix backend
```

## Maintenance

### Regular Tasks

- [ ] Daily: Review logs and metrics
- [ ] Weekly: Backup database
- [ ] Monthly: Security patch updates
- [ ] Quarterly: Full system audit
- [ ] Annually: Disaster recovery test

### Update Process

```bash
# 1. Test updates in staging
docker-compose -f docker-compose.staging.yml build --no-cache

# 2. Tag release
git tag v1.0.1
git push origin v1.0.1

# 3. Deploy to production
docker-compose build
docker-compose up -d

# 4. Verify deployment
curl http://localhost:3001/api/students
```

## Support and Troubleshooting

For deployment issues, check:
- Docker logs: `docker-compose logs <service>`
- Application logs: `/var/log/app/`
- Database logs: `docker logs db`
- System resources: `docker stats`

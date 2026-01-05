# ORTHOS Deployment Guide

## Prerequisites

- Node.js 18+ or Python 3.9+
- 4GB RAM minimum, 8GB recommended
- Linux/macOS/Windows (Linux preferred for production)
- Git for version control

## Installation

### From Source

```bash
git clone https://github.com/your-org/orthos.git
cd orthos

# Install dependencies
npm install  # or pip install -r requirements.txt for Python

# Build the project
npm run build  # or make build for Python
```

### Docker Deployment

```bash
# Build container
docker build -t orthos .

# Run with default configuration
docker run -p 3000:3000 orthos
```

## Configuration

### Environment Variables

```bash
# Core settings
ORTHOS_DETERMINISM_REQUIRED=true
ORTHOS_MAX_TRACE_LENGTH=10000
ORTHOS_REORGANIZATION_ENABLED=true

# Storage
ORTHOS_TRACE_STORAGE_PATH=/data/traces
ORTHOS_GRAPH_STORAGE_PATH=/data/graphs

# Performance
ORTHOS_WORKER_THREADS=4
ORTHOS_MEMORY_LIMIT=2GB

# Security
ORTHOS_API_KEY=your-secure-api-key
ORTHOS_CORS_ORIGINS=https://yourdomain.com
```

### Configuration File

Create `config/orthos.json`:

```json
{
  "system": {
    "determinism_required": true,
    "max_trace_length": 10000,
    "reorganization_enabled": true
  },
  "storage": {
    "trace_path": "/data/traces",
    "graph_path": "/data/graphs"
  },
  "performance": {
    "worker_threads": 4,
    "memory_limit": "2GB"
  },
  "llm": {
    "providers": [
      {
        "name": "openai",
        "api_key": "${OPENAI_API_KEY}",
        "models": ["gpt-4", "gpt-3.5-turbo"]
      },
      {
        "name": "anthropic",
        "api_key": "${ANTHROPIC_API_KEY}",
        "models": ["claude-3-opus", "claude-3-sonnet"]
      }
    ]
  }
}
```

## Local Development

### Quick Start

```bash
# Start development server
npm run dev

# Run tests
npm test

# Run with sample graph
npm run example:basic
```

### Development Setup

1. Install dependencies
2. Copy `config/orthos.dev.json` to `config/orthos.json`
3. Set environment variables for LLM providers (optional)
4. Run `npm run dev`

## Production Deployment

### System Requirements

- **CPU**: 4+ cores recommended
- **RAM**: 8GB minimum, 16GB for high-throughput
- **Storage**: 100GB+ for trace storage
- **Network**: Stable internet for LLM providers

### Docker Compose (Recommended)

```yaml
# docker-compose.yml
version: '3.8'
services:
  orthos:
    image: orthos:latest
    ports:
      - "3000:3000"
    volumes:
      - ./config:/app/config:ro
      - ./data:/app/data
    environment:
      - NODE_ENV=production
      - ORTHOS_API_KEY=${API_KEY}
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  redis_data:
```

### Kubernetes Deployment

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: orthos
spec:
  replicas: 3
  selector:
    matchLabels:
      app: orthos
  template:
    metadata:
      labels:
        app: orthos
    spec:
      containers:
      - name: orthos
        image: orthos:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        resources:
          requests:
            memory: "1Gi"
            cpu: "500m"
          limits:
            memory: "4Gi"
            cpu: "2000m"
        volumeMounts:
        - name: config
          mountPath: /app/config
        - name: data
          mountPath: /app/data
      volumes:
      - name: config
        configMap:
          name: orthos-config
      - name: data
        persistentVolumeClaim:
          claimName: orthos-data
```

### Load Balancing

For high availability, deploy behind a load balancer:

```nginx
# nginx.conf
upstream orthos_backend {
    server orthos-1:3000;
    server orthos-2:3000;
    server orthos-3:3000;
}

server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://orthos_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Monitoring

### Health Checks

ORTHOS provides health endpoints:

```bash
# System health
curl http://localhost:3000/health

# Detailed metrics
curl http://localhost:3000/metrics
```

### Logging

Logs are structured JSON:

```json
{
  "timestamp": "2024-01-05T12:00:00Z",
  "level": "info",
  "component": "executor",
  "message": "Graph execution completed",
  "trace_id": "abc-123",
  "execution_time_ms": 150,
  "nodes_executed": 5
}
```

### Metrics

Key metrics to monitor:

- `orthos_execution_duration` - Graph execution time
- `orthos_trace_length` - Trace size in steps
- `orthos_reorganization_triggers` - Reorganization events
- `orthos_validation_failures` - Failed validations
- `orthos_memory_usage` - Memory consumption

## Security

### API Security

- Use HTTPS in production
- Implement API key authentication
- Rate limiting: 100 requests/minute per IP
- Input validation on all endpoints

### Data Security

- Encrypt sensitive configuration
- Secure trace storage
- Audit all graph modifications
- Regular security updates

## Backup and Recovery

### Trace Backup

```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d)
tar -czf "/backup/traces-${DATE}.tar.gz" /data/traces/
```

### Recovery Procedure

1. Stop ORTHOS service
2. Restore from backup
3. Validate trace integrity
4. Restart service
5. Verify functionality

## Troubleshooting

### Common Issues

**High Memory Usage**
- Reduce `max_trace_length`
- Enable reorganization
- Monitor for memory leaks

**Slow Execution**
- Check graph complexity
- Optimize node implementations
- Consider horizontal scaling

**Trace Corruption**
- Validate trace integrity
- Check storage permissions
- Restore from backup

### Debug Mode

Enable debug logging:

```bash
export ORTHOS_LOG_LEVEL=debug
npm run start
```

## Performance Tuning

### Optimization Strategies

1. **Graph Pruning**: Remove unused nodes
2. **Caching**: Cache frequently used computations
3. **Parallelization**: Execute independent branches concurrently
4. **Memory Management**: Limit trace accumulation

### Benchmarks

Expected performance on standard hardware:

- Simple graph (5 nodes): <100ms
- Complex graph (50 nodes): <2s
- Large trace replay: <5s
- Reorganization: <10s

## Updates and Maintenance

### Rolling Updates

```bash
# Update with zero downtime
docker-compose up -d --scale orthos=2
docker-compose up -d --scale orthos=1
```

### Maintenance Window

Schedule maintenance during low-traffic periods:

```bash
# Maintenance script
#!/bin/bash
echo "Starting maintenance..."
docker-compose stop orthos
# Perform maintenance tasks
docker-compose start orthos
echo "Maintenance complete"
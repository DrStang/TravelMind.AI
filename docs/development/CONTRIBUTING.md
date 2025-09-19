# 🤝 Contributing to TravelMind.ai

## Development Setup

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git

### Setup
```bash
# Clone repository
git clone <repo-url>
cd travelmind-ai

# Install dependencies
npm install

# Start development environment
docker-compose up -d mariadb redis ollama
npm run dev
```

## Project Structure
```
travelmind-ai/
├── frontend/          # React frontend
├── backend/           # Node.js API
├── docker/            # Docker configs
├── docs/              # Documentation
└── scripts/           # Utility scripts

## Development Workflow

### Frontend Development
```bash
cd frontend
npm run dev          # Start dev server
npm run build        # Build for production
npm run test         # Run tests
npm run lint         # Code linting
```

### Backend Development
```bash
cd backend
npm run dev          # Start with nodemon
npm run test         # Run tests
npm run db:migrate   # Run migrations
npm run db:seed      # Seed database
```

## Code Standards

### JavaScript/React
- Use ESLint configuration
- Follow React best practices
- Write comprehensive tests
- Use TypeScript for complex components

### API Design
- RESTful endpoints
- Proper HTTP status codes
- Comprehensive error handling
- Input validation with Joi

### Database
- Use migrations for schema changes
- Proper indexing
- Foreign key constraints
- Regular backups

## Testing

### Frontend Tests
```bash
npm run test           # Unit tests
npm run test:e2e       # End-to-end tests
npm run test:coverage  # Coverage report
```

### Backend Tests
```bash
npm run test           # API tests
npm run test:integration # Integration tests
npm run test:load      # Load testing
```

## Pull Request Process
1. Fork the repository
2. Create feature branch
3. Write tests
4. Ensure CI passes
5. Update documentation
6. Submit pull request

## Code Review Checklist
- [ ] Tests pass
- [ ] Code follows standards
- [ ] Documentation updated
- [ ] No security vulnerabilities
- [ ] Performance considerations
- [ ] Mobile compatibility
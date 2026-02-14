# EduPilot AI - Architecture Documentation

## System Overview

EduPilot AI is a full-stack web application built with modern technologies and best practices.

### Technology Stack

**Frontend:**
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Lucide Icons

**Backend:**
- Next.js API Routes
- Node.js Runtime
- Supabase (PostgreSQL)
- OpenAI API (GPT-4)

**Libraries:**
- Recharts (Data Visualization)
- Zod (Schema Validation)
- date-fns (Date Manipulation)
- clsx + tailwind-merge (CSS Utilities)

## Architecture Patterns

### App Router Structure

```
src/app/
├── (auth)/              # Auth route group
│   ├── login/
│   └── signup/
├── (dashboard)/         # Protected route group
│   └── dashboard/
│       ├── page.tsx     # Main dashboard
│       ├── layout.tsx   # Dashboard layout
│       ├── attendance/
│       ├── assessments/
│       ├── analytics/
│       └── recommendations/
├── api/                 # API routes
│   ├── assessments/
│   ├── attendance/
│   ├── learning-gaps/
│   ├── recommendations/
│   └── engagement/
├── auth/               # Auth callbacks
├── layout.tsx          # Root layout
└── page.tsx            # Landing page
```

### Component Organization

```
src/components/
├── ui/                 # Reusable UI components
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Input.tsx
│   └── Select.tsx
├── dashboard/          # Dashboard-specific
│   ├── DashboardNav.tsx
│   ├── DashboardSidebar.tsx
│   ├── AttendanceTracker.tsx
│   └── PerformanceCharts.tsx
└── charts/            # Chart components
    ├── LineChart.tsx
    ├── BarChart.tsx
    └── PieChart.tsx
```

### Data Flow

1. **User Authentication**
   - Supabase Auth handles authentication
   - Middleware protects routes
   - RLS policies secure data

2. **Data Fetching**
   - Server Components fetch data directly
   - Client Components use fetch API
   - Real-time updates via Supabase subscriptions (future)

3. **AI Processing**
   - API routes call OpenAI
   - Structured prompts ensure quality
   - Results stored in database

## Database Schema

### Core Tables

**teachers**
- Stores teacher profiles
- Links to auth.users
- Auto-created on signup

**classes**
- Teacher's classes
- Subject, grade level, description

**students**
- Student records per class
- Name and email

**attendance**
- Daily attendance records
- Status: present/absent/late/excused

**assessments**
- AI-generated assessments
- Questions stored as JSON

**assessment_results**
- Student scores and answers
- Links to assessments and students

**learning_gaps**
- Identified knowledge gaps
- Severity levels
- Resolution tracking

**engagement_metrics**
- Daily engagement tracking
- Multiple metrics per student

**recommendations**
- AI-generated suggestions
- Status tracking
- Priority levels

### Security Model

**Row Level Security (RLS):**
- Teachers only see their own data
- All tables have RLS policies
- Service role bypasses RLS (admin only)

## API Architecture

### RESTful Endpoints

All API routes follow REST conventions:
- POST for creating/generating
- GET for fetching
- PATCH for updating
- DELETE for removing (future)

### Request/Response Flow

```
Client Request
    ↓
Middleware (Auth Check)
    ↓
API Route Handler
    ↓
Validation (Zod Schema)
    ↓
Database Query (Supabase)
    ↓
AI Processing (OpenAI) [if needed]
    ↓
Response (JSON)
```

### Error Handling

- Zod validation errors (400)
- Authentication errors (401)
- Authorization errors (403)
- Not found errors (404)
- Server errors (500)

## State Management

### Server State
- Next.js Server Components
- Direct database queries
- No client-side state needed

### Client State
- React useState for UI state
- No global state management
- Component-level state only

## Authentication Flow

```
1. User signs up/logs in
   ↓
2. Supabase Auth creates session
   ↓
3. Session cookie set
   ↓
4. Middleware validates on each request
   ↓
5. Protected routes accessible
```

## AI Integration

### OpenAI Configuration

**Model:** GPT-4 Turbo Preview
**Temperature:** 0.5-0.7 (balanced creativity)
**Response Format:** JSON mode

### Prompt Engineering

Structured prompts in `src/lib/openai/prompts.ts`:
- Clear instructions
- Expected output format
- Example structure
- Guidelines and constraints

### Cost Optimization

- Cache common responses (future)
- Batch requests when possible
- Use appropriate temperature
- Limit token usage

## Performance Considerations

### Optimization Strategies

1. **Server-Side Rendering**
   - Fast initial page loads
   - SEO-friendly

2. **Code Splitting**
   - Automatic with Next.js
   - Smaller bundle sizes

3. **Database Indexing**
   - Indexes on foreign keys
   - Indexes on frequently queried fields

4. **Caching** (Future)
   - API response caching
   - Database query caching

## Deployment

### Production Setup

**Environment Variables:**
- All secrets in environment
- Never commit sensitive data
- Use Vercel/platform secrets

**Database:**
- Supabase handles scaling
- Automatic backups
- Connection pooling

**Hosting:**
- Vercel (recommended)
- Any Next.js compatible platform

## Security Best Practices

1. **Authentication**
   - Secure session management
   - HTTPOnly cookies
   - HTTPS in production

2. **Database**
   - Row Level Security
   - Parameterized queries
   - Input validation

3. **API**
   - Rate limiting (future)
   - Request validation
   - Error message sanitization

4. **Environment**
   - Secrets in env vars
   - Service role key protected
   - API keys rotated regularly

## Monitoring & Logging

### Current Implementation
- Console logs for development
- Error catching in API routes

### Future Enhancements
- Error tracking (Sentry)
- Analytics (Vercel Analytics)
- Performance monitoring
- Usage metrics

## Testing Strategy

### Recommended Approach

1. **Unit Tests**
   - Component testing (Jest + RTL)
   - Utility function tests
   - API route tests

2. **Integration Tests**
   - API endpoint tests
   - Database integration
   - Auth flow tests

3. **E2E Tests**
   - Critical user flows (Playwright)
   - Multi-page workflows
   - AI feature testing

## Scalability

### Current Capacity
- Handles 100s of teachers
- 1000s of students
- 10,000s of records

### Scaling Strategies

**Horizontal Scaling:**
- Vercel auto-scales
- Supabase scales automatically

**Database Optimization:**
- Add indexes as needed
- Optimize slow queries
- Archive old data

**Caching Layer:**
- Redis for frequently accessed data
- CDN for static assets

## Future Architecture Plans

1. **Microservices** (if needed)
   - Separate AI service
   - Dedicated analytics service

2. **Real-time Features**
   - WebSocket connections
   - Live collaboration
   - Instant updates

3. **Mobile Apps**
   - React Native apps
   - Shared API backend

4. **Advanced AI**
   - Fine-tuned models
   - Custom embeddings
   - Vector search

---

This architecture provides a solid foundation for growth while maintaining simplicity and developer experience.

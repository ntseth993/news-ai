# StudioAI — TV Professional's AI Chat App

## Overview
A full ChatGPT-like AI web application built for TV studio professionals. Features a beautiful dark UI, real AI responses via OpenAI GPT-5.4, session-based auth, PostgreSQL persistence, and 7 specialized AI personas.

## Architecture

**Frontend**: React + Vite (port 5000)
**Backend**: Express.js (port 3001, proxied via Vite)
**Database**: PostgreSQL via Drizzle ORM
**AI**: OpenAI GPT-5.4 via Replit AI Integrations (streaming)
**Auth**: Session-based (connect-pg-simple)

## Pages
- `/` — Landing page with AOS scroll animations, hero, features, testimonials
- `/auth` — Login + Register (two-column layout)
- `/pricing` — Three-tier pricing (Free $0 / Pro $12 / Studio $39)
- `/chat` — ChatGPT-like interface with sidebar, conversation history, role switching

## AI Personas (7)
| Key | Name | Role |
|-----|------|------|
| general | StudioAI | General AI Assistant |
| director | Alex Chen | TV Director |
| camera_operator | Jamie Rivera | Camera Operator |
| news_anchor | Morgan Taylor | News Anchor |
| producer | Sam Williams | Executive Producer |
| script_writer | Casey O'Brien | Script Writer |
| sound_engineer | Drew Patel | Sound Engineer |

## Database Schema
- `users` — id, username, email, password (bcrypt), plan, createdAt
- `conversations` — id, userId, title, role, createdAt, updatedAt
- `messages` — id, conversationId, role, content, createdAt
- `session` — auto-created by connect-pg-simple

## Key Files
```
shared/schema.ts          — Drizzle schema + Zod types
server/index.ts           — Express app setup + sessions
server/db.ts              — Drizzle DB connection
server/storage.ts         — DB operations (users, conversations, messages)
server/routes.ts          — Auth + chat + conversation API routes
server/roles.ts           — 7 AI persona prompts + metadata
client/src/App.tsx        — React Router with ProtectedRoute
client/src/pages/         — LandingPage, AuthPage, PricingPage, ChatPage
client/src/components/    — ChatSidebar, ChatArea, MessageBubble, RolePickerModal
client/src/hooks/useAuth.ts — Auth hook with React Query
client/src/lib/queryClient.ts — QueryClient + apiRequest helper
client/src/index.css      — Full dark theme with CSS vars, prose, animations
```

## Environment Variables
- `DATABASE_URL` — PostgreSQL connection string (auto-set by Replit DB)
- `AI_INTEGRATIONS_OPENAI_API_KEY` — OpenAI key (auto-set by Replit AI Integration)
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — OpenAI base URL (auto-set)
- `SESSION_SECRET` — Session signing secret (optional, has fallback)

## Scripts
```bash
npm run dev       # Start both server + vite concurrently
npm run db:push   # Push schema changes to PostgreSQL
```

## Chat Streaming
The `/api/chat` endpoint uses Server-Sent Events (SSE) for real-time streaming. The frontend reads the stream and updates the message in place as tokens arrive.

## Payments
The pricing page is UI-only. `/api/upgrade` endpoint is a placeholder ready for Stripe integration (requires paid Replit plan for Stripe connector).

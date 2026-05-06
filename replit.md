# StudioAI — TV Professional's AI Chat App

## Run & Operate
```bash
npm run dev       # Start server (3001) + vite (5000) concurrently
npm run db:push   # Push schema changes to PostgreSQL
```
Required env vars (auto-set by Replit integrations):
- `DATABASE_URL` — PostgreSQL
- `AI_INTEGRATIONS_OPENAI_API_KEY` — OpenAI key via Replit AI integration
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — OpenAI base URL via Replit AI integration
- `SESSION_SECRET` — optional, has fallback

## Stack
- **Frontend**: React 19 + Vite 8, port 5000
- **Backend**: Express 5, port 3001 (proxied via Vite)
- **Database**: PostgreSQL via Drizzle ORM
- **AI**: OpenAI gpt-5.4 via Replit AI Integrations (streaming SSE)
- **Auth**: Session-based (express-session + connect-pg-simple)

## Where things live
```
shared/schema.ts          — Drizzle schema + Zod types
server/index.ts           — Express app, sessions
server/db.ts              — Drizzle DB connection
server/storage.ts         — DB operations (users, conversations, messages)
server/routes.ts          — Auth + chat + conversation + payment API routes
server/roles.ts           — 7 AI persona prompts + metadata
client/src/App.tsx        — React Router + ProtectedRoute
client/src/pages/         — LandingPage, AuthPage, PricingPage, ChatPage
client/src/components/    — ChatSidebar, ChatArea, MessageBubble, RolePickerModal, UpgradeModal
client/src/hooks/useAuth.ts
client/src/lib/queryClient.ts
client/src/index.css      — Full dark theme, CSS vars, animations
```

## Architecture decisions
- SSE streaming for real-time AI token delivery (not WebSockets)
- Base64 file encoding in JSON body for image/file uploads (simpler than multipart for SPA)
- OpenAI vision API handles image analysis inline in the chat endpoint
- Text files decoded from base64 and injected as text content blocks
- Plan upgrades stored in users.plan DB column; session reflects immediately
- `promptLimit` (-1 = unlimited) enforced daily per user; `canUploadImages` blocks vision API calls server-side
- Admin `PATCH /api/admin/users/:id` accepts `plan`, `isAdmin`, `promptLimit`, `canUploadImages` in one call

## Product
- `/` Landing page with hero, features, testimonials (AOS animations)
- `/auth` Login + Register (two-column layout)
- `/pricing` Three-tier pricing (Free $0 / Pro $12 / Team $39)
- `/chat` ChatGPT-like interface: sidebar, conversation history, 7 AI personas, file/image upload, streaming responses
- `/admin` Admin dashboard (admin-only): full user control — plan, prompt limit, image upload toggle, admin toggle, delete

**AI Personas (7)**: Seth (general), Aria (writer), Dev (coder), Morgan (business), Dr. Nova (researcher), Lena (language), Axiom (math)

**File upload**: "+" button opens menu → Add photos (vision AI analysis) / Add files (text extraction + AI). Images previewed in chat, files shown as attachments.

**Payment**: Upgrade modal with plan picker (Pro $12/Team $39) → payment form → upgrades user plan in DB via POST /api/upgrade. Ready for Stripe when needed.

## User preferences
- Dark TV-studio aesthetic, rich purple/cyan gradients
- ChatGPT-like UX patterns

## Gotchas
- Admin user (seth@gmail.com / 1234seth) is auto-seeded on every server startup via `ensureAdminUser()` in storage.ts
- `/admin` route is guarded by `AdminRoute` in App.tsx; non-admins are redirected to /chat
- Server runs on 0.0.0.0:3001 (not 127.0.0.1) so Replit proxy can reach it
- gpt-5.4 does NOT support `temperature` or `max_tokens` — use `max_completion_tokens`
- File uploads must stay under 20MB (enforced on client)
- Stripe connector requires a paid Replit plan to activate real payment processing

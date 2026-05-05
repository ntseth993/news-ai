# TV Studio AI

A full-stack web app where users can chat with AI personas of 6 different TV studio professionals. Uses Replit AI Integrations (OpenAI) — no external API key required.

## Architecture

- **Frontend**: React + Vite on port 5000
- **Backend**: Express.js API on port 3001
- **AI**: OpenAI via Replit AI Integrations (gpt-5.4 model, streaming SSE)

## Project Structure

```
/client/           React frontend (Vite)
  index.html
  src/
    App.tsx        Main app with role selection and chat state
    main.tsx       React entry point
    index.css      Global styles (dark studio theme)
    types.ts       TypeScript types
    roles.ts       Role definitions and metadata
    components/
      RoleSelector.tsx   Landing page with 6 role cards
      ChatWindow.tsx     Chat interface with suggestions
      MessageBubble.tsx  Individual message rendering

/server/
  index.ts         Express app setup (port 3001)
  routes.ts        /api/chat (streaming SSE) + /api/roles

package.json       Scripts + dependencies
vite.config.ts     Vite config (port 5000, proxy /api → 3001)
tsconfig.json      TypeScript config
```

## TV Studio Roles

| Role | Persona | Color |
|------|---------|-------|
| Director | Alex Chen | Red |
| Camera Operator | Jamie Rivera | Blue |
| News Anchor | Morgan Taylor | Amber |
| Executive Producer | Sam Williams | Teal |
| Script Writer | Casey O'Brien | Purple |
| Sound Engineer | Drew Patel | Orange |

## Running

```bash
npm run dev   # Starts both Express (3001) and Vite (5000)
```

## Environment Variables

- `AI_INTEGRATIONS_OPENAI_API_KEY` — Set automatically by Replit AI Integrations
- `AI_INTEGRATIONS_OPENAI_BASE_URL` — Set automatically by Replit AI Integrations

## API Endpoints

- `POST /api/chat` — Streaming SSE chat with a role. Body: `{ role, messages[] }`
- `GET /api/roles` — Returns all role display names

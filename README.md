# RE:MOVE — Move forward

RE:MOVE helps students and young adults return to movement when busy schedules, low energy, or missed days disrupt their routine. The goal is consistency without guilt, not an intense workout streak.

## Try it

- **Challenge demo (phone layout):** https://remove-ai-kappa.vercel.app/?view=mobile
- Responsive website: https://remove-ai-kappa.vercel.app/
- API health: https://remove-ai-api.onrender.com/api/health

No installation or manual sign-in is required. Supabase creates an anonymous session when you start. Your guest progress is tied to that browser session; clearing browser data can remove access to it.

## Core flow

1. Choose a goal, available time and place to move.
2. Check in with your energy. Generate a personalized daily mission.
3. If life gets in the way, choose a reason to adapt the plan, or take a rest day.
4. Follow the exercise timer and save completed movement. Review your weekly history.
5. Create or join a squad using an invite code. Work toward a shared weekly movement goal.

## Architecture

React + TypeScript + Vite + Tailwind CSS → FastAPI → Supabase (anonymous auth, profiles, missions, workout history, squads).
The backend constructs a context from preferences, energy and recent history; calls Groq (`openai/gpt-oss-120b`) for a structured mission; validates the result against an exercise catalog, duration and intensity constraints; and persists it. If generation fails, a bounded deterministic fallback is available. Rest-day requests return an empty plan. Completion checks mission ownership and prevents duplicate completion. Frontend uses same-origin `/api` in production (Vercel proxy to Render); local Vite proxies to FastAPI.

## Run locally

Use Python 3.13 and Node.js 22. Configure a Supabase project, enable anonymous sign-ins and execute the SQL migrations in `database/migrations/` in order (001 through 004). Obtain a Groq API key.

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
# Fill .env with your own Supabase server secret and Groq key.
python -m uvicorn app.main:app --reload --port 8000
```

In a separate terminal:

```bash
cd frontend
npm ci
cp .env.example .env.local
# Fill .env.local with your Supabase URL and publishable key.
npm run dev
```

Open http://localhost:5173/?view=mobile for the submission layout or http://localhost:5173/ for the responsive version. Do not commit real environment files.

## Verification

```bash
cd backend
python -m pytest tests/ -q
python -m pip check
# With configured environment files and a running local backend:
python scripts/smoke_test.py
cd ../frontend
npm run build
npm run lint
```

The smoke test exercises authentication, onboarding persistence, mission generation, workout completion, deduplication, stats/history and rest-day generation with a temporary user.

## Design, safety and limitations

- Dark green/black design, lime actions, mobile-first layout and floating navigation for the challenge.
- No calorie estimates, medical diagnosis, or guaranteed health outcomes. Move within comfort; rest is valid.
- Authenticated API calls enforce user identity; server secrets stay on the backend. The frontend receives a Supabase publishable key, not the privileged secret.
- The hosted prototype depends on external network/provider uptime; startup and requests can be slow or transiently fail. The UI reports connection errors instead of inventing progress. Guest sessions are not recoverable across browsers without future account-linking functionality.
- Next: improve onboarding recovery, authenticate/carry guest progress across devices, add small opt-in squad nudges, and validate retention with student usability testing.

## Credits and AI use

Built by Diksha Shahi with AI assistance (ChatGPT for architecture, coding, design iterations and debugging; Groq for runtime mission generation). React/Vite template, Tailwind, Lucide, Zustand, Axios, FastAPI and Supabase are used. Manrope and Barlow Condensed font licenses are included in `frontend/public/editorial/fonts/`. Editorial photos were AI-generated for this prototype.

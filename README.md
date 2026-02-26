# post.ai

Personalized AI for job applications. **Website** handles onboarding (resume, Gmail/ChatGPT, tone). **Desktop app** runs in the background with a tray icon and a small **floating Fill overlay**; you click into any text field, then click **Fill** and the AI fills it (no browser extension).

## Architecture

```
/post.ai
  desktop/   — Electron tray app + local API + floating Fill overlay (always-on-top)
  web/       — Onboarding website (planned)
  agent/     — Shared agent logic (Gemini)
  shared/    — Shared types and constants
```

No browser extension. Desktop only: tray + floating window.

## Quick start (desktop)

1. **Put your API key in `.env` at the project root** (same folder as this README):
   ```
   GEMINI_API_KEY=your_actual_key_here
   ```

2. **Install, build, and run** (from project root):
   ```bash
   cd desktop
   npm install
   npm run build
   npm run dev
   ```
   The app loads `GEMINI_API_KEY` from the root `.env` automatically when you run from the `desktop` folder.

   Or from **project root** in one go:
   ```bash
   npm run desktop
   ```
   (Run `cd desktop && npm install && npm run build` once first if you haven’t.)
   - Tray icon appears; no main window.
   - A small **Fill** overlay appears (bottom-right). Keep it visible while you apply.

**Flow**

1. Open a job application in your browser (any site).
2. Click into a text field (e.g. “Tell us about yourself”).
3. In the Fill overlay: paste or type the question (or leave blank and paste the question into the box), then click **Generate & paste**.
4. The app generates an answer, copies it to the clipboard, and simulates **Cmd+V** (mac) / **Ctrl+V** (Windows) so it pastes into the focused field.

Tray menu: **Show Fill overlay** (brings overlay to front), **Onboarding website** (opens web).

## Data

- Profile and memory: `desktop/data/store.json` (or `DATA_DIR`). Current user: `desktop/data/userId.json`.
- Onboarding website will create/update profile; until then use the local API.

## API (local, from desktop)

- `GET /health`
- `GET /api/profile?userId=...`
- `POST /api/profile` — `{ userId, gmailSummary?, chatgptSummary?, tone?, resume? }`
- `POST /api/fill/preview` — `{ userId, question, fieldContext?, maxLength? }` → `{ text, experiencesUsed? }`
- `POST /api/fill/confirm` — `{ userId, question, answer }`

## Website

Onboarding lives in **/web**. Run it:

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Or from project root: `npm run web` (after `cd web && npm install` once). Desktop tray can open the site via “Onboarding website” (set `POST_AI_WEB_URL` to your deployed URL if needed).

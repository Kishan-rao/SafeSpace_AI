<<<<<<< HEAD
# SafeSpace.ai

SafeSpace.ai is a full-stack mental well-being prototype. It combines written emotional check-ins, optional webcam-based facial expression signals, mood tracking, saved check-in history, and calming recommendations.

The app is built with a Node.js/Express backend, MongoDB persistence through Mongoose, and a vanilla HTML/CSS/JavaScript frontend.

## Features

- Emotion check-in textarea for written mood updates
- Backend text analysis for dominant emotion, sentiment, stress, risk, support mode, safety guidance, and recommendations
- Optional webcam expression capture using browser camera access and `face-api.js`
- Expression confidence map with browser detection and backend normalization
- Account registration, login, logout, and token-based sessions
- MongoDB-backed saved check-ins per signed-in user
- Sentiment trend chart for recent check-ins
- Account dashboard summary with total entries, average mood, average stress, and most common emotion
- Standalone monthly mood calendar with day-level summaries
- Separate Mood Check-in section for filtered history cards
- Personalized calming recommendation cards
- Breathing exercise panel
- Consistent backend JSON error handling with request IDs
- Rate limiting for API, auth, and analysis endpoints

## Tech Stack

- Backend: Node.js, Express 5
- Database: MongoDB with Mongoose
- Frontend: HTML, CSS, vanilla JavaScript
- Middleware: Helmet, CORS, Morgan, custom request context, custom rate limiter
- Auth: Email/password accounts with backend-issued session tokens
- Browser model: `@vladmandic/face-api` loaded from CDN for facial expression detection

## Project Structure

- `server.js` - Express server, middleware, static frontend serving, and API routes
- `frontend/index.html` - app layout and UI structure
- `frontend/styles.css` - responsive visual design
- `frontend/app.js` - frontend state, API calls, charts, webcam flow, auth UI, and rendering
- `backend/config/db.js` - MongoDB connection and database status helpers
- `backend/models/User.js` - user account model
- `backend/models/Session.js` - login session model
- `backend/models/Checkin.js` - saved mood check-in model
- `backend/auth-service.js` - account creation, login, logout, and session lookup
- `backend/checkin-service.js` - saving, filtering, summarizing, and listing check-ins
- `backend/text-analysis-service.js` - server-side text emotion/sentiment/stress/risk analysis
- `backend/crisis-safety-service.js` - safety and crisis signal detection
- `backend/expression-service.js` - expression score normalization, confidence scoring, and audit logging
- `backend/middleware/error-handler.js` - centralized API error handling
- `backend/middleware/rate-limit.js` - in-memory rate limiter
- `backend/middleware/request-context.js` - request ID creation and response header support
- `data/expression-audit.jsonl` - created automatically when expression captures are processed

## Data Storage

Core application data is stored in MongoDB:

- Users are stored through `backend/models/User.js`
- Sessions are stored through `backend/models/Session.js`
- Saved check-ins are stored through `backend/models/Checkin.js`

The old `backend/data-store.js` JSON file helper still exists, but the main auth and check-in flow no longer uses flat JSON files. Expression captures may append audit entries to `data/expression-audit.jsonl`.

## Environment Variables
=======
<div align="center">

<br/>

```
   ██████╗ █████╗ ██╗     ███╗   ███╗██████╗  ██████╗ ██╗    ██╗███╗   ██╗      █████╗ ██╗
  ██╔════╝██╔══██╗██║     ████╗ ████║██╔══██╗██╔═══██╗██║    ██║████╗  ██║     ██╔══██╗██║
  ██║     ███████║██║     ██╔████╔██║██║  ██║██║   ██║██║ █╗ ██║██╔██╗ ██║     ███████║██║
  ██║     ██╔══██║██║     ██║╚██╔╝██║██║  ██║██║   ██║██║███╗██║██║╚██╗██║     ██╔══██║██║
  ╚██████╗██║  ██║███████╗██║ ╚═╝ ██║██████╔╝╚██████╔╝╚███╔███╔╝██║ ╚████║     ██║  ██║██║
   ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝     ╚═╝╚═════╝  ╚═════╝  ╚══╝╚══╝ ╚═╝  ╚═══╝     ╚═╝  ╚═╝╚═╝
```

### *Detect. Understand. Support.*

**An AI-powered emotional intelligence system for mental well-being.**  
Combines text sentiment, facial expression analysis, and a Groq-powered pipeline to deliver personalized, empathetic support — in real time.

<br/>

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com)
[![Groq](https://img.shields.io/badge/Groq-LLaMA_3.3_70B-F55036?style=for-the-badge&logo=groq&logoColor=white)](https://groq.com)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Zod](https://img.shields.io/badge/Zod-4-3E67B1?style=for-the-badge&logo=zod&logoColor=white)](https://zod.dev)

</div>

---

## ✨ What is CalmDown AI?

CalmDown AI is a full-stack emotional intelligence platform that meets you where you are — whether you're overwhelmed, calm, or anywhere in between. It analyzes the **text of your emotional check-ins**, detects **facial expressions via webcam**, fuses both signals through a **multimodal scoring pipeline**, and responds with personalized supportive insights, breathing exercises, and curated wellness recommendations.

No therapy jargon. No judgment. Just actionable, compassionate support.

---

## 🧠 How It Works

```
┌──────────────────────────────────────────────────────────────────────┐
│                        CalmDown AI Pipeline                          │
│                                                                      │
│  📝 Text Input          📷 Webcam Capture                            │
│       │                       │                                      │
│       ▼                       ▼                                      │
│  Local Heuristic         Face-API.js                                 │
│  (Keyword Lexicon)    (Expression Detection)                         │
│       │                       │                                      │
│       └─────────┬─────────────┘                                      │
│                 ▼                                                     │
│         Groq API (LLaMA 3.3 70B)                                     │
│         8-Step Reasoning Pipeline                                     │
│                 │                                                     │
│                 ▼                                                     │
│     ┌─────────────────────────┐                                      │
│     │  Multimodal Fusion      │  ← Weight: 70% text + 30% face      │
│     │  Emotion Classification │                                      │
│     │  Stress Score (0–100)   │                                      │
│     └─────────────────────────┘                                      │
│                 │                                                     │
│       ┌─────────┼──────────────┐                                     │
│       ▼         ▼              ▼                                     │
│  Sentiment   Support       Recommendations                           │
│  Dashboard   Response      (Music/Books/                             │
│  + Chart     + Insight      Breathing)                               │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Features

### 🔍 Multimodal Emotion Detection
| Signal | Method | Weight |
|---|---|---|
| Text check-in | Groq LLaMA 3.3 + local lexicon | **70%** |
| Facial expression | Face-API.js via webcam | **30%** |

### 🤖 8-Step AI Reasoning Pipeline
The Groq backend doesn't just classify emotion — it runs a structured chain-of-thought:

1. **Emotion Detection** → `Happy / Calm / Stress / Anxiety / Sadness / Anger / Burnout / Neutral / Mixed`
2. **Stress Scoring** → `stress_level: Low/Medium/High` + `stress_score: 1–10`
3. **Emotional Insight** → 1–2 sentence psychological observation
4. **Personalization** → Adjusts tone based on severity
5. **Supportive Response** → Empathetic, non-judgmental reply
6. **Suggested Actions** → 2–4 concrete next steps
7. **Early Warning** → Flags critical stress (score ≥ 7)
8. **Safety Protocol** → Crisis detection, Lifeline resources

### 📊 Emotion History Graph
- **Color-coded bars** per entry — 🟢 Positive | 🟤 Neutral | 🔴 Negative  
- Bar height represents **sentiment positivity**
- Each bar labelled with the short emotion tag (`HAPPY`, `STRESS`, etc.)
- **7-day rolling window** persisted in localStorage

### 🌬️ Breathing Exercise
An animated breathing guide with a pulsing circle that expands and contracts on a 4-second cycle. The "Breathe In / Breathe Out" text is centered inside the circle and scales with the animation.

### 💡 Personalized Recommendations
Three recommendation tiers based on emotional state:
- **High distress** → Breathing cycles, soft music, screen-off recovery
- **Medium** → Structured micro-breaks, ambient playlists, journaling
- **Low / Positive** → Mood maintenance walks, gratitude prompts, uplifting reads

---

## 🏗️ Project Structure

```text
emotional-intelligence-pipeline/
│
├── 📁 Backend/              # Node.js + Groq Backend
│   ├── 📁 src/              # AI Pipeline & API logic
│   ├── 📁 tests/            # Vitest suites
│   ├── package.json         # Backend scripts
│   ├── tsconfig.json        # TS Config
│   └── .env                 # GROQ_API_KEY
│
├── 📁 Frontend/             # React + Vite Frontend
│   ├── 📁 src/              # UI Components & Hooks
│   ├── 📁 public/           # Static assets
│   ├── index.html           # HTML Entry
│   ├── package.json         # Frontend scripts
│   └── vite.config.ts       # Vite Config
│
├── README.md                # Project Blueprint
└── .gitignore               # Global ignore rules
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js v18+
- A [Groq API Key](https://console.groq.com) (free tier available)

### 1 — Clone & Install

```bash
git clone https://github.com/Kishan-rao/CalmDown-AI.git
cd CalmDown-AI

# Install backend dependencies
cd Backend && npm install && cd ..

# Install frontend dependencies
cd Frontend && npm install && cd ..
```

### 2 — Environment Setup
>>>>>>> 0c4a20319d70f34128e825cd1abba2adba835eea

Create a `.env` file in the project root:

```env
<<<<<<< HEAD
PORT=3000
MONGODB_URI=your_mongodb_connection_string
```

Optional configuration:

```env
NODE_ENV=development
TRUST_PROXY=false
MONGODB_CONNECT_TIMEOUT_MS=5000
MONGODB_SERVER_SELECTION_TIMEOUT_MS=5000
MONGODB_MAX_POOL_SIZE=20
MONGODB_MIN_POOL_SIZE=0
API_RATE_LIMIT_WINDOW_MS=60000
API_RATE_LIMIT_MAX=180
AUTH_RATE_LIMIT_WINDOW_MS=900000
AUTH_RATE_LIMIT_MAX=20
ANALYSIS_RATE_LIMIT_WINDOW_MS=60000
ANALYSIS_RATE_LIMIT_MAX=60
```

## How To Run

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm start
```

Open:

```text
http://localhost:3000
```

MongoDB is required for account and saved check-in features. If MongoDB is unavailable, public analysis endpoints can still work, but auth and persistence endpoints return database-unavailable errors.

## Main API Endpoints

Health and diagnostics:

- `GET /api/live`
- `GET /api/ready`
- `GET /api/health`
- `GET /api/metrics`
- `GET /api/text/health`
- `GET /api/expression/health`

Analysis:

- `POST /api/text/analyze`
- `POST /api/expression/analyze`

Auth:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`

Check-ins:

- `GET /api/checkins`
- `POST /api/checkins`

## Frontend Flow

1. A user enters a written check-in.
2. The frontend sends text to `POST /api/text/analyze`.
3. The backend returns emotion, sentiment, stress, risk, support mode, recommendations, and safety guidance.
4. If signed in, the frontend saves the result to `POST /api/checkins`.
5. The dashboard renders recent trends, calendar summaries, and filtered Mood Check-in history.
6. Webcam capture can add expression context through `POST /api/expression/analyze`.

## Mood Calendar And History

The account dashboard includes a standalone monthly mood calendar. It only displays day-level mood summaries.

The saved check-in cards live in a separate top-level Mood Check-in section. The history list stays blank until an emotion or risk filter is selected, then displays matching records in a scrollable list. Each card shows:

- emotion label
- date and time
- user's message
- sentiment score
- stress score
- support type
- expression status

## Error Handling

The backend uses centralized error handling in `backend/middleware/error-handler.js`.

API errors return a consistent JSON shape:

```json
{
  "ok": false,
  "error": "Error title",
  "detail": "Human-readable detail",
  "requestId": "request-id"
}
```

Handled cases include:

- malformed JSON
- payload too large
- validation errors
- missing API routes
- database unavailable states
- rate limits
- unexpected server errors

The frontend wraps API failures in `ApiError` and displays friendlier user-facing messages for auth, text analysis, check-in loading, and save failures.

## Responsible AI Note

This prototype is for emotional support and early awareness only. It is not a medical device and does not provide diagnosis. The crisis/safety logic is a support signal layer and should be reviewed by qualified professionals before any real-world deployment.

## Good Upgrade Points

- Replace heuristic text analysis with a trained NLP model or external AI service
- Replace browser/demo facial fallback with a production-grade vision pipeline
- Add stronger password/session controls for production
- Add automated tests for services, routes, and frontend state transitions
- Add clinician-reviewed copy for high-risk safety flows
- Move expression audit logs to structured database storage if needed
=======
GROQ_API_KEY=your_groq_api_key_here
```

### 3 — Run the Backend

```bash
cd Backend
npm run dev
```
> The Express API starts at `http://localhost:3000`

### 4 — Run the Frontend

```bash
cd Frontend
npm run dev
```
> The React app starts at `http://localhost:5173`

---

## 🔌 API Reference

### `POST /analyze`

Runs the full 8-step emotional intelligence pipeline.

**Request Body**
```json
{
  "message": "I've been feeling overwhelmed with everything lately."
}
```

**Response**
```json
{
  "mood": "Stress",
  "stress_level": "High",
  "stress_score": 8,
  "emotional_insight": "Your words reflect a pattern of sustained overload. The mind and body are signalling that they need relief.",
  "supportive_response": "It takes courage to name what you're feeling. Let's slow down together.",
  "suggested_actions": [
    "Try a 4-second breathing cycle right now",
    "Write down three things causing the most pressure",
    "Take a 10-minute screen-free break"
  ],
  "early_warning": "Persistent high stress — consider speaking to someone you trust.",
  "personalization_note": "High-intensity grounding response activated"
}
```

**Emotion Categories**

| Emotion | Category | Color |
|---|---|---|
| Happy, Calm, Stable, Reflective | 🟢 Positive | Teal |
| Neutral, Mixed | 🟤 Neutral | Taupe |
| Stress, Anxiety, Sadness, Anger, Burnout | 🔴 Negative | Red |

---

## 🛡️ Safety & Ethics

- **No medical advice** — CalmDown AI explicitly avoids clinical diagnoses
- **Crisis detection** — Regex-based pre-screening for self-harm keywords triggers an immediate crisis response with helpline resources (988 Lifeline, Crisis Text Line)
- **Input sanitization** — User messages are truncated to 500 characters before being sent to the AI
- **Fallback safety** — All API failures return a safe, human-readable fallback response; the UI never crashes or exposes raw errors

---

## 🧪 Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Type checking only (no emit)
npm run type-check
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18 + TypeScript | UI + component state |
| Styling | Vanilla CSS (Design Tokens) | Custom design system |
| Build tool | Vite 6 | Fast HMR dev server |
| Backend | Express 5 | REST API server |
| AI Model | Groq → LLaMA 3.3 70B | Emotional reasoning |
| Validation | Zod 4 | Schema + type safety |
| Testing | Vitest | Unit + integration tests |
| Webcam | Face-API.js | Real-time expression detection |

---

## 🗺️ Roadmap

- [ ] Voice check-in (Speech-to-text input)
- [ ] Multi-session longitudinal mood trends (weekly/monthly views)
- [ ] User accounts + cloud sync
- [ ] Therapist dashboard mode
- [ ] Mobile app (React Native)

---

## 📄 License

ISC — feel free to fork and use for personal projects or research.

---

<div align="center">

Built with empathy. Powered by AI. ❤️

**[⭐ Star this repo](https://github.com/Kishan-rao/CalmDown-AI)** if you found it useful!

</div>
>>>>>>> 0c4a20319d70f34128e825cd1abba2adba835eea

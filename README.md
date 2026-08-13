# SafeSpace.ai

SafeSpace.ai is a full-stack mental well-being prototype. It combines written emotional check-ins, optional webcam-based facial expression signals, mood tracking, saved check-in history, and calming recommendations.

The active app is a Node.js/Express server at the repo root. It uses the service modules in `backend/`, persists account and check-in data with MongoDB/Mongoose, calls Groq for text analysis, and serves the static frontend in `frontend/`.

## Features

- Emotion check-in textarea for written mood updates
- Groq-backed text analysis with heuristic validation and crisis safety overrides
- Optional webcam expression capture using browser camera access and `face-api.js`
- Account registration, login, logout, and token-based sessions
- MongoDB-backed saved check-ins per signed-in user
- Sentiment trend chart, mood calendar, and filtered check-in history
- Personalized calming recommendation cards
- Breathing exercise panel
- Consistent backend JSON error handling with request IDs
- Rate limiting for API, auth, and analysis endpoints

## Tech Stack

- Backend: Node.js, Express 5
- Database: MongoDB with Mongoose
- AI: Groq `llama-3.3-70b-versatile` by default
- Frontend: static HTML/CSS/JavaScript served by Express
- Optional frontend workspace: React + Vite prototype in `frontend/src`
- Middleware: Helmet, CORS, Morgan, custom request context, custom rate limiter
- Browser model: `@vladmandic/face-api` loaded from CDN for facial expression detection

## Project Structure

```text
SafeSpace-main/
|-- server.js                    # Active Express app and API routes
|-- package.json                 # Root scripts for running the active app
|-- .env.example                 # Safe environment template
|-- backend/
|   |-- auth-service.js          # Account creation, login, logout, session lookup
|   |-- checkin-service.js       # Saved check-in creation, filtering, summaries
|   |-- crisis-safety-service.js # Safety and crisis signal detection
|   |-- expression-service.js    # Expression score normalization and audit logging
|   |-- text-analysis-service.js # Groq text emotion/sentiment/stress/risk analysis
|   |-- config/                  # MongoDB connection helpers
|   |-- middleware/              # Error handling, rate limiting, request context
|   |-- models/                  # Mongoose models
|   `-- src/ai/                  # Standalone TypeScript pipeline prototype
|-- frontend/
|   |-- index.html               # Active static frontend entry
|   |-- styles.css               # Active static frontend styles
|   |-- app.js                   # Active static frontend logic
|   `-- src/                     # React/Vite prototype workspace
`-- data/                        # Runtime audit data, ignored by Git
```

## Environment

Create a `.env` file in the project root. Start from `.env.example`:

```env
PORT=3000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
```

Optional configuration:

```env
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
GROQ_TIMEOUT_MS=15000
METRICS_API_KEY=optional_internal_metrics_key
```

## Run The Active App

Install dependencies from the repo root:

```bash
npm install
```

Start the Express app:

```bash
npm start
```

Open:

```text
http://localhost:3000
```

MongoDB is required for account and saved check-in features. If MongoDB is unavailable, public analysis endpoints can still work, but auth and persistence endpoints return database-unavailable errors.

## Optional Workspace Setup

The static frontend used by `npm start` only needs the root install above. The React/Vite frontend and standalone TypeScript pipeline are separate workspaces, so install their dependencies before running their scripts:

```bash
npm --prefix frontend install
npm --prefix backend install
```

## Useful Scripts

```bash
npm start                 # Run the active Express app
npm run dev               # Same as start, useful during local development
npm run frontend:dev      # Run the optional React/Vite frontend workspace
npm run frontend:build    # Build the optional React/Vite frontend workspace
npm run pipeline:dev      # Run the standalone TypeScript AI pipeline prototype
npm run pipeline:test     # Run backend TypeScript pipeline tests
```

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

## Responsible AI Note

This prototype is for emotional support and early awareness only. It is not a medical device and does not provide diagnosis. The crisis/safety logic is a support signal layer and should be reviewed by qualified professionals before any real-world deployment.

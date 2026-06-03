# SDE-LL — AI-Powered Deep Research

A full-stack application that uses a multi-agent AI pipeline to research, analyze, and generate professional reports on any topic. Built with a Node.js/Express backend powered by the Mastra AI framework and a React frontend with Tailwind CSS.

---

## Architecture

```
User submits topic
        │
        ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Research   │────▶│   Analysis   │────▶│    Writer    │
│    Agent     │     │    Agent     │     │    Agent     │
└──────────────┘     └──────────────┘     └──────────────┘
      │                    │                     │
      └────────────────────┼─────────────────────┘
                           ▼
                    ┌──────────────┐
                    │   Traces &   │
                    │   Session    │
                    │   (MongoDB)  │
                    └──────────────┘
```

The orchestrator runs three sequential AI agents:

1. **Research Agent** — Gathers raw findings on the topic
2. **Analysis Agent** — Deduplicates, resolves contradictions, and ranks facts by importance
3. **Writer Agent** — Generates a structured professional report with Executive Summary, Key Findings, Sources, and Conclusion

Every step is traced and stored in MongoDB for full observability.

---

## Tech Stack

### Backend

| Technology | Purpose |
|---|---|
| Node.js + Express 5 | REST API server |
| TypeScript | Type safety |
| Mastra Core + AI SDK | Multi-agent orchestration |
| Ollama (DeepSeek-R1:1.5b) | Local LLM inference |
| MongoDB + Mongoose | Data persistence |
| Socket.IO | Real-time communication |
| JWT + bcryptjs | Authentication |

### Frontend

| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| React Router 7 | Client-side routing |
| Tailwind CSS 4 | Styling |
| Vite 8 | Build tool & dev server |

---

## Project Structure

```
sde-ll/
├── .env                          # Environment variables
├── package.json                  # Root dependencies & scripts
│
├── backend/
│   └── src/
│       ├── server.ts             # Express + Socket.IO entry point
│       ├── middleware/
│       │   └── auth.ts           # JWT verification middleware
│       ├── models/
│       │   ├── User.ts           # User schema (name, email, password)
│       │   ├── Session.ts        # Session schema (topic, status, report, cost, tokens)
│       │   └── Trace.ts          # Trace schema (agent, step, input, output, cost, duration)
│       ├── routes/
│       │   ├── auth.ts           # POST /api/auth/register, POST /api/auth/login
│       │   ├── research.ts       # POST /api/research
│       │   └── dashboard.ts     # GET /api/dashboard/:sessionId
│       ├── agents/
│       │   ├── orchestrator.ts   # Sequential pipeline: research → analysis → writer
│       │   ├── research.ts       # Research agent (findings)
│       │   ├── analysis.ts       # Analysis agent (key findings)
│       │   └── writer.ts         # Writer agent (report)
│       └── services/
│           ├── mastra.ts         # Ollama model config (deepseek-r1:1.5b)
│           └── observability.ts  # Trace persistence to MongoDB
│
└── frontend/
    ├── index.html
    ├── vite.config.js            # Vite + React + Tailwind plugins
    ├── package.json
    └── src/
        ├── main.jsx              # React entry point
        ├── App.jsx               # Router & layout
        ├── index.css             # Tailwind import
        ├── api/
        │   └── index.js          # API client (auth, research, dashboard)
        ├── context/
        │   └── AuthContext.jsx   # Auth state with localStorage persistence
        ├── components/
        │   └── Navbar.jsx        # Top navigation bar
        └── pages/
            ├── Auth.jsx          # Login / Register page
            ├── Research.jsx      # New research + report view
            ├── Sessions.jsx      # Session lookup page
            └── SessionDetail.jsx # Session traces & report detail
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/api/auth/register` | No | `{ name, email, password }` | `{ token, user: { id, name, email } }` |
| POST | `/api/auth/login` | No | `{ email, password }` | `{ token, user: { id, name, email } }` |

### Research

| Method | Endpoint | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/api/research` | Yes | `{ topic, userId }` | `{ sessionId, report }` |

### Dashboard

| Method | Endpoint | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/api/dashboard/:sessionId` | No | — | `{ session, traces }` |

---

## Data Models

### User

| Field | Type | Required | Notes |
|---|---|---|---|
| name | String | Yes | |
| email | String | Yes | Unique |
| password | String | Yes | bcrypt hashed |

### Session

| Field | Type | Default | Notes |
|---|---|---|---|
| userId | ObjectId | — | Ref: User |
| topic | String | — | |
| status | String | `"running"` | Enum: `running`, `completed`, `failed`, `max_steps` |
| totalCost | Number | `0` | |
| totalTokens | Number | `0` | |
| duration | Number | — | Milliseconds |
| finalReport | String | — | Generated report markdown |

### Trace

| Field | Type | Notes |
|---|---|---|
| sessionId | ObjectId | Ref: Session |
| agent | String | `research`, `analysis`, or `writer` |
| step | Number | Step index |
| input | Object | Agent input |
| output | Object | Agent output |
| toolCalls | [Object] | Any tool calls made |
| promptTokens | Number | |
| completionTokens | Number | |
| cost | Number | |
| duration | Number | Milliseconds |
| status | String | `success` / `failed` |
| error | String | Error message if failed |

---

## Getting Started

### Prerequisites

- Node.js >= 20
- MongoDB (local or Atlas)
- Ollama with `deepseek-r1:1.5b` model pulled

### 1. Clone & Install

```bash
git clone <repo-url>
cd sde-ll

# Install root (backend) dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
```

### 2. Configure Environment

Create a `.env` file in the project root:

```env
# Server
PORT=8000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/deep-research

# JWT Authentication
JWT_SECRET=your_super_secret_jwt_key

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:5173
```

### 3. Pull the Ollama Model

```bash
ollama pull deepseek-r1:1.5b
```

### 4. Run the Backend

```bash
# From project root — development mode with hot reload
npm run dev
```

### 5. Run the Frontend

```bash
# In a separate terminal
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173` and the backend at `http://localhost:8000`.

---

## Frontend Pages

| Page | Route | Description |
|---|---|---|
| Auth | `/auth` | Login/Register toggle form with JWT storage |
| Research | `/` | Submit a research topic, view 3-step agent progress, read the generated report |
| Sessions | `/sessions` | Look up past research sessions by ID |
| Session Detail | `/sessions/:sessionId` | Full session view with agent pipeline, traces (input/output per agent), and final report |

---

## How It Works

1. **Sign up / Log in** — Create an account or sign in to receive a JWT token
2. **Submit a topic** — Enter any research topic on the home page
3. **Agent pipeline runs** — The orchestrator sends your topic through three AI agents sequentially:
   - Research agent gathers raw findings
   - Analysis agent deduplicates and ranks them
   - Writer agent formats a professional report
4. **View the report** — The generated report renders with markdown formatting
5. **Explore traces** — Navigate to Sessions to look up any past session, inspect each agent's input/output, cost, duration, and token usage

---

## Available Scripts

### Root (Backend)

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `tsx watch backend/src/server.ts` | Start backend with hot reload |
| `npm start` | `ts-node backend/src/server.ts` | Start backend in production mode |

### Frontend

| Script | Command | Description |
|---|---|---|
| `npm run dev` | `vite` | Start Vite dev server |
| `npm run build` | `vite build` | Production build |
| `npm run preview` | `vite preview` | Preview production build |
| `npm run lint` | `eslint .` | Lint the codebase |

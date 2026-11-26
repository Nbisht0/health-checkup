# NeuroAid — Cognitive Assistance & Caregiver Support Platform

**Stage 1: Greenfield Project Foundation & Application Shell**

NeuroAid is a full-stack supportive cognitive-care platform designed for elderly individuals experiencing memory difficulties and their family caregivers. It focuses on calm daily routine reminders, family memory support, accessible cognitive engagement, and caregiver coordination.

> **Important Scope Notice:** NeuroAid is a supportive cognitive-care and daily assistance application. It does not diagnose dementia, treat dementia, or measure disease progression.

---

## Architecture Overview

```text
/
├── backend/
│   ├── config/env.js              # Environment defaults and server configuration
│   ├── controllers/healthController.js
│   ├── middleware/
│   │   ├── errorHandler.js        # API 404 and centralized JSON error handler
│   │   └── requestLogger.js       # HTTP API request duration logging
│   ├── routes/
│   │   ├── healthRoutes.js        # GET /api/health
│   │   └── index.js               # API route registry
│   ├── services/healthService.js  # Health payload builder
│   ├── utils/asyncHandler.js      # Async controller wrapper
│   ├── app.js                     # Express app factory (CORS, JSON, routes)
│   ├── server.js                  # Standalone Express server (port 5000)
│   ├── package.json
│   └── .env.example
├── src/
│   ├── assets/images/             # Local editorial photography assets
│   ├── components/
│   │   ├── common/                # Button, Card, PageHeader, EmptyState, SafeImage, DemoNotice, BackendHealthPanel
│   │   ├── caregiver/             # MetricBlock
│   │   └── patient/               # PatientActionTile
│   ├── context/PreviewContext.jsx # Stage 1 in-memory UI preview preferences
│   ├── hooks/useBackendHealth.js  # Live /api/health verification hook
│   ├── layouts/
│   │   ├── PublicLayout.jsx       # Landing and authentication shell
│   │   ├── CaregiverLayout.jsx    # Sidebar + top header caregiver shell
│   │   └── PatientLayout.jsx      # Elderly-friendly high-contrast shell
│   ├── pages/
│   │   ├── LandingPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── auth/                  # LoginPage, RegisterPage, ForgotPasswordPage
│   │   ├── caregiver/             # 7 caregiver page shells
│   │   └── patient/               # 7 patient page shells
│   ├── routes/AppRoutes.jsx       # Centralized React Router 7 routing
│   ├── services/apiClient.js      # Centralized HTTP client
│   ├── utils/demoData.js          # Explicitly labeled Stage 1 demonstration records
│   ├── App.jsx
│   ├── index.css                  # Design tokens, typography, and focus styles
│   └── main.jsx
├── server.js                      # Unified dev/prod server on port 3000 (Express API + Vite)
├── index.html
├── package.json
└── vite.config.ts
```

---

## Running Locally

### Full-Stack Server (Recommended — Port 3000)
Runs Express `/api/*` endpoints alongside the Vite React frontend on the same origin:

```bash
npm install
npm run dev
```

### Standalone Backend Server (Port 5000)
```bash
npm run backend
```

### Production Build & Start
```bash
npm run build
npm start
```

---

## Stage 1 Endpoints & Routes

### Backend API
- `GET /api/health` — Returns structured JSON status (`status`, `service`, `stage`, `uptimeSeconds`, `timestamp`, and Stage 2 database placeholder status).

### Frontend Routes
- **Public / Auth Shells**: `/`, `/login`, `/register`, `/forgot-password`
- **Caregiver Shells**: `/caregiver/dashboard`, `/caregiver/patients`, `/caregiver/patients/:patientId`, `/caregiver/games`, `/caregiver/reminders`, `/caregiver/analytics`, `/caregiver/settings`
- **Patient Shells**: `/patient/dashboard`, `/patient/games`, `/patient/activities`, `/patient/reminders`, `/patient/memories`, `/patient/assistant`, `/patient/help`

---

## Planned Subsequent Stages (Not Implemented in Stage 1)
- **Stage 2**: MongoDB + Mongoose models, JWT & `bcryptjs` authentication, protected API routes, and patient profile CRUD.
- **Stage 3+**: Family memory uploads (Cloudinary), scheduled reminders & alerts, 5 playable cognitive games, Web Speech API voice assistant, engagement analytics, and PWA offline support.

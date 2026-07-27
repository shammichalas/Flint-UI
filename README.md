# Flint UI — Thought Compression Engine Frontend

Next.js 14 frontend for the [Thought Compression Engine](https://flintn.netlify.app) — an AI document intelligence platform that turns PDFs into structured, interactive knowledge.

**Backend repo:** [Flint-API](https://github.com/shammichalas/Flint-API) · **Live demo:** [flintn.netlify.app](https://flintn.netlify.app)

---

## Screenshots

> Dashboard with multi-level compression, concept graph, and AI tutor

![Dashboard](https://flintn.netlify.app/og-preview.png)

---

## What it does

The UI connects to the Flint-API backend and provides 7 interactive workspaces:

| Tab | What you can do |
|---|---|
| **Insights** | View the 5-level compression output — drag a slider from core insight to raw chunks |
| **Search** | Semantic vector search across all uploaded documents |
| **Concept Map** | Interactive force-directed graph of extracted concepts and their relationships |
| **Frameworks** | Generate SWOT, First Principles, Decision Tree, and Causal Loop analyses |
| **Recall** | SM-2 spaced repetition — take quizzes and get scheduled review dates |
| **Simulation** | Run what-if scenario simulations with causal chain breakdowns |
| **Brain OS** | AI tutor chat, cross-document RAG synthesis, and a cognitive analytics dashboard |

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Animation | Framer Motion v12 |
| 3D / WebGL | Three.js + React Three Fiber + Drei |
| Motion | GSAP 3 |
| Icons | Lucide React |
| Font | Inter + Outfit (Google Fonts) |
| Deployment | Netlify |

---

## Local setup

### Prerequisites

- Node.js 20+
- Flint-API backend running (see [Flint-API](https://github.com/shammichalas/Flint-API))

### 1. Clone and install

```bash
git clone https://github.com/shammichalas/Flint-UI.git
cd Flint-UI
npm install
```

### 2. Set environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

For production, set this to your deployed backend URL:

```env
NEXT_PUBLIC_API_URL=https://flint-avul.onrender.com
```

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project structure

```
Flint-UI/
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Login / Register page with canvas particle animation
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Main dashboard shell + tab routing
│   │   ├── globals.css               # Custom glass-panel, cyber-grid, glow utility classes
│   │   └── layout.tsx                # Root layout with Inter + Outfit fonts
│   └── components/
│       ├── ConceptGraph.tsx          # Custom physics force graph (raw SVG + rAF, no D3)
│       ├── UploadDropzone.tsx        # Drag-and-drop PDF uploader
│       └── tabs/
│           ├── SummariesTab.tsx      # 5-level compression viewer with range slider
│           ├── SearchTab.tsx         # Semantic vector search UI
│           ├── GraphTab.tsx          # Concept graph + detail pane
│           ├── ModelsTab.tsx         # Mental model framework viewer
│           ├── MemoryTab.tsx         # Spaced repetition quiz + stats
│           ├── SimulationTab.tsx     # What-if scenario simulator
│           └── IntelligenceTab.tsx   # AI tutor, cross-doc RAG, analytics dashboard
├── public/
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## Notable implementation details

**Custom force graph** — `ConceptGraph.tsx` implements a full physics simulation from scratch: repulsion between all node pairs, spring attraction along links, center gravity, and drag-and-drop node repositioning — all in raw SVG using `requestAnimationFrame`. No D3, no library.

**Particle canvas background** — the login page uses a hand-written canvas animation with particle nodes, proximity-based connections, and mouse interaction, also built without any library.

**Glass morphism design system** — custom CSS classes (`glass-panel`, `glass-card`, `cyber-grid`, `btn-cyber-primary`) defined in `globals.css` give the UI its distinctive frosted-glass aesthetic with backdrop blur and layered gradients.

**5-level compression slider** — the Insights tab lets users drag between 5 abstraction layers (Core Insight → Conceptual Pillars → Executive Summary → Detailed Analysis → Raw Chunks), each showing different Gemini-generated output fetched from the backend.

**Modular tab architecture** — the dashboard shell handles authentication and document state, passing props down to 7 fully independent tab components, each responsible for its own API calls and local state.

---

## Available scripts

```bash
npm run dev      # Start development server on localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL (no trailing slash) |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Yes | Firebase API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Yes | Firebase auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Yes | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Yes | Firebase storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Yes | Firebase messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Yes | Firebase app ID |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Yes | Firebase analytics measurement ID |

---

## Related

- [Flint-API](https://github.com/shammichalas/Flint-API) — FastAPI backend
- [Live demo](https://flintn.netlify.app) — deployed on Netlify
- [API (live)](https://flint-avul.onrender.com/docs) — Swagger docs on Render

# OpenLabs Niche Research, Gap Audit & Upgrade Plan

> **Purpose:** Honest competitive benchmark, verified codebase gap audit, root-cause breakdown, required engineering fixes, expected benefits, and trade-offs/effects for upgrading **OpenLabs** (`openlabs.org.in`).
>
> **Scope Note:** Ad removal / ad network changes are intentionally excluded from this document and scheduled separately.

---

## 1. Niche Landscape & Competitor Benchmark (2025–2026)

| Competitor | Core Strengths | Primary Weaknesses |
| :--- | :--- | :--- |
| **PhET (CU Boulder)** | 150+ research-validated HTML5 sims, **zero login barrier**, fast on low-end laptops/phones. | No AI tutor, no student tracking, no teacher gradebook, no board practical journal/viva workflow. |
| **Labster** | 300+ story-driven 3D/VR workflows, realistic bench mistakes, deep **LTI 1.3** LMS grade passback. | Expensive institutional pricing; heavy 3D bundles struggle on low-end Chromebooks/mobile. |
| **PraxiLabs** | Step-by-step 3D equipment handling, lab safety simulation, structured reporting. | Smaller catalog focused heavily on introductory wet-lab basics. |
| **OLabs / DIKSHA (India)** | 830+ government-backed labs mapped directly to NCERT/CBSE, supports offline download bundles. | Outdated UI, rigid non-exploratory click flows, zero AI guidance or modern cohort analytics. |
| **ExploreLearning Gizmos** | Huge Grades 3–12 concept library with structured teacher guides and graded assessments. | Less physical bench realism; locked behind school paywalls. |
| **AI STEM Copilots (Khanmigo-style)** | Socratic coaching that spots student misconceptions step by step instead of dumping answers. | Not paired natively with interactive live lab benches. |

### OpenLabs' Strategic Positioning Wedge
OpenLabs sits in a clear open sweet spot: **bridging PhET and Labster** — browser-fast like PhET, aligned to CBSE/NCERT/ICSE/AP/IB & college labs like OLabs/Gizmos, enriched with a **live-state Socratic AI lab partner** and **student-friendly localized Scholar Pass pricing (`₹19` / `$1` intro)**.

---

## 2. Verified Current Gaps in OpenLabs

1. **Login wall before trial:** Only `3` lab URLs are public in `middleware.ts`, blocking anonymous users from running even the 10 Free Starter Labs.
2. **Passive AI context:** `app/components/ChatContext.tsx` supports `extraContext`, but `app/components/OpenLabsAI.tsx` never forwards it to `POST /api/chat`.
3. **Inconsistent lab wrapper coverage:** `119` lab route `page.tsx` files exist, yet `SchoolLabShell` has only `54` usage matches, `@react-three/fiber`/`three` only `11` matches, and report export relies on `window.print()`.
4. **One-way teacher assignment flow:** `TeacherAssignmentBuilder` builds URLs/`<iframe>` tags only — no classroom roster, student completion gradebook, or LTI 1.3 passback.
5. **No non-code experiment persistence:** `app/models/Project.ts` stores only HTML/CSS/JS code-lab snippets.
6. **No PWA / offline support:** Neither `public/manifest.json` nor `public/sw.js` exists.

---

## 3. Detailed Change Registry (Causes, Fixes, Issues, Benefits & Effects)

---

### Change 1 — P0: Zero-Friction Guest Play on All 10 Always-Free Starter Labs

- **Current Gap:** `middleware.ts` (`publicPaths`) only allows `/labs/biology/heart-cardiac-cycle`, `/labs/biology/mitosis-meiosis`, and `/labs/computer-science/dsa/pathfinding-astar` without auth, and `app/components/LabAccessGate.tsx` blocks `authState !== "AUTHENTICATED"`.
- **Root Cause:** Lab routes were globally gated behind authentication first, and only 3 exceptions were whitelisted later. Even after introducing `FREE_STARTER_LAB_IDS` (`app/lib/subscriptionPlans.ts`), `middleware.ts` and `LabAccessGate.tsx` were never updated to allow anonymous play on those 10 labs.
- **Issues Caused:**
  - New visitors bounce at `/login` before experiencing any simulation ("aha" moment never happens).
  - Teachers checking a lab link inside an incognito or shared session hit a signup wall immediately.
  - Worse conversion rate into signups and Scholar Pass because users cannot inspect lab quality first.
- **Fixes Required:**
  1. Add all 10 `FREE_STARTER_LAB_IDS` routes (and sub-routes) to guest allowlists in `middleware.ts`.
  2. Update `LabAccessGate.tsx` so when `authState === "UNAUTHENTICATED"` and `isFreeStarterLab(labId)` is `true`, the simulation mounts immediately without blocking.
  3. Show a lightweight, non-blocking top/bottom prompt after meaningful interaction (`"Sign in free to save XP, track streaks, and claim 2 Daily Lab Cards"`).
  4. Keep non-starter labs (`Daily Lab Cards`) and AI Tutor writes authenticated to prevent abuse.
- **Benefits:**
  - Instant 1-click live lab play matching PhET's zero-friction standard.
  - Higher organic traffic retention from SEO landing pages (`/physics`, `/chemistry`, `/classes/*`).
  - Stronger signup & paid conversion once users have already experienced lab fidelity.
- **Effects & Risks to Manage:**
  - **Effect:** Anonymous usage will not increment MongoDB XP/User stats unless saved locally and synced post-login (add local guest XP teaser or clean login prompt on challenge submit).
  - **Risk:** Bots hitting public lab routes won't increase server compute because labs execute client-side in-browser; only keep `/api/chat` strict to authenticated users so LLM token spend cannot be abused.

---

### Change 2 — P0: Live-State Socratic AI Tutor (`extraContext` Telemetry Pipeline)

- **Current Gap:** `ChatContext.tsx` holds `experimentData.extraContext`, but `OpenLabsAI.tsx` (`POST /api/chat`) only sends `pathname`, `title`, `theory`, `knowledge`, and a DOM `pageSnapshot`. Many labs don't push live parameters/errors cleanly into `extraContext`.
- **Root Cause:** `ChatContext` was extended with `extraContext`, but the network payload in `OpenLabsAI.tsx` omitted forwarding `experimentData.extraContext`, and individual simulators mostly pass static descriptions in `setExperimentData`.
- **Issues Caused:**
  - The AI gives generic textbook answers instead of diagnosing *what the student actually built or tuned wrong right now*.
  - Students treat the AI as a separate ChatGPT window rather than an intelligent in-lab mentor.
  - Misses the biggest moat over PhET and OLabs (which have zero AI guidance).
- **Fixes Required:**
  1. Serialize `liveState: experimentData?.extraContext || ""` inside `OpenLabsAI.tsx` and inject it cleanly into the system prompt in `app/api/chat/route.ts`.
  2. Throttle live `setExperimentData` updates (every ~500ms or on user action) inside top Physics, Chemistry, Biology, Maths, and CS labs with structured JSON/summary telemetry (e.g., slider values, active circuit topology, titration pH/volume added, procedural step, current error/warning).
  3. Enforce a **Socratic tutor prompt rule** in `app/api/chat/route.ts`: inspect live telemetry first, point out the active physical discrepancy, and guide with hints/checks before giving final values.
- **Benefits:**
  - Transforms OpenLabs AI from generic Q&A into a real **lab partner** (e.g., *"You set resistor R = 5Ω at 12V, so current hit 2.4A and tripped your fuse — what should R be to keep I ≤ 0.5A?"*).
  - Directly raises Scholar Pass perceived value (`50` Socratic AI queries/day vs `5` free).
- **Effects & Risks to Manage:**
  - **Effect:** Slightly larger `pageContext` payload per chat request — cap serialized `extraContext` at ~1,500 chars server-side and client-side.
  - **Risk:** Re-render churn if labs call `setExperimentData` on every animation frame (`60fps`). Fix by debouncing/syncing telemetry only on user interaction or 1–2s intervals, never inside `requestAnimationFrame`.

---

### Change 3 — P1: Unify All 117+ Labs Under `SchoolLabShell` & Real Practical PDF Export

- **Current Gap:** Out of `119` lab route files, `SchoolLabShell` has only `54` matches, leaving many labs without consistent procedure steps, viva prep, MCQ quizzes, or observation journals. Report printing in `GradeMasteryAndProgress.tsx` relies on raw `window.print()`.
- **Root Cause:** Older labs were built standalone with custom layouts before `SchoolLabShell` (`app/components/school/SchoolLabShell.tsx`) was introduced for school-aligned modules.
- **Issues Caused:**
  - Students get inconsistent UX depending on which lab they open (some have rich tabs & viva Q&As, others have only raw controls).
  - Browsers' raw `window.print()` produces broken page breaks and messy margins instead of clean CBSE/ICSE/AP lab manual submissions.
  - Weakens the marketed Scholar Pass value proposition (`"Clean submission-ready Practical Record PDFs & Board Viva Examiner Keys"`).
- **Fixes Required:**
  1. Refactor remaining standalone lab routes to adopt `SchoolLabShell` (or a thin universal `LabWorkspaceShell` supporting both School & College metadata).
  2. Replace raw `window.print()` with a structured Practical Report generator (e.g., clean A4 print stylesheet `@media print` OR client-side `jsPDF` export) including: **Aim, Apparatus, Observation Table (populated directly from recorded simulation runs!), Graph Snapshot (`canvas.toDataURL()`), Result, Error Analysis, Viva Q&A, and Timestamp**.
  3. Differentiate Free vs Scholar Pass cleanly: watermarked summary export on Free vs clean unbranded submission-ready PDF + complete Examiner Viva Keys on Scholar Pass.
- **Benefits:**
  - Cohesive, predictable flagship quality across every discipline.
  - Gives students a tangible classroom deliverable teachers actually accept for practical files.
- **Effects & Risks to Manage:**
  - **Effect:** Touches many legacy lab wrapper pages; migrate incrementally starting with high-traffic subjects (`Physics`, `Chemistry`, `Biology`).
  - **Risk:** Breaking custom responsive heights inside existing canvas labs. Standardize shell layout with full-height flex containers and mobile tab drawers.

---

### Change 4 — P1: Tactile Workbench Upgrades (Hands-On Apparatus vs Slider Widgets)

- **Current Gap:** Several labs still behave like parameter-slider calculators (`input[type=range]` -> chart), and only `11` modules leverage 3D (`@react-three/fiber` / `three`).
- **Root Cause:** Early MVP velocity favored rapid formula visualizers over interactive physical apparatus manipulation and procedural failure modeling.
- **Issues Caused:**
  - Feels closer to an interactive formula sheet than a physical bench experiment.
  - Students cannot practice procedural discipline (e.g., rinsing burettes, balancing scales, parallax reading errors, incorrect circuit polarity).
- **Fixes Required:**
  1. Audit top 20 high-traffic practicals (Ohm's Law, Meter Bridge, Potentiometer, Titration, Flame Test, Lenses/Optics, Microscopy, Osmosis, Projectile/Fluids) and upgrade controls from slider-buttons to **direct canvas/3D bench interactions** (drag probes, rotate vernier jaws, pour/dropwise titrant, focus eyepieces).
  2. Introduce **realistic physical failure & measurement-error states** (parallax, overshoot endpoint, instrument range overload, zero-error calibration) that trigger diagnostic hints.
- **Benefits:**
  - Genuine "learning-by-doing" rigor aligned with NEP 2020 and AP/IB lab skills.
  - Strong competitive differentiator against OLabs' rigid scripted clicks and PhET's simplified UI.
- **Effects & Risks to Manage:**
  - **Effect:** Higher UI surface complexity on mobile screens. Must include large touch hitboxes and an accessible "precision fine-tune" toggle alongside drag interactions.

---

### Change 5 — P1: Teacher Classroom Dashboard, Assignment Gradebook & LTI 1.3

- **Current Gap:** `app/classes/assign/TeacherAssignmentBuilder.tsx` creates class-tagged links and `/embed/*` `<iframe>` tags, but there is no classroom cohort system, student completion dashboard, or LTI 1.3 grade passback.
- **Root Cause:** Partner/school embedding infrastructure was built top-down around URL parameters (`?class=N&assignment=...`) and org API keys before building an educator gradebook loop.
- **Issues Caused:**
  - Teachers cannot verify which students completed assigned practicals, view recorded observations, or grade quiz attempts.
  - Schools and colleges hesitate to purchase institutional licenses (`Organization`) when grades must be copied manually into Canvas, Moodle, or Google Classroom.
- **Fixes Required:**
  1. Add `Classroom` and `AssignmentSubmission` MongoDB models linking teacher, class code, assigned `labId`, quiz score, journal observations, and completion timestamp.
  2. Build `/classes/dashboard` (or `/teacher`) allowing educators to create assignments, track class completion status, review lab journals, and export CSV mark sheets.
  3. Implement **LTI 1.3** authentication + **Assignment & Grade Services (AGS)** on `/embed/*` so LMS platforms automatically sync student identity and receive numeric practical scores.
- **Benefits:**
  - Unlocks B2B / school district sales (`Organization` institutional plans) that are hard to churn once embedded in daily classroom workflows.
- **Effects & Risks to Manage:**
  - **Effect:** Introduces student-to-teacher data visibility; must enforce strict tenant/classroom authorization (teacher can only view submissions belonging to their own classrooms/organization).

---

### Change 6 — P2: Persistent Cross-Subject Experiment Snapshots & Shareable Runs

- **Current Gap:** `app/models/Project.ts` only stores HTML/CSS/JS code-lab projects (`html`, `css`, `js`). Physics, Chemistry, Biology, and Mathematics labs lose all state on refresh.
- **Root Cause:** Persistence was initially designed specifically for the web/JS code playgrounds, not general parameter/measurement serialization across science labs.
- **Issues Caused:**
  - Refreshing a tab wipes experimental trials, plotted curves, and half-written observations.
  - Students cannot submit or share an exact reproducible simulation configuration with classmates or teachers.
- **Fixes Required:**
  1. Introduce a generic `LabSnapshot` model (`userId`, `labId`, `title`, `stateJson`, `readings`, `createdAt`, `isPublicShare`).
  2. Add a standardized "Save / Share Run" control inside `SchoolLabShell` and load saved state via `?run=<id>`.
- **Benefits:**
  - Reduces frustration on unstable school Wi-Fi or mobile refreshes.
  - Enables peer troubleshooting and teacher inspection of exact student experimental setups.
- **Effects & Risks to Manage:**
  - **Effect:** Database storage growth; keep `stateJson` compact (parameters + reading arrays only, capped size, optional 180-day cleanup or per-user run cap like `25` saved runs on Free vs unlimited on Scholar Pass).

---

### Change 7 — P2: Mobile-First Ergonomics, PWA Manifest & Offline Simulation Caching

- **Current Gap:** `public/manifest.json` and `public/sw.js` do not exist. Multi-panel desktop layouts feel cramped on budget Android smartphones.
- **Root Cause:** Labs were built primarily on desktop widescreen viewports without Progressive Web App caching rules or unified mobile canvas ergonomics.
- **Issues Caused:**
  - High bounce rate among Tier-2/3 Indian students who study exclusively on smartphones.
  - Simulations fail to re-open if classroom connectivity flickers mid-period.
- **Fixes Required:**
  1. Add `public/manifest.json`, app icons, and a Next.js Service Worker (caching static lab bundles and core assets, while keeping `/api/*` and authenticated endpoints network-only).
  2. Audit mobile breakpoints on the top 30 labs: stack canvas above a collapsible controls drawer (`bottom sheet` / tabs) so the simulation canvas retains ≥50% of screen height on phones.
- **Benefits:**
  - Makes OpenLabs installable as an app ("Add to Home Screen") and resilient to weak school Wi-Fi.
  - Captures India's mobile-first student majority better than desktop-heavy Labster or legacy OLabs.
- **Effects & Risks to Manage:**
  - **Risk:** Aggressive Service Worker caching can serve stale JS chunks after deploys. Strictly cache versioned immutable `/_next/static/*` assets and never cache auth routes, middleware redirects, or API responses.

---

### Change 8 — P2: WebGPU Flagship 3D Labs & Real-Time Collaborative Co-Lab Mode

- **Current Gap:** Only `11` lab modules use 3D Three.js/R3F, and every session is strictly single-player.
- **Root Cause:** Real-time multiplayer sockets and compute-heavy GPU particle/fluid shaders were deferred until the core 117-lab catalog was complete.
- **Issues Caused:**
  - Flagship visual demos (molecular orbitals, fluid turbulence, N-body gravity, electromagnetic fields) don't showcase next-gen GPU performance compared to top WebGPU showcases.
  - Remote lab partners or live classroom demos cannot co-control dials together on one shared bench.
- **Fixes Required:**
  1. Upgrade selected visually intensive labs (molecular dynamics, optics raytracing, fluid/thermal convection) with GPU-accelerated shaders (`WebGPU` with automatic `WebGL 2` fallback).
  2. Add an optional live room mode (`Co-Lab` WebSocket/SSE channel synced cleanly by room token) where a teacher or lab partner joins read-only or shared-control mode.
- **Benefits:**
  - Creates viral showcase demos for social media, institutions, and product differentiation.
- **Effects & Risks to Manage:**
  - **Risk:** Safari/older browser `WebGPU` gaps — always detect `navigator.gpu` and fall back gracefully to `WebGL 2`. Never ship WebGPU-only hard dependencies.

---

## 4. Recommended Implementation Order

| Phase | Target Changes | Primary Outcome |
| :--- | :--- | :--- |
| **Phase 1 (Immediate — P0)** | Change 1 (Unlock 10 Starter Labs for Guests) + Change 2 (Forward `extraContext` + Socratic AI) | Stops login-wall bounce; makes OpenLabs AI visibly smarter inside labs. |
| **Phase 2 (Short-Term — P1)** | Change 3 (`SchoolLabShell` + Real Practical PDFs) + Change 5 (Teacher Submissions Dashboard) | Makes Scholar Pass PDFs indispensable for students and unlocks school adoption. |
| **Phase 3 (Mid-Term — P1/P2)** | Change 4 (Tactile Top-20 Benches) + Change 6 (Saved Runs) + Change 7 (Mobile + PWA) | Beats OLabs/PhET on interactivity + mobile UX; closes retention leaks. |
| **Phase 4 (Scale — P2)** | Change 5b (LTI 1.3 AGS) + Change 8 (WebGPU + Co-Lab Rooms) | Institutional university/district contracts and next-gen flagship demos. |

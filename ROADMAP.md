# OpenLabs — Future Work & Feature Roadmap 🚀

This document outlines the product growth roadmap, user retention mechanics, interactive laboratory expansions, AI capabilities, educator tooling, and architectural milestones for **OpenLabs** (`openlabs.org.in`).

---

## Table of Contents

1. [User Retention, Daily Habit & Re-Engagement Engine (Top Priority)](#1-user-retention-daily-habit--re-engagement-engine-top-priority-)
2. [Interactive Science & Math Labs](#2-interactive-science--math-labs-)
3. [AI & Intelligent Tutoring Systems](#3-ai--intelligent-tutoring-systems-)
4. [Real-Time Collaboration & Multiplayer Labs](#4-real-time-collaboration--multiplayer-labs-)
5. [Educator & Classroom Platform (OpenLabs for Schools)](#5-educator--classroom-platform-openlabs-for-schools-)
6. [Student Digital Lab Notebook & Analytics](#6-student-digital-lab-notebook--analytics-)
7. [Administration & Operations Cockpit](#7-administration--operations-cockpit-)
8. [Mobile, PWA & Offline Simulation Engine](#8-mobile-pwa--offline-simulation-engine-)

---

## 1. User Retention, Daily Habit & Re-Engagement Engine (Top Priority) 🔁

### A. 📧 Automated Re-Engagement Triggers (External Hooks)
- **Daily Challenge & Streak-Saver Emails (Cron-Triggered)**:
  - Automated cron check for users with active streaks (e.g. $\ge 2$ days) who have not logged in by 6:00 PM:
    > *"🔥 Don't lose your 4-day streak! Today's 60-second Physics challenge is waiting for you."*
  - Single-click magic link into the active challenge with zero friction.
- **Weekly Sunday Progress Digest Email**:
  - Automated Sunday morning performance summary delivered to registered students:
    - *XP earned this week* and streak milestones reached.
    - *Current Leaderboard Rank* (e.g. *"You're ranked #12 in Physics — just 40 XP behind #10!"*).
    - *Curated Next Step*: Suggests the next lab in their active curriculum track.
- **Web Push Notifications (Optional Browser Opt-In)**:
  - Lightweight browser push notifications at 9:00 AM when the fresh daily challenge drops.

### B. 🗺️ Guided "Curriculum Tracks" & Skill Trees (Progression Hook) [SHIPPED ✅]
Transform the platform from an unstructured catalog of 94 separate labs into a guided mastery journey:
- **Structured Learning Tracks with Progress Bars**:
  - Live at [`/tracks`](/tracks) with sequenced step milestones, live percentage progress tracking, and interactive circular node timelines across Physics, Chemistry, Biology, Computer Science, and Mathematics.
- **"Next Experiment" Recommended Pathway**:
  - Integrated `<NextLabModal />` post-lab continuation flow celebrating earned XP and providing a 1-click continuation link to the next experiment in the active curriculum sequence.

### C. ⏱️ 60-Second "Daily Science Puzzle" on the Homepage & Dashboard
- Eliminate the friction of loading a heavy 3D canvas simulation just to complete a daily challenge.
- **Embedded Homepage Mini-Puzzle**:
  - A fast, 60-second interactive question or parameter slider puzzle on the homepage and student profile dashboard.
  - Instant daily XP reward that keeps the streak alive in 30 seconds over a morning commute.

### D. 💾 "My Saved Lab Workspaces" (The IKEA Investment Effect)
- Enable students to save their customized simulation states:
  - Custom AC/DC circuit configurations in Ohm's Law.
  - Multi-gate digital logic circuits.
  - Multi-variable mathematical function plots and differential direction fields.
- Stored under **"My Saved Labs"** on the student profile, giving users a tangible reason to return and continue building on their previous work.

### E. 🥊 "Challenge a Friend" Social Viral Loop
- After completing any challenge or setting a high score in a lab simulation:
  - **"Challenge a Classmate"** button creates a custom shareable link:
    > *"I solved the Hooke's Law spring balance in 32 seconds with 99.4% accuracy. Can you beat my time? [Play Challenge]"*
  - Generates organic peer-to-peer competition loops and word-of-mouth student acquisition.

### F. 🏆 Weekly Reset Leaderboard & Season Podium
- Shift from an intimidating, static all-time leaderboard to an engaging, dynamic competition:
  - **Weekly Reset Leaderboard (Resets every Sunday at midnight)**:
    - Gives every student a fresh, equal chance to climb the leaderboard every week.
    - Live countdown banner: *"⏳ 2 days left in this week's season — You are 30 XP away from the Podium!"*
    - Top 3 students of the week receive permanent profile trophy badges.

---

## 2. Interactive Science & Math Labs 🔬

### A. Advanced Physics, Quantum & Astrophysics
- **Ohm's Law & Circuit Analysis Simulator [SHIPPED & EXPANDED ✅]**:
  - Live at [`/labs/physics/ohmslaw`](/labs/physics/ohmslaw) and [`/physics/ohmslaw`](/physics/ohmslaw).
  - Nodal matrix solver for DC/AC circuits, animated electron flow, V-I parametric sweep analyzer, real-time oscilloscope overlay, explicit battery polarity (+/-), and draggable multimeter probe leads (+ Red V and - Black COM) with metallic needles, colored grips, guide wires, and node auto-snapping.
- **Special & General Relativity Simulator [SHIPPED ✅]**:
  - Live at [`/labs/physics/general-relativity`](/labs/physics/general-relativity) and [`/physics/general-relativity`](/physics/general-relativity).
  - 5 simulation modes: 3D Spacetime Curvature & Geodesic Orbits (with Kerr ergosphere & frame dragging), Ray-Traced Gravitational Lensing & Shadow, Gravitational Time Dilation & GPS Synchronization (+38.7 µs/day), Visible Spectrum Redshift Spectrometer & Minkowski Twin Paradox calculator, and Binary Black Hole Gravitational Waves (LIGO inspiral chirp audio synthesizer) with Penrose-Carter conformal diagrams.
  - Metric Tensor ($g_{\mu\nu}$) Inspector displaying live 4x4 metric components, Kretschmann curvature scalar ($K = 48G^2M^2/(c^4r^6)$), and Christoffel symbols.
  - 5 Structured Historical & Relativistic Guided Investigations (Mercury Perihelion Precession 1915, Eddington Solar Eclipse 1919, GPS Relativistic Synthesis, Kerr Ergosphere & Penrose Process 1969, and Spaghettification Thresholds).
  - Full-screen 6-chapter Theory Handbook modal covering mathematical physics derivations, history, and tensor calculus.
- **Quantum Double-Slit & Wave-Particle Duality**:
  - Single-particle (photons/electrons) stochastic emitter with accumulation of interference fringes.
  - Measurement detector interaction simulating quantum state collapse (Copenhagen vs. Many-Worlds representation).
  - Multi-stage linear and circular polarization filters with Malus's Law ($I = I_0 \cos^2\theta$).
- **N-Body Orbital Mechanics & Rocketry Sandbox**:
  - Gravitational multi-body planetary orbits (Keplerian motion & Runge-Kutta integration).
  - Lagrange points ($L_1$ to $L_5$) stability analysis and zero-velocity curves.
  - Hohmann transfer orbit planning, patched conics approximation, and rocket stage $\Delta v$ propellant budgets.
- **Doppler Effect & Shockwave Simulator**:
  - Moving acoustic/optical source with wavefront compression.
  - Supersonic Mach cone formation ($M = v_s / v > 1$) and sonic boom propagation.
  - Live synthesized audio tone demonstrating frequency shift ($f' = f \frac{v \pm v_o}{v \mp v_s}$).

### B. Chemistry & Molecular Dynamics
- **Acid-Base & Redox Titration Laboratory [SHIPPED & HARDENED ✅]**:
  - Live at [`/labs/chemistry/titration`](/labs/chemistry/titration) and [`/chemistry/titration`](/chemistry/titration).
  - Stoichiometric equivalence point detection, calibrated phenolphthalein pink endpoint ($V \ge V_{eq}$) and excess-base magenta transition, Henderson-Hasselbalch buffer calculations, and practice challenges.
- **Chemical Elements Periodic Table & Guided Activities [SHIPPED & EXPANDED ✅]**:
  - Live at [`/labs/chemistry/periodictable`](/labs/chemistry/periodictable) and [`/chemistry/periodictable`](/chemistry/periodictable).
  - Complete 118-element periodic matrix, family filtering, 3D atomic orbital links, and newly added **Student Guided Activities** with Pre-Lab conceptual check questions, comparative two-element trends analyzer (electronegativity difference $\Delta EN$, bonding predictions, shell shielding), and Post-Lab mastery evaluations.
- **Water Quality Analysis & Laboratory Equipment Guide [SHIPPED & EXPANDED ✅]**:
  - Live at [`/labs/chemistry/water-quality`](/labs/chemistry/water-quality) and [`/chemistry/water-quality`](/chemistry/water-quality).
  - Multi-parameter water quality simulation (pH, turbidity, DO, TDS, nitrates, heavy metals) with WHO potability comparisons, WQI index computation, and newly added **Step-by-Step Equipment & Laboratory Protocol Guides** covering Van Dorn water samplers, combination glass electrodes, nephelometric turbidimeters, optical LDO sensors, 4-electrode conductivity cells, and spectrophotometers.
- **Chemical Kinetics & Reaction Rates Studio**:
  - Maxwell-Boltzmann energy distribution curves with adjustable temperature.
  - Activation energy ($E_a$) threshold modification via heterogeneous and homogeneous catalysts.
  - Real-time concentration vs. time differential rate law graphs ($r = k[A]^m[B]^n$).
- **Gas Laws & Kinetic Molecular Theory**:
  - Microscopic particle collision sandbox (Ideal Gas Law $PV = nRT$).
  - Maxwell-Boltzmann speed distributions under varying molar mass and volume.
  - Real gas non-ideality simulation using Van der Waals equations ($[P + a(n/V)^2][V - nb] = nRT$).
- **Organic Chemistry Reaction Mechanism Builder**:
  - Curved-arrow electron-pushing notation editor for nucleophilic substitutions ($S_N1$, $S_N2$) and eliminations ($E1$, $E2$).
  - Energy profile reaction coordinate diagrams with transition state geometries.

### C. Biology & Biotechnology
- **Cellular Biology Visualizer - Plant & Animal Cells [SHIPPED & HARDENED ✅]**:
  - Live at [`/labs/biology/cell/animal`](/labs/biology/cell/animal) and [`/labs/biology/cell/plant`](/labs/biology/cell/plant).
  - High-focus, distraction-free 3D cellular cytology with organelle inspection, quiz mode, cross-section slicing, and removal of background starfield disorientations.
- **3D Human Anatomy & Organ Systems Exploration [SHIPPED & EXPANDED ✅]**:
  - Live at [/labs/biology/human](/labs/biology/human) and [/biology/human](/biology/human).
  - High-resolution 3D human and skeleton anatomical exploration with interactive 3D pulsing organ pins, coordinate-based raycasting, top organ directory filter bar, and detailed anatomical facts across Brain, Heart, Lungs, Liver, Stomach, Kidneys, Intestines, and Bladder.
- **Mitosis, Meiosis & Microscopic Cell Division Studio [SHIPPED ✅]**:
  - Live at [`/labs/biology/mitosis-meiosis`](/labs/biology/mitosis-meiosis) and [`/biology/mitosis-meiosis`](/biology/mitosis-meiosis). Somatic mitosis with sister chromatid disjunction, meiotic Prophase I synapsis with reciprocal non-sister chromatid chiasmata crossing-over, Metaphase I independent assortment with pole flips, and an interactive 4-gamete inspector detailing ploidy and parental vs recombinant genotypes.
- **Enzyme Kinetics & Michaelis-Menten Model**:
  - Substrate-enzyme active site binding dynamics.
  - Real-time Lineweaver-Burk double reciprocal plots ($1/V$ vs. $1/[S]$).
  - Competitive, non-competitive, and uncompetitive enzyme inhibitor kinetics.
- **DNA Gel Electrophoresis & Restriction Mapping**:
  - Agarose gel matrix simulation with electric field DNA fragment migration ($\mu = q/f$).
  - Restriction endonuclease digestion (EcoRI, BamHI, HindIII) and base pair ladder sizing.
- **Ecological Food Web & Population Dynamics**:
  - Multi-species predator-prey trophic cascades with Lotka-Volterra differential models.
  - Carrying capacity limits, invasive species perturbations, and biodiversity resilience metrics.

### D. Computer Science & Discrete Mathematics
- **Network Packet Switching Simulation & Lifecycle Stepper [SHIPPED & EXPANDED ✅]**:
  - Live at [/labs/computer-science/networking/packet-switching](/labs/computer-science/networking/packet-switching) and [/computer-science/networking/packet-switching](/computer-science/networking/packet-switching).
  - Dynamic store-and-forward packet mesh with node outage toggles, congestion loss sliders, live IPv4/TCP packet header inspector, and interactive 4-step lifecycle guide (Message Fragmentation, Independent Routing, Queueing & Loss, Destination Reassembly).
- **Network Topology Builder & Multi-System Traffic Simulator [SHIPPED & EXPANDED ✅]**:
  - Live at [/labs/computer-science/networking/topology-builder](/labs/computer-science/networking/topology-builder) and [/computer-science/networking/topology-builder](/computer-science/networking/topology-builder).
  - Drag-and-drop network topology designer (Star, Ring, Bus, Mesh) with multi-system Broadcast simulation and custom Point-to-Point (P2P) BFS routing between any selected host pair.
- **OSI 7-Layer Model Interactive Simulator [SHIPPED & HARDENED ✅]**:
  - Live at [/labs/computer-science/networking/osi-model](/labs/computer-science/networking/osi-model) and [/computer-science/networking/osi-model](/computer-science/networking/osi-model).
  - 7-layer data encapsulation and decapsulation simulator, protocol-specific flow analysis (TCP vs UDP), and interactive modal inspection across Application, Presentation, Session, Transport, Network, Data Link, and Physical layers.
- **Pathfinding & Graph Algorithms Studio [SHIPPED ✅]**:
  - Live at [`/labs/computer-science/dsa/pathfinding-astar`](/labs/computer-science/dsa/pathfinding-astar) and [`/computer-science/dsa/pathfinding-astar`](/computer-science/dsa/pathfinding-astar). Interactive grid with obstacle drawing, step-by-step visualizations and time/space complexity analysis for $A^*$ Search (Euclidean, Manhattan, Chebyshev heuristics), Dijkstra's, BFS, and DFS.
- **Neural Network & Deep Learning from Scratch [SHIPPED ✅]**:
  - Live at [`/labs/computer-science/ai-problem/neural-network`](/labs/computer-science/ai-problem/neural-network) and [`/computer-science/ai-problem/neural-network`](/computer-science/ai-problem/neural-network). Multi-layer perceptron training, activation function toggles, forward propagation signal flow, and backpropagation gradient descent weight updates on 2D decision boundary datasets.
- **Git Version Control & DAG Graph Simulator [SHIPPED ✅]**:
  - Live at [`/labs/computer-science/git-simulator`](/labs/computer-science/git-simulator) and [`/computer-science/git-simulator`](/computer-science/git-simulator).
  - Complete in-memory Git engine supporting branch creation, checkout/switch, fast-forward & 3-way merge with conflict markers (`<<<<<<< HEAD`), rebase, cherry-pick, stash, revert, reset (`--soft`, `--mixed`, `--hard`), tags, diff, log, and virtual file operations (`touch`, `echo`, `cat`, `rm`, `edit`).
  - Interactive SVG Directed Acyclic Graph (DAG) commit visualizer with cubic Bezier curves, dynamic branch lanes, moving HEAD pointer, zoom/pan controls, and commit inspection modal (40-char SHA, tree entries, parent pointers, unified diffs).
  - 3-Zone pipeline (Working Tree ➔ Staging Area ➔ Local Repository) with 1-click stage, unstage, and file editor modal.
  - Live `.git` internal object database explorer (Blobs, Trees, Commits, Refs).
  - 10 guided progressive missions with automated repository state validation.
  - 6 preset sandboxes (Clean, Feature Branch, Merge Conflict, Detached HEAD, Rebase, Stash) and authentic terminal with Tab autocomplete.
- **CPU Scheduling & Memory Management Visualizer**:
  - Interactive Gantt chart simulator for FCFS, SJF, SRTF, Round Robin (time quantum tuning), and Multilevel Feedback Queues.
  - Virtual memory page replacement algorithms (FIFO, LRU, Optimal, Clock/Second-Chance) with page fault counters.

### E. Advanced Mathematics
- **Interactive Fourier Transform & Harmonics Synthesizer**:
  - Decomposition of complex continuous waveforms, square waves, and freehand drawings into Fourier series harmonics ($a_n, b_n$).
  - Fast Fourier Transform (FFT) spectrogram with real-time frequency-domain audio synthesizer.
- **Monte Carlo Probability & Statistical Physics**:
  - Buffon's Needle simulation for estimating $\pi$.
  - Galton Board (Quincunx) normal distribution central limit theorem convergence.
  - 2D Ising Model ferromagnetism phase transitions and Monte Carlo Metropolis-Hastings sampling.

---

## 3. AI & Intelligent Tutoring Systems 🤖

- **Interactive AI Voice Lab Partner (Web Speech API)**:
  - Hands-free conversational voice tutor embedded directly into simulation toolbars.
  - Guides students step-by-step through experimental procedures without requiring typing.
- **Automated Academic Lab Report Generator**:
  - Captures simulation snapshots, sensor data tables, and user notes.
  - Generates structured academic lab reports (Abstract, Hypothesis, Mathematical Model, Data Tables, Error Analysis, Conclusion).
  - Single-click export to PDF, LaTeX, and Markdown.
- **Socratic Simulation Diagnostics & Troubleshooting AI**:
  - Detects physical anomaly states (short circuits, blown components, divergent ODE integrators).
  - Provides hints using Socratic questioning rather than immediately revealing solutions.

---

## 4. Real-Time Collaboration & Multiplayer Labs 👥

- **Co-Op Virtual Lab Rooms (WebRTC / WebSockets)**:
  - Multi-user rooms accessible via 6-digit room codes or shareable URLs.
  - Synchronized component placement, shared cursors, and real-time sensor sharing across lab partners.
- **Head-to-Head Daily Challenge Arena**:
  - Timed 1v1 competitive matchmaking.
  - Students race to adjust experimental variables to achieve the challenge target first, earning bonus XP.

---

## 5. Educator & Classroom Platform (OpenLabs for Schools) 🏫

- **Teacher Portal & Class Code System**:
  - Create and manage classes (e.g., *"Physics AP - Period 2"*).
  - Generate shareable class invite codes for student onboarding.
- **Custom Lab Assignments & Parameter Presets**:
  - Assign specific experiments with locked initial parameters or hidden components.
  - Set submission deadlines and minimum XP/accuracy thresholds.
- **Class Analytics & Gradebook Dashboard**:
  - Real-time heatmaps of student lab completions, time-on-task, and daily challenge accuracy.
  - Export class grades and participation records to CSV and Google Classroom.

---

## 6. Student Digital Lab Notebook & Analytics 📝

- **Floating In-Lab Notebook & Data Logger**:
  - Dockable markdown notepad within every interactive simulation.
  - Live data point recording directly from meters, sensors, and probes.
  - Built-in linear, polynomial, and exponential regression curve fitting ($R^2$ calculation).
  - One-click export to Excel / Google Sheets CSV.
- **Verifiable Subject Mastery Certificates**:
  - Dynamically generated SVG/PDF completion diplomas upon reaching Level 10 or completing all experiments within a subject.
  - Public verification URL (`/certificate/[id]`) for college applications and resumes.
- **Interactive Formative Quizzes**:
  - 3-question conceptual check at the conclusion of each lab to validate understanding and award bonus XP.

---

## 7. Administration & Operations Cockpit ⚡

- **Daily Challenge Operations Hub (`/admin/challenges`)**:
  - Inspect current active daily challenges across all 94 registered labs.
  - Trigger manual AI regeneration or adjust target tolerance parameters.
- **Audit & Moderation Activity Log (`/admin/audit-logs`)**:
  - Immutable timeline of administrative and moderator actions (role updates, feedback triage, blog publishing, deletions).
- **SEO & Readability Live Scorer for Editorial Suite**:
  - Real-time Flesch-Kincaid readability scoring and Google SERP snippet preview inside `/admin/blogs/create`.

---

## 8. Mobile, PWA & Offline Simulation Engine 📱

- **Progressive Web App (PWA) Offline Mode**:
  - Service Worker caching of Three.js engines, Canvas scripts, and mathematics parsers.
  - Full simulation execution without requiring active internet connectivity.
- **Native Touch & Mobile Gestures**:
  - Multi-touch pinch-to-zoom for 3D molecular structures and circuit board panning.
  - Haptic feedback on physical component snaps and switch toggles.

---

## 9. Technical SEO & Schema.org Architecture [SHIPPED ✅] 🌐

- **Compliant EducationalOrganization & Catalog Schema (`app/layout.tsx`) [SHIPPED ✅]**:
  - Replaced naked course offers on `EducationalOrganization` with Schema.org compliant `hasOfferCatalog` -> `OfferCatalog` -> `itemListElement` -> `Offer` (with `itemOffered: Course`), eliminating 330 markup errors.
- **Unauthenticated Sitemap Route Reachability (`middleware.ts`, `Navbar.tsx`) [SHIPPED ✅]**:
  - Added `/leaderboard` to `publicPaths` in `middleware.ts`, ensuring crawlers receive HTTP 200 rather than 307 temporary redirects.
  - Placed `/leaderboard` unconditionally in top-level navigation, providing 100+ inbound crawl links across all site pages.
- **Reciprocal Subtopic & Sibling Cross-Linking [SHIPPED ✅]**:
  - Wired reciprocal sibling links across Genetics (`components/STEMExperimentLanding.tsx`), Computer Science standalone modules (`blockchain`, `data-analyzer`, `data-science`, `git-simulator`), and subtopic discovery hubs (`SubtopicHubLayout.tsx`).
- **Automated Technical SEO Regression Suite (`scripts/seo-regression-test.cjs`) [SHIPPED ✅]**:
  - 48 automated test assertions in CI validating route policy, 3-layer lab exclusion shield, sitemap purity, blog static generation, Schema.org validity, and canonical URL invariants.

---

## 10. Multi-Network Advertising & Lab Route Isolation [SHIPPED ✅] 💰

- **Google AdSense & Adsterra Dual Network Integration [SHIPPED ✅]**:
  - Integrated Google AdSense display advertising (`ca-pub-4121707034074280`) and Adsterra anti-adblock popunder (`08e6dbca5d9532e90ba54ed38592f7b0.js`) with centralized smartlink configuration (`app/lib/ads.ts`).
- **Interactive Simulation & Admin Hard-Isolation [SHIPPED ✅]**:
  - Multi-layer guard (`GoogleAdSense.tsx`, `AdsterraPopunder.tsx`, `app/globals.css`) guarantees 0 popunders, 0 ad overlays, and suppressed `window.open` ad invocations on all `/labs/*` and `/admin/*` views.
- **Adblocker Telemetry Filtering [SHIPPED ✅]**:
  - Suppressed ad-blocker network rejections from polluting telemetry dashboards in `OpenLabsTracker.tsx`.

---

## 11. Automated Error Triage & Platform Resilience Overhaul [SHIPPED ✅] 🛡️

- **Adblocker False-Positive Resource Filtering [SHIPPED ✅]**:
  - Eliminated false-positive error tracking for rotated Adsterra secondary domains (`portalfluently.com/sfp.js`) across `OpenLabsTracker.tsx`, `app/lib/ads.ts`, `AdsterraPopunder.tsx`, `GoogleAdSense.tsx`, and `app/globals.css`.
- **Expected Authentication Status Filtering [SHIPPED ✅]**:
  - Filtered expected client credential validation codes (400, 401 invalid credentials, 403 unverified email requiring OTP, 409 user exists) on `/api/auth/login` and `/api/auth/signup` from error reporting in `OpenLabsTracker.tsx`.
- **AI Science Tutor Web Speech Resilience & TDZ Prevention [SHIPPED ✅]**:
  - Wrapped speech recognition callbacks in `sendMessageWithTextRef` and relocated early returns in `OpenLabsAI.tsx`, resolving `ReferenceError: Cannot access 'es' before initialization`.
- **Unhandled Rejection Extension & Ad Filtering [SHIPPED ✅]**:
  - Suppressed unhandled promise rejections originating from third-party browser extensions (`chrome-extension://`) and ad networks in `OpenLabsTracker.tsx`.
- **Edge URL Normalization & Typo Auto-Recovery [SHIPPED ✅]**:
  - Implemented 308 permanent redirect canonicalization in `middleware.ts` for uppercase URLs, encoded whitespace (`%20`), common route typos (`conputer-science`, `al-problem`, `forward-backwardrnn`), truncated URLs, and `/labs/<subject>` hub redirects.
- **Scanner Probe Suppression in 404 Logging [SHIPPED ✅]**:
  - Suppressed automated crawler vulnerability probe tracking (`.php`, `wp-`, `.env`, `.git`) in `app/not-found.tsx`.

---

## 12. Serverless Function & Fluid Compute Cost Governance [SHIPPED ✅] ⚡

- **Vercel Analytics Quota Isolation [SHIPPED ✅]**:
  - Deprecated `@vercel/analytics` and `@vercel/speed-insights` wrappers in `AppAnalytics.tsx` to prevent hard quota caps on Vercel tiers. Retained 100% full-fidelity telemetry through Google Analytics 4 and Microsoft Clarity.
- **Authentication Network Deduplication & Session Caching [SHIPPED ✅]**:
  - Added 60s session verification caching across public transitions in `AuthProvider.tsx`.
  - Migrated `ClarityTrackerObserver.tsx`, `OpenLabsAILoader.tsx`, and `OpenLabsAI.tsx` to consume the `useAuth()` context directly instead of launching duplicate `/api/auth/me` network requests on each route change.
  - Removed redundant `/api/auth/me` pre-flight calls in `useXP.ts` and `useDailyChallenge.ts`.
- **Throttled Geolocation Writes in `/api/auth/me` [SHIPPED ✅]**:
  - Gated MongoDB `findByIdAndUpdate` for user geolocation behind a 24-hour timestamp check (`location.lastUpdated`), converting 99.9% of `/api/auth/me` requests into fast, read-only queries and slashing Fluid Active CPU duration from 9h 32m.
- **First-Party Telemetry Heartbeat Throttling & Web Vitals Consolidation [SHIPPED ✅]**:
  - Increased dwell heartbeat interval from 25s to 120s with an initial 30s milestone in `OpenLabsTracker.tsx`.
  - Consolidated standalone FCP, LCP, CLS, and INP beacons into the unified `PageView.webVitals` payload, cutting telemetry invocations by ~80%.
- **Comprehensive Edge CDN ISR Caching [SHIPPED ✅]**:
  - Configured `export const revalidate = 86400;` (and `generateStaticParams()` for all 118 periodic table elements) across 100% of public educational routes: all 5 discipline hubs, all 98 individual STEM experiment landing pages (`/<subject>/<slug>`), all 118 element atom detail pages, all 10 subtopic discovery hubs, curriculum tracks (`/tracks`), the `/leaderboard` shell (`revalidate = 3600`), info pages (`/about`, `/contact`), and text manifests (`/llms.txt`, `/llms-full.txt`), serving public visitor and crawler traffic directly from Vercel Edge CDN with zero serverless function invocations.

---

## 13. Multi-Cloud & Render Deployment OAuth Resilience [SHIPPED ✅] 🌐

- **Reverse-Proxy Origin Detection & NEXTAUTH_URL Auto-Fallback [SHIPPED ✅]**:
  - Enabled `AUTH_TRUST_HOST=true` and dynamic `NEXTAUTH_URL` fallbacks (`RENDER_EXTERNAL_URL`, `WEBSITE_URL`, `NEXT_PUBLIC_SITE_URL`) in `options.ts` and `[...nextauth]/route.ts`, preventing OAuth origin mismatch and localhost redirection bugs when deployed on Render, Docker, or alternative cloud runtimes.
- **Localhost Redirection Sanitization [SHIPPED ✅]**:
  - Sanitized NextAuth redirect callbacks in `options.ts` and `app/api/auth/nextauth/sync/route.ts` to preserve relative paths and rewrite any incoming localhost targets to the active live origin, preventing users from being redirected to localhost after signing in via Google.
- **Dynamic Cross-Environment Cookie Domain Resolution [SHIPPED ✅]**:
  - Implemented `getAuthCookieDomain(req)` to assign wildcard `.openlabs.org.in` cookies strictly when operating on `openlabs.org.in` and host-only cookies on Render (`*.onrender.com`) and localhost, eliminating browser cookie drop errors.

---

## 14. Geolocation Architecture & Multi-Cloud Ingestion Resilience [SHIPPED ✅] 🌍

- **Immediate Location Resolution for Unlocated Users [SHIPPED ✅]**:
  - Refined `/api/auth/me` throttling so the 24-hour write gate applies strictly to users who already possess a valid saved location; newly registered users and accounts with missing or "Unknown" locations update immediately upon their next session.
- **Full OAuth Location & Login History Telemetry Parity [SHIPPED ✅]**:
  - Added complete geolocation resolution and `loginHistory` recording to `/api/auth/nextauth/sync`, ensuring Google, GitHub, and Azure OAuth signups and logins persist client location and audit logs identically to password authentication.
- **Multi-Proxy CDN Header Recognition & Resilient IP Lookup Fallback [SHIPPED ✅]**:
  - Implemented `resolveGeoLocation(req)` with support for Cloudflare (`cf-ipcountry`), Vercel (`x-vercel-ip-country`), AWS CloudFront (`cloudfront-viewer-country`), and standard proxy headers, alongside an asynchronous public IP lookup fallback (`ipwho.is` with a strict 1500ms timeout) for Render, Docker, and direct origin deployments.
- **Safe Schema Timestamp Defaults [SHIPPED ✅]**:
  - Updated `User.location.lastUpdated` default in `User.js` to `null` so unpopulated location records never falsely appear recently updated.

---

## 15. Comprehensive Adsterra Multi-Format Monetization Architecture [SHIPPED ✅] 💰

- **Full Multi-Unit Adsterra Monetization Suite Integration [SHIPPED ✅]**:
  - Activated verified ad tags across `openlabs.org.in`: Popunder_1 (`abscloud.org/1/08e6dbca5d9532e90ba54ed38592f7b0`), Smartlink_1 (`araplhn.org/4/c81181fb15ae3c289e31602fa7849d41`), 4-tile Native Recommendation Banner (`bauval.org/21/8eb9029bb810ce5acaa5919fc62e556a`), and 6 IFrame Sync Display Units (160x300, 160x600, 300x250, 320x50, 468x60, 728x90) in `app/lib/ads.ts` (SocialBar_1 `31451685` decommissioned).
- **Isolated Iframe Display & Native Banner Components [SHIPPED ✅]**:
  - Engineered `<AdBanner />` to encapsulate synchronous iframe sync ad tags inside isolated iframe contexts (`doc.open()`, `doc.write()`, `doc.close()`), eliminating `document.write` React warnings and preventing `atOptions` global variable collisions.
  - Implemented automatic viewport responsiveness (`responsive-leaderboard` dynamically selects 728x90 on desktop, 468x60 on tablet, and 320x50 on mobile).
  - Built `<AdsterraNativeBanner />` for clean dynamic injection of the 4-tile recommendations widget.
- **Defensive Multi-Layer Exclusion Hardening [SHIPPED ✅]**:
  - Extended route-level exclusions (`isAdExcludedRoute()`), `AdsterraPopunder.tsx` (window.open interceptor & MutationObserver), `GoogleAdSense.tsx`, and CSS suppression in `app/globals.css` to comprehensively purge `bauval.org`, `abscloud.org`, `araplhn.org`, and native recommendation containers on all `/labs/*`, `/admin/*`, `/login`, and `/signup` routes.
- **Telemetry False-Positive Filtering Parity [SHIPPED ✅]**:
  - Shielded `OpenLabsTracker.tsx` from adblocker resource blocks and unhandled rejections involving `bauval`, `abscloud`, and `araplhn`.

---

## 16. Google AdSense Approval Compliance & Legal Governance [SHIPPED ✅] ⚖️

- **Comprehensive Privacy Policy (`/privacy`) [SHIPPED ✅]**:
  - Deployed public, fully-indexed Privacy Policy with mandatory Google AdSense and DoubleClick DART advertising cookie disclosures.
  - Included direct consumer opt-out mechanisms linking to `adssettings.google.com` and Network Advertising Initiative (`aboutads.info`).
  - Implemented international regulatory clauses covering GDPR (Articles 15-21), California Consumer Privacy Act (CCPA), student data protection, telemetry governance, and children's privacy.
- **Terms of Service & Simulation Disclaimers (`/terms`) [SHIPPED ✅]**:
  - Authored comprehensive platform terms detailing theoretical STEM simulation disclaimers (continuous mathematical modeling vs physical hazard protocols).
  - Defined acceptable use, account governance, intellectual property fair-use rights, and limitation of liability.
- **Global Navigation & Footer Integration [SHIPPED ✅]**:
  - Embedded `/privacy` and `/terms` links in `Footer.tsx` within both the platform links column and the responsive bottom legal bar.
- **Route Policy & Middleware Crawler Accessibility [SHIPPED ✅]**:
  - Registered `/privacy` and `/terms` into `CORE_PUBLIC_PAGES` (`app/lib/seoRoutePolicy.ts`), allowed prefixes in `app/robots.ts`, and `publicPaths` in `middleware.ts`.
  - Guaranteed 100% unhindered, unauthenticated HTTP 200 responses to search engine bots, Google AdSense verification crawlers, and human visitors.

---

## 17. Admin Monetization Control Console & Zero-Ad Panel Shield [SHIPPED ✅] 🛡️

- **Guaranteed 0-Ad Admin Console Isolation [SHIPPED ✅]**:
  - Removed all hardcoded static ad script tags from root layout `<head>`, eliminating ad injection on admin routes (`/admin/*`), admin subdomains (`admin.*`), and login/signup views.
  - Reinforced multi-layered defenses: `body[data-is-admin="true"]` CSS suppression in `app/globals.css`, dynamic script detachment, DOM mutation observer, and `window.open` ad neutralization.
- **Centralized Admin Monetization Console (`/admin/ads`) [SHIPPED ✅]**:
  - Engineered an administrative control console accessible from `AdminNavbar` and overview dashboard.
  - Interactive Global Master Kill Switch to instantly enable/disable all ads site-wide with 1 click.
  - Timed Pause / Snooze scheduler with preset quick-durations (15m, 30m, 1h, 6h, 12h, 24h, 3d, 7d) or custom inputs, featuring live countdown timers and automatic resumption.
  - Granular toggles for Google AdSense Auto Ads, Adsterra Popunder, and Adsterra Display & Native Banners.
- **Dynamic Script Controller & State Architecture [SHIPPED ✅]**:
  - Built `AdController.tsx` client wrapper providing `useAdSettings()` hook, polling `/api/ads/status` with 5s edge caching, and mounting ad tags only on eligible public routes.
  - Persisted ad states in MongoDB via `AdSettings.ts` model, protected by RBAC endpoint `/api/admin/ads`.


---

## 11. Institutional Integration Platform & Security Hardening [SHIPPED ✅] 🛡️🏛️

- **Core Application Security Hardening [SHIPPED ✅]**:
  - Eliminated hardcoded JWT secret fallback string; enforced mandatory `JWT_SECRET` or `NEXTAUTH_SECRET` in production.
  - Implemented cryptographic HMAC-SHA256 signature verification in Next.js Edge runtime middleware (`middleware.ts`) using native Web Crypto API with strict HS256 algorithm enforcement.
  - Implemented server-side session and RBAC verification helper (`app/lib/auth/verifySession.ts`) with live database role verification (`verifyAdminAccessWithDb`) for high-sensitivity operations.
  - Hardened cookie flags site-wide (`httpOnly: true`, `sameSite: "lax"`, `secure: isProd`) via `getAuthCookieOptions()`.
- **Institutional Organization & API Key Models (`app/models/*`) [SHIPPED ✅]**:
  - Created `Organization.ts` modeling multi-tier plans (pilot, institutional, enterprise), licensing timeframes (`validUntil`), permitted subjects, and iframe origin allow-lists (`allowedOrigins`).
  - Created `OrganizationMember.ts` linking user accounts to institutions without mutating the core `User` schema.
  - Created `ApiKey.ts` generating cryptographically random `ol_live_<secret>` keys, storing only SHA-256 hashes, with scope authorization and usage counters.
- **Integration Engine & Access Control (`app/lib/integrations/*`) [SHIPPED ✅]**:
  - Authenticates partner requests, validates scopes (`labs:read`, `embed:create`, `usage:read`, `organizations:read`), and enforces lab licensing policies including wildcards (`*`, `physics/*`).
  - Token-bucket sliding window rate limiter enforcing requests-per-minute limits with standard `X-RateLimit-*` headers.
  - Asynchronous usage metering logging to `ApiUsage.ts` with monthly quota aggregation.
- **Versioned REST API (`/api/v1/*`) [SHIPPED ✅]**:
  - Shipped 6 production endpoints: `/health`, `/subjects`, `/labs`, `/labs/:slug`, `/usage`, and `/organizations`.
- **Institutional Embedding Infrastructure (`/embed/[labSlug]`) [SHIPPED ✅]**:
  - Dedicated simulation embed route for third-party LMS platforms (Canvas, Blackboard, Moodle).
  - Signed, short-lived (15m) embed token authorization endpoint (`POST /api/v1/embed/authorize`), preventing permanent API keys in client-side iframes.
  - Scoped Content Security Policy in `next.config.js` setting `Content-Security-Policy: frame-ancestors 'self' *` on `/embed/:path*` while preserving global `X-Frame-Options: SAMEORIGIN` across all standard discovery pages.
  - Automatic zero-ad suppression, global navigation/footer hiding, and AI tutor suppression on `/embed/*`.
- **Partner Developer Dashboard & Admin Management (`/admin/integrations`, `/api/admin/integrations/*`) [SHIPPED ✅]**:
  - Dedicated administrative management portal with real-time operational telemetry (Total Partners, Active API Keys, 30-Day Requests, 429 Rate Limit Violations, Scoped Embed Guard).
  - Organization lifecycle management (create, edit, suspend, activate, delete) with LMS iframe domain allow-lists and permitted lab scopes.
  - Secure API key generation with one-time reveal modal and copy-to-clipboard, along with instant key revocation and deletion.
- **Licensing & Billing Readiness [SHIPPED ✅]**:
  - Configurable licensing records supporting Pilot, Single-Institution, Multi-Institution SaaS, White-Label, and Custom Enterprise agreements.
  - Billing readiness tracking with manual invoicing, invoice references, and payment statuses (`trial`, `paid`, `pending`, `waived`, `overdue`).
- **Operational Controls & Audit Logging (`IntegrationEvent.ts`) [SHIPPED ✅]**:
  - Real-time audit event logging capturing partner registration, status modifications, key generation, and revocation.
  - Central admin portal summary integration displaying partner and key metrics on the executive hub (`/admin`).
- **Automated Security Regression Suite (`scripts/security-regression-test.cjs`, `yarn test:security`) [SHIPPED ✅]**:
  - 30 automated checks validating JWT generation, signature verification, algorithm substitution rejection, Web Crypto edge verification, cookie attributes, RBAC, IDOR guards, API key hashing, signed embed authorization, and partner licensing management.

---

## 18. Free Labs Forever, Scholar Pass & Razorpay Checkout [SHIPPED ✅] 💳

- **Free Interactive Labs & Scholar Pass Tiers (`app/lib/subscriptionPlans.ts`, `app/models/User.js`) [SHIPPED ✅]**:
  - Unlocked all 116+ `/labs/*` labs for free (`canAccessLab()`), repositioning paid plans (`Monthly ₹19/₹49`, `Semester ₹199`, `Annual ₹349`) as **Scholar Pass** for Zero Ads (unaffected by `/admin/ads` toggles), 50 AI Tutor queries/day, clean Practical PDFs, and Board Viva keys.
- **Razorpay Checkout, Admin Controls & 90-Day Analytics TTL (`app/api/create-order`, `app/api/verify-payment`, `app/admin/users`, `app/admin/seo-dashboard`) [SHIPPED ✅]**:
  - Implemented server-side Razorpay verification, Admin Scholar Pass filtering & Grant/Extend/Revoke controls, Feedback summary query fix, interactive SEO Knowledge Graph visualization, and 90-day TTL retention on `PageView.js` & `AnalyticsEvent.js` (keeping `ErrorLog.js` preserved).

---

## 19. School-Level Curriculum Expansion (Classes 6–12) [SHIPPED ✅] 🏫

- **Hierarchical Class 6–12 Portals (`app/classes`, `app/classes/assign`, `app/lib/schoolCurriculum.ts`, `app/lib/schoolCsCurriculum.ts`, `app/components/school/SchoolLabShell.tsx`) [SHIPPED ✅]**:
  - Mapped Classes 6–12 across Physics, Chemistry, Biology, Mathematics, and Computer Science with 17 class-adaptive studios, Printable Lab Journal PDF export, Board Viva practice, Teacher classroom link/embed builder, Grade Mastery & Parent Progress Summary cards, 17 Knowledge Graph concepts/formulas, and 17 SVG hero illustrations.

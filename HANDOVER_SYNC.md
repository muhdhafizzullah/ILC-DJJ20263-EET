# 🔄 HANDOVER & MULTI-PC SYNC — ILC DJJ20263 (Electrical & Electronic Technology)

> **Last Updated:** 2026-12-21 09:51 (+08:00)  
> **Latest Synced Commits (`18df2e4`, `9330f23`, `31b9c26`, `87c6f9e`, `8ef6a99`):** **Staff/Admin Laser & Annotate Toolkit, 3-Layer Student Class Auto-Correction, Active Classes KPI Breakdown & Topic 1 Periodic Table Fix:**
> - **Staff & Admin-Only Laser Pointer & Page Annotation Toolkit (`assets/js/app.js`, `assets/css/eet-extras.css`, `87c6f9e`, `31b9c26`):** Floating bottom-left `Laser / Annotate` launcher on all ILC content pages (non-overlapping with bottom-right AI Chatbot), strictly gated via `window.EETAuth.isStaffOrAdmin()` (zero DOM/shortcuts for students). Includes non-blocking **Laser Pointer (`L`)** with fading comet trail & click ripple, scroll-synced **Pen (`P`)** & **Highlighter (`H`)** (works over Fullscreen Figure Lightbox & touch/stylus), **Stroke Eraser (`E`)**, 5 quick colors, `S/M/L` sizes, `Undo (Ctrl+Z)`, `Hide/Show`, `Clear`, `Cursor (Esc)`, and `@media print` suppression.
> - **3-Layer Student Class Auto-Correction (`login.html`, `scripts/build_login.js`, `lecturer_dashboard.html`, `scripts/build_dashboard.js`, `google-sheets/Code.gs`, `18df2e4`):** Live auto-format on registration (`#p-reg-class`), Admin Add/Edit Student modal, and server-side `normalizeStudentClass_()` in `Code.gs` (`verify_register`, `admin_add_user`, `admin_edit_user`) using `.toUpperCase().replace(/[^A-Z0-9]/g, '')` so `dtp 2c` / `DTP-2C` / `dtp2c` always normalize to `DTP2C` (staff department `JKM PMM` preserved).
> - **Active Classes KPI Normalization & Class Breakdown (`lecturer_dashboard.html`, `scripts/build_dashboard.js`, `9330f23`):** Normalizes student class codes, excludes `suspended` accounts & `JKM`/`JKMPMM`, and renders a live class breakdown pill list (`DTP2C (14)`) directly inside the `Active Classes` KPI card.
> - **Topic 1.1 Periodic Table Callout Box Fix (`topic1.html`, `scripts/build_topic1.js`, `8ef6a99`):** Widened callout container (`x="108" y="28" width="428" height="114"`), tuned typography (`font-size="9.4"` with bold `<tspan>` labels) to eliminate text overflow into `5 B` and `13 Al`.
> - **Previous Sync (`2bea7a2`, `c4d9a62`):** **Guarded EET Chatbot + Server-Side Gemini AI (`GEMINI_API_KEY`) + Topic 1.1 Material Class Upgrade:**
> - **Guarded EET Study Assistant Chatbot (`assets/js/eet-chatbot.js` wired via `scripts/build_helpers.js`):** Floating bottom-right widget on all learning pages (auto-hidden on `login.html`, `lecturer_dashboard.html`, and active Diagnostic Tests for assessment integrity). Enforces 3-layer guardrails client + server (**Sensitive/PII Blocker & Redaction**, **Exam/Quiz Anti-Cheating Guard**, **Strict DJJ20263 Scope Filter**). Connects to server-side **Gemini AI** (`action: 'chatbot_ask'` in `Code.gs` using Script Property `GEMINI_API_KEY` under `muhdhafizzullah@pmm.edu.my`, trying `gemini-2.5-flash` with `gemini-2.0-flash` fallback) and seamlessly falls back to the built-in DJJ20263 Knowledge Base if unset/offline. Logs every interaction (PII-redacted) to Google Sheets tab **`Chatbot_Logs`**.
> - **Admin Dashboard (`lecturer_dashboard.html` via `scripts/build_dashboard.js`):** Added **Section 5: 🤖 EET Chatbot Question Logs & Guardrail Audit** (`ANSWERED_AI`, `ANSWERED`, `UNANSWERED`, `BLOCKED_SENSITIVE`, `BLOCKED_OFFTOPIC`, `BLOCKED_EXAM_GUARD`, KPI counters, search/filter, CSV export, and 3-step `GEMINI_API_KEY` setup guide); fixed `acMsg` `"Refreshing list..."` status update (`2b7fb98`); added `📅 session_code` badge in Access Codes table; added 1-click bulk assign to **`SESI II : 2026/2027`** (`7c3571a`).
> - **Topic 1.1 Material Class Upgrade (`topic1.html` via `scripts/build_topic1.js`, `841005d`):** Expanded **Conductors, Insulators & Semiconductors** with 5-column comparison table (valence electrons, band gap, resistivity/temp effect), full colour-coded **Periodic Table SVG** (highlighting Cu, Ag, Au, Al, Fe, Si, Ge, and Group 13/15 dopants), 3-panel **Energy Band Gap SVG**, and embedded **CircuitBread** YouTube explainer (`IuIIL52gmIU`), synced with `search-data.js` and `eet-chatbot.js`.
> - **Pending Action for Next Session (Apps Script under `muhdhafizzullah@pmm.edu.my`):**
>   1. Generate a free Gemini API key at `https://aistudio.google.com/apikey` using a **personal `@gmail.com` account** (note: institutional `@pmm.edu.my` Google Workspace blocks Google AI Studio with `ServiceNotAllowed`, which is normal — the API key works seamlessly inside the `@pmm.edu.my` Apps Script while keeping all student data & `Chatbot_Logs` 100% inside `muhdhafizzullah@pmm.edu.my`).
>   2. In `muhdhafizzullah@pmm.edu.my` Apps Script → **Project Settings (⚙️) → Script Properties** → Add `GEMINI_API_KEY`.
>   3. Paste latest `google-sheets/Code.gs` → **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy** (activates `Academic_Sessions`, `Chatbot_Logs`, and Gemini AI; authorise `UrlFetchApp` if prompted).
> - **Previous Sync (`eafad8f`, `7c3571a`):** **Academic Session Manager & Automatic Student Cohort Expiry (`Academic_Sessions`):**
> - **Google Apps Script (`google-sheets/Code.gs`):** Auto-creates `Academic_Sessions` tab (`session_code`, `label`, `start_date`, `end_date`, `status`, `created_at`), links `Access_Codes` (col 6 `session_code`) to sessions, enforces semester start/end expiry on both registration and student `login` (automatically revoking expired batch access while never affecting Staff/Admin), and adds Admin-only `admin_save_session` & `admin_toggle_session`. *(Redeploy `Code.gs` → New version in Apps Script to activate.)*
> - **Admin Dashboard (`lecturer_dashboard.html` via `scripts/build_dashboard.js`):** Added **📅 Academic Session & Semester Expiry Control** card + Academic Session dropdown in the Class Access Code creator (auto-fills expiry date from session end date).
> - **Client Pre-Paint Expiry (`assets/js/auth.js` & `login.html`):** Stores `sessionEndDate` on student login and automatically logs out expired student batches.
> - **Previous Sync (`734d751`, `3c76c09`, `5b11cf2`, `87f3724`):** Casio fx-570EX Guide + embedded Calcarium simulator (`calculator_guide.html`), Equation→Substitution→Answer working format, Logic Gate Bench pin alignment fix, and Solenoid Magnetic Flux Lab auto-fit fix.
> - **Casio fx-570EX & SI Prefix Guide (`calculator_guide.html` via `scripts/build_calculator_guide.js`):** Mandatory 3-step engineering working rule (*Equation → Substitution → Final Answer with SI Unit*), 4-point fx-570EX setup (`MathI/MathO`, `Deg`, `S⇔D`, `ENG`), SI Prefix & `mm²/cm²` area ladder, interactive live SI/area converter with exact fx-570EX keystrokes, 6 DJJ20263 keystroke tutorials (`×10ˣ`, `x⁻¹`, `■/□`, `√■`, `π`, `ENG`), and 5-question practice drill. Linked from top nav (`🧮 fx-570EX Guide`), Course Overview hub, and every Worked Example box.
> - **Equation-First Step-by-Step Solutions:** Standardised worked solutions in `scripts/build_diagnostic_bank.js` and `formatWorkedExample` (`scripts/build_helpers.js`) to state symbolic equations before numerical substitution.
> - **Previous Sync (`aad8647`):** **Student Learning Journey, Unlock Medal Map & Printable Achievement Certificate (`my_achievements.html`):**
> - **Student Achievements & Certificate Page (`my_achievements.html` via `scripts/build_student_achievements.js`):** Interactive 6-stage visual unlock journey map with topic medals (`⚡ Circuit Starter`, `🧲 Electromagnetism Explorer`, `⚙️ Motor & Drive Specialist`, `🤖 Automation Logic Builder`, `🔬 Practical Lab Engineer`, `🏆 Engineering Readiness Master`), 3 special competency badges, personalised 4-dimension evaluation (Calculation & Numerical Mastery, Cognitive & Engineering Reasoning, Learning Focus & Discipline, Readiness & Potential), and A4 printable **Achievement Statement / Certificate of Completion** with PMM logo & individual commentary. Linked from top nav (`🏅 My Progress`), Student status bar, and Course Overview hub.
> - **Chained Progression + Active Reading Tracker (`0e52d4d`, `7be8954`, `8044bde`):** 100% sequential section locking → Topic N Diagnostic → Topic N+1 unlock (locked topics hidden from student nav & hub; Staff/Admin always bypass); 30-second active-reading auto-logger in `tracker.js` + `Last Login` column in `student_analytics.html`.
> - **Previous Sync (`c069bc6`):** **End-of-Topic Diagnostic Tests (Topics 1–5) & Mandatory Sequential Topic Progression Gate:**
> - **5 Dedicated Topic Diagnostic Pages (`topic1_diagnostic.html` – `topic5_diagnostic.html` via `scripts/build_topic_diagnostics_bank.js` & `scripts/build_topic_diagnostics.js`):** 37 verified questions total (Topic 1: 8 Qs/30m/20min, Topic 2: 8 Qs/30m/20min, Topic 3: 7 Qs/25m/18min, Topic 4: 7 Qs/25m/18min, Topic 5: 7 Qs/25m/18min) with 3-Layer Prerequisite→Concept→Application structure, Prerequisite Pathway bar, Sequential Timed Mode + "Unable to Answer", A4 Print Exam Paper, Staff/Admin Answer Key preview, and auto-logging to Google Sheets.
> - **Mandatory Topic Unlock Gate (`assets/js/auth.js` & `assets/js/tracker.js`):** Students must complete Topic `N` Diagnostic Assessment (placed at the end of each Topic page via `scripts/build_helpers.js`) before entering Topic `N+1` (`topic2.html`–`topic5.html` and `tutorial2_1.html`–`tutorial4_1.html`). Attempting to open a locked topic redirects cleanly to `topic{N-1}_diagnostic.html?locked_target=...`. Staff & Admin always bypass.
> - **Previous Sync (`a9053d5`):** **Engineering Mathematics Competency & Readiness Diagnostic System v2 (Prerequisite Mapping, Sequential Timed Mode & Efficiency Analytics):**
> - **Student Diagnostic Test (`diagnostic.html` via `scripts/build_diagnostic.js` & `scripts/build_diagnostic_bank.js`):** 28 structured questions (18 Mathematical Foundation = 50 marks + 10 Engineering Application = 50 marks = 100 marks; Bloom C1=4, C2=7, C3=13, C4=4; Domains A–G ≥ 2 Qs each; 19 standardized error tags; 3-Layer classification L1/L2/L3; 52 min expected target + 8 min review = 60 min), **Sequential Question Navigation with "Unable to Answer" option**, automatic per-question active timer (`actualTimeSec` vs `expectedTimeSec`), **7 Efficiency Pattern classifications**, A4 print-ready PMM exam paper with Section B starting on a new page & ruled mark boxes, optional Tesseract.js OCR scan (`< 75%` confidence review flag), and lecturer release lock (`tutorial_id: 'diagnostic_1'`).
> - **Lecturer Diagnostic Analytics, Scan-Based Marking & Answer Scheme Portal (`diagnostic_analytics.html` via `scripts/build_diagnostic_analytics.js`):** Strictly pre-paint RBAC-gated (`EETAuth.isStaffOrAdmin()`), **6 tabs** covering Cohort Analytics (34-student cohort, Accuracy vs Completion Time 7-pattern chart, Prerequisite Breakdown across 4 DJJ20263 pathways, Hidden Critical Weakness Alert, CSV/JSON export, zero dummy data), Individual Reports 1–3 (with per-question timing/efficiency & Earliest Confirmed Prerequisite Breakdown per pathway), Scan-Based Marking & Human Review Audit Trail, Complete Printable Answer Scheme & Rubric, 4-Tier Intervention Plan, and **Tab 6: Visual Prerequisite Dependency Map & 28-Question Diagnostic Matrix**.
> - **Google Apps Script (`google-sheets/Code.gs`):** Added `Diagnostic_Records` tab, `diagnostic_1_enabled` in `get_settings`, `GET ?action=list_diagnostics` (staff/admin token), `submit_diagnostic`, and `staff_save_diagnostic_review` (staff/admin token). *(Remember to deploy `Code.gs` → New version in Apps Script to activate cloud diagnostic sync & lock.)*
> **Previous Sync (`ce7b86e` / `cd71597`):** Comprehensive Topic 1–4 Interactive Visual, Simulator & Tutorial Upgrades:
> - **Tutorials 1.1, 2.1, 3.1 & 4.1 (`tutorial1_1.html` – `tutorial4_1.html`):** 4 timed 60-minute individual assessments (100 randomized questions each = 400-question total bank), unified UI parity, handwritten-only OCR + AI/digital cheat gate, independent lecturer release locks (`tutorial_1_1_enabled`..`tutorial_4_1_enabled` in `Code.gs`). *(Remember to deploy `Code.gs` → New version in Apps Script to activate release toggles for Tutorials 2.1–4.1.)*
> - **Site-Wide UX:** Universal **⛶ Fullscreen & ✕ Close Figure Lightbox**, **Automatic Symbol Reading Guide** (`φ, Φ, ω, Ω, ρ, μ, ε, θ, τ, η, Δ, π, Σ, λ, α, β, ∠`), and **Static Inline `☰ Show Topic Contents ❯` Bar** (no floating overlap).
> - **Topic 1:** Direct YouTube Shorts & SVG visuals in Table 1.2.1; official [myTNB Electricity System Reference](https://www.mytnb.com.my/ms-MY/business/get-electricity/tnb-electricity-system) (230 V 1-φ / 400 V 3-φ, 50 Hz).
> - **Topic 2:** Fleming's Left-Hand vs. Right-Hand Rule 3D vector animation + Shorts; **Interactive Ideal Transformer Visual Simulator** (live dynamic N₁/N₂ coil turns, oscillating AC flux, 4-way Solve Mode for V₁/V₂/N₁/N₂); **AC Oscilloscope & Phasor Visualizer** (6 circuit modes, 1–240 V RMS slider defaulting to Malaysia TNB `230 V`, leading/lagging phasor).
> - **Topic 3:** Motor Selection Guide, Figure 3.2 (Split-Ring vs. Slip Rings), Figure 3.3 (Back-EMF & Torque–Speed Curve), 3 Slip States table, all 9 Machine Types (including Automotive Alternator) with inline SVGs & user-curated authentic YouTube links.
> - **Topic 4:** Figure 4.0 Open-Loop vs. Closed-Loop SVG; 4.1.2 Diagram Type SVGs; 4.2.2 Sensor Physical Visuals & IEC Symbols (12 SVGs); 4.2.3 **NPN & PNP Transistor Lab** (Digital Switch vs. Analog Variable Resistor + Flyback Diode), **Active-High vs. Active-Low Lab** (with Broken-Wire Fail-Safe demo), **H-Bridge Animated Rotor Lab** (`Q1–Q4`) + authentic human-made engineering videos (*The Engineering Mindset*, *ALL ABOUT ELECTRONICS* — zero AI videos); **Live Digital Logic Gate Bench** upgraded with interactive **Gate IC (`74xx`)** & **Switch Equivalent** circuits for all 7 gates (`AND, OR, NOT, NAND, NOR, XOR, XNOR`).
> **Previous Sync (`721b30f` / `3e47c2e`):** PR #10 (`14d5f0d`) & PR #9 (`df663b2`) IEC 60617 circuit schematics on website & Topic 1–5 PDFs; 4-layer auto-UPPERCASE, sequential section locking, active study timer, and `student_analytics.html`.  
> **Project Status:** ✅ Tutorials 1.1–4.1 (400-Q Banks, OCR + AI Gate + Lecturer Lock), Topic 1–4 Interactive Visuals & Canvas Labs, Student Analytics Matrix, Zero AI Videos Policy, Server-Verified Staff/Admin Sessions, Idle Auto-Logout, Student Email TAC Verified Live, Admin-Only Dashboard & User CRUD, Static Collapsible Sidebar UX, QA `Total failures: 0`, Live on GitHub Pages

---

## 1. Quick Links & Live Endpoints

| Item | Value |
|---|---|
| **Local Workspace Path (OneDrive)** | `C:\Users\emhzx\OneDrive - Politeknik merlimau melaka\Documents\Antigravity\ILC-DJJ20263-EET` |
| **Live Website (GitHub Pages)** | `https://muhdhafizzullah.github.io/ILC-DJJ20263-EET/` |
| **GitHub Repository** | `https://github.com/muhdhafizzullah/ILC-DJJ20263-EET.git` (`main` branch) |
| **Live Google Apps Script (`/exec`)** | `https://script.google.com/macros/s/AKfycbzyqMinna8Q8riamGqnuskBXo4JR-19wZFWuN_zg6l734vY0aA67VH_0cldyS2kOUjA/exec` (redeployed as a New version after PR #3 on 2026-12-06 — Version 9 was the email-permission fix; check Manage deployments for the current number. Execute as: Me, Access: Anyone) |
| **Idle Auto-Logout Period** | Default `30` min; Admin changes it in Admin Dashboard (stored as Script Property `IDLE_LOGOUT_MIN`, range 5–1440) |
| **MQTT Live Slides Broker** | `wss://broker.emqx.io:8084/mqtt` (isolated topic: `pmm/djj20263/live/<ROOM_CODE>/...`) |
| **Primary Admin / Staff Code** | `JMHZ` (`muhdhafizzullah@pmm.edu.my`, dual `admin,staff` roles, SHA-256 hash only — never plaintext in repo) |
| **Active Class Access Code** | `DTP2C@S2-2627` (`DJJ20263-DTP2C`, active until `2026-12-09`) — ⚠️ create a new code in the Admin Dashboard before it expires, or new students cannot register |

---

## 2. Current Architecture & Completed Features

### Core Pages (25 HTML Files — Generated via `node scripts/build_all.js`)
- `index.html` (`scripts/build_index_page.js`) — Official DJJ20263 Course Hub (Signed Course Outline 04.08.2025, CLO1–CLO3, Teaching Schedule, APA 7th References including local eBook citation, Course Outline PDF bar; no Extra Notes nav link).
- `topic1.html` (`scripts/build_topic1.js`) — Official 1.1–1.4 + Energy Source SVGs & YouTube Shorts + Official myTNB Grid Reference (230/400 V, 50 Hz) + DC/AC Oscilloscope Lab + Live AC-to-DC Converter Schematic + DC R–L–C Transient Lab + Ohm's Law Simulator + **Integrated 1.5 Three-Phase Star/Delta (live 120° Canvas) & 1.6 Power Factor Correction (PFC)** + Tutorial 1.1 launch card + 3-Submission OCR Checker + 10-Q Quiz + Official Topic 1 PDF bar.
- `tutorial1_1.html` – `tutorial4_1.html` (`scripts/build_tutorial1_1..4_1.js` + `build_tutorial*_bank.js`) — **📋 Tutorials 1.1, 2.1, 3.1 & 4.1 (Timed Individual Assessments under Topics 1–4)**: Independent Admin/Staff release locks (`TUTORIAL_1_1_ENABLED`..`TUTORIAL_4_1_ENABLED` in `Code.gs`), 100-question randomized bank each (400 questions total, 5 unique Matric-seeded questions per student), 60-minute persistent timer, printable Question Sheet & JSON/Report download, per-question handwritten OCR photo upload & grading, and AI/digital cheat detector with automatic 50% mark deduction & logging to `Rekod_Kemajuan_Kuiz`.
- `topic2.html` (`scripts/build_topic2.js`) — Official 2.1–2.4 + Fleming's Left-Hand vs. Right-Hand 3D Vector Lab + **Figure 2.2 Video (`assets/video/001-how-single-phase-transformer-works.mp4`)** + Faraday's/Lenz's & Solenoid Flux Labs + **Interactive Ideal Transformer Visual Simulator** (live N₁/N₂ coils, oscillating AC flux, 4-way V₁/V₂/N₁/N₂ solver) + Transformer Dual-Waveform Lab + **AC Oscilloscope & Phasor Visualizer** (R, L, C, RL, RC, RLC; 1–240 V slider defaulting to 230 V TNB) + **Integrated 2.5–2.9 DC vs AC R–C/R–L/R–L–C & 2.10 🔒 Fixed-Value 24-Topology Interactive Circuit Reference Studio** + Tutorial 2.1 launch card + 3-Submission OCR Checker + 10-Q Quiz + Official Topic 2 PDF bar.
- `topic3.html` (`scripts/build_topic3.js`) — Official 3.1–3.4 + 9 Machine Type SVGs & authentic YouTube references (including Automotive Alternator) + Figure 3.2 (Split-Ring Commutator vs. Slip Rings) + Figure 3.3 (Back-EMF & Torque–Speed Curve) + 3 Slip States + Animated 3-Phase Induction Motor Canvas Lab + Slip Calculator + **Integrated 3.5 DOL vs Star–Delta Starting & 3.6 VFD & Affinity Laws** + Tutorial 3.1 launch card + 3-Submission OCR Checker + 10-Q Quiz + Official Topic 3 PDF bar.
- `topic4.html` (`scripts/build_topic4.js`) — Official 4.1–4.4 + Figure 4.0 Open-Loop vs. Closed-Loop SVG + 4.1.2 Diagram Type SVGs + 4.2.2 Sensor Visuals & IEC Symbols (12 SVGs) + 4.2.3 **NPN/PNP Transistor Lab (Digital Switch vs. Analog Variable Resistor + Flyback)**, **Active-High vs. Active-Low Lab (Broken-Wire Fail-Safe)**, & **H-Bridge Animated Rotor Lab (`Q1–Q4`)** + authentic non-AI YouTube references + **Live Digital Logic Gate Bench** (Interactive Gate IC `74xx` & Switch Equivalent circuits for all 7 gates) + Tutorial 4.1 launch card + 3-Submission OCR Checker + 10-Q Quiz + Official Topic 4 PDF bar.
- `topic5.html` (`scripts/build_topic5.js`) — Official 5.1–5.3 + 4-Band Resistor Colour Code Decoder & DMM Safety Trainer + **Integrated 5.4 Electrical Protection & Earthing & 5.5 Malaysian Cable Sizing** + 3-Submission OCR Checker + 10-Q Quiz + Official Topic 5 PDF bar.
- `circuits_lab.html` (`scripts/build_circuits_lab.js`) — Lightweight 7 KB redirect directory pointing legacy bookmarks to the integrated sections inside Topics 1, 2, 3, and 5.
- `glossary.html` (`scripts/build_glossary.js`) — 32 searchable EET terms.
- `login.html` (`scripts/build_login.js`) — 100% English Unified Role Dropdown (`Student` / `Staff` / `Admin`), 3-Layer Registration (live `verify_code` before TAC + 60s resend cooldown + 6-digit Email TAC, 10-min single-use, sent via `MailApp` from the script owner's Gmail), Self-Service Password Reset, `?api=` auto-sync banner, strict RBAC role verification on Staff/Admin login, Offline SHA-256 fallback for the primary admin, generic placeholders on every field, and a `?timeout=1` notice after an automatic idle logout.
- `lecturer_dashboard.html` (`scripts/build_dashboard.js`) — **🛡️ Admin Dashboard (Admin-Only Access)**: gated by `EETAuth.isAdmin()`, 4 KPI cards (students & student classes only), Google Sheets URL + `🔄 Reload All Data` + `🔗 Copy Student Registration Link`, dynamic `Access_Codes` manager, **Full Admin User CRUD Modal** (Add User, Edit Details, Assign Role `student`/`staff`/`admin`/`admin,staff`, Suspend/Activate, Remove with primary-admin & self protection), separate `studentsTbody` & `staffTbody` tables, Quiz/Progress search & CSV export + `📈 Student Analytics` button, **⏱️ Admin-only Auto-Logout After Inactivity card** (5–1440 min, saves via `admin_set_idle_timeout`), and 1-click Copy `Code.gs`.
- `student_analytics.html` (`scripts/build_student_analytics.js`) — **📈 Student Progress Matrix & Class Analytics (Admin & Staff Only)**: gated pre-paint by `EETAuth.isStaffOrAdmin()`, Class filter (`#selClass` excluding staff departments & showing 0-activity students), natural alphanumeric Matric No. sort (`#selSort`), live search + Class CSV export, 4 dynamic class KPI cards, 2 pure HTML/CSS achievement charts (Topic Study & Quiz averages + Mastery Distribution), 1-row-per-student T1–T5 progress matrix with color-coded pills, and Individual Student Activity Timeline Modal (`🔍 Detail`).
- `interactive_slides.html` (`scripts/build_slides.js`) — **8K-Sharp PDF.js Vector Viewer** (7680 px desktop / 3840 px mobile, 140ms crisp post-zoom re-render) loading all 6 official PDFs from `assets/slides/`, with `📄 PDF Deck` ↔ `⚡ Vector Notes` toggle (52 built-in vector slides offline fallback), `📥 PDF` download, zero-blur `transform: none` at 100%, iOS Immersive Fullscreen (`F`), and MQTT real-time classroom sync (`pmm/djj20263/live/`).

### Key Modular Assets, Scripts & Backend
- `AGENTS.md` — Persistent workspace rules (HTML generator discipline, SVG no-shorting & orthogonal wiring, academic X/Y axes, integrated curriculum, Admin-only RBAC, pure-ASCII `Code.gs`, and `HANDOVER_SYNC.md` updates).
- `scripts/build_circuit_svgs.js` & `scripts/build_ref_studio_data.js` — Shared orthogonal SVG schematic builder and 24-combination anti-copy Fixed-Value Reference Studio dataset.
- `scripts/extra_notes_sections.js` — Modular applied industrial extension sections injected into Topics 1, 2, 3, and 5.
- `assets/js/auth-config.js` & `assets/js/auth.js` — Zero-flash pre-paint auth gate (`isAdmin()` gates `lecturer_dashboard.html`; `isStaffOrAdmin()` for Staff/Admin features) + **Idle Auto-Logout**: `djj20263_last_active` timestamp (shared across tabs, throttled 15 s on mouse/keyboard/scroll/touch), 30 s expiry check, redirect to `login.html?timeout=1&next=…`; period cached in `djj20263_idle_logout_min` and refreshed from `get_settings` at most every 10 min (default `IDLE_LOGOUT_DEFAULT_MIN: 30`) + **No Auto-Login After Browser Restart**: `setSession` also writes the session cookie `djj20263_browser_session` (no expiry, path = site folder); the gate clears a saved profile when it is missing. Staff/Admin profiles also carry the server `token` from login.
- `assets/js/tracker.js` — Real JSON `POST` (`Content-Type: text/plain; charset=utf-8`, zero `mode: 'no-cors'`), 100% English status bar (shows `🛡️ Admin Dashboard` exclusively for `admin`; `📈 Student Analytics` and `📡 Live Slides` for `admin` & `staff`), per-account `localStorage` (`::email`), sequential section locking (`🔒 Complete previous section first` for students), active study timer (`document.visibilityState === 'visible'`), and automatic verified cloud logging to `Rekod_Kemajuan_Kuiz`.
- `assets/js/app.js` & `assets/css/eet-extras.css` — Collapsible left **Topic Contents** sidebar (`❮ Hide` / `☰ Show Topic Contents ❯`) with `localStorage` persistence (`djj20263_sidebar_collapsed`).
- `assets/js/calc-checker.js` & `assets/js/quiz.js` — Tesseract.js v5 client-side OCR photo scanner (strict 3-submission limit `MAX_ATTEMPTS = 3` + image/handwriting diagnostics) and 10-Q reinforcement quiz engine, both auto-logging active time (`| Time: Xm YYs`) and scores to `Rekod_Kemajuan_Kuiz`.
- `google-sheets/Code.gs` — 100% pure-ASCII, starts directly with `var ADMIN_EMAIL` at line 1, auto-creates 4 tabs (`Users`, `TAC_Codes`, `Access_Codes`, `Rekod_Kemajuan_Kuiz`), enforces `.trim().toUpperCase()` on `name`/`matric`/`studentClass` across `verify_register`, `admin_add_user`, `admin_edit_user`, and `Rekod_Kemajuan_Kuiz` (supporting both string & numeric `progress` + `detail`), and uses **server-verified sessions**: Staff/Admin password `login` returns a random 64-hex `token` kept in `CacheService` for 6 h; `sessionUser_` re-checks the account is active and holds the role on every call. **Staff or Admin token** required for `GET ?action=list`, `GET ?matric=`, `create_code`/`toggle_code`, `admin_list_users/records/access_codes`; **Admin token** required for `admin_add_user`, `admin_edit_user`, `admin_set_role`, `admin_delete_user`, `admin_reset_password`, `admin_set_idle_timeout`. Still public: student `login`, `request_tac`, `verify_register`, password reset TAC, `verify_code`, `get_settings`.
- `assets/slides/*.pdf` (6 official PDF decks, ~5.8 MB; Topic 1–5 circuits corrected Dec 2026) & `assets/video/001-how-single-phase-transformer-works.mp4` (4.16 MB).
- `fallback-content/topic1..5-notes-and-quiz.txt` — Option B Google Sites/Forms plain-text fallback.

---

## 3. Rules & Guardrails (Always Enforce on Any PC)

1. **Zero Removal Rule:** Never delete or dilute existing DJJ20263 notes, formulas, Canvas labs, Paper-Work Auto-Checkers, quizzes, or `fallback-content/`.
2. **Zero Dummy Data & Zero Plaintext Passwords:** Never seed dummy student accounts/records/codes or store plaintext passwords anywhere in the repo.
3. **100% English ILC UI:** Keep all website UI text, diagnostics, quizzes, login, dashboard, and email templates in clean English (official names like *Politeknik Merlimau Melaka* and sheet tab `Rekod_Kemajuan_Kuiz` stay unchanged).
4. **GitHub Pages Only:** Pure static HTML5/CSS3/Vanilla JS — no build frameworks, no Streamlit, no `vercel.json`, no `_headers`.
5. **Keep Heavy Source Files Out of Git:** `materials/` (large `.pptx`, raw video, and local `materials/ebook/NOTA DJJ20263.pdf`) stays local/OneDrive only and is excluded from Git commits. Only lightweight web assets (`assets/slides/*.pdf`, `assets/video/*.mp4`, `assets/img/*`) are committed.
6. **Always Rebuild & Run QA Before Pushing (OneDrive-Safe Git on Windows):**
   ```powershell
   git pull origin main
   node scripts/build_all.js
   node scripts/quality_check.js   # Must report: Total failures: 0
   git add <changed-files>
   git -c windows.appendAtomically=false commit -m "your message"
   git -c windows.appendAtomically=false push origin main
   ```

7. **Deploy Every `Code.gs` Change as a NEW Version:** Paste the latest `Code.gs` into Apps Script → **Deploy → Manage deployments → select Web app → pencil ✏️ (Edit) → Version: `New version` → Deploy**. The `/exec` URL stays the same. Confirm in **Apps Script → Executions** that website `doPost`/`doGet` runs show the new version number (they kept showing the old version until `New version` was actually chosen).

8. **No Credentials in Login UI (all roles):** Labels, placeholders and hints on `login.html` (Student, Staff, Admin) must never show a real or example admin code, email, matric number, name, class or TAC. Use generic text such as `Enter your matric number` or `Enter admin code or PMM email`.

---

## 3A. Apps Script Email (TAC) Troubleshooting — Solved 2026-12-06

- **Symptom:** Registration showed `Exception: You do not have permission to call MailApp.sendEmail. Required permissions: https://www.googleapis.com/auth/script.send_mail`.
- **Cause:** The script owner had never granted the **Send email as you** permission, and the live web app was still on the old deployment (Version 8).
- **Fix that worked:**
  1. In the Apps Script editor run a function that is visible in the Run dropdown (`doGet`, or a temporary `testMail()` that emails the owner). Functions ending in `_` (e.g. `getSheets_`) are hidden from the dropdown.
  2. If no "Authorization required" prompt appears (Google's granular consent may have left email unticked), show `appsscript.json` (Project Settings → "Show appsscript.json manifest file in editor") and add:
     `"oauthScopes": ["https://www.googleapis.com/auth/spreadsheets", "https://www.googleapis.com/auth/script.send_mail", "https://www.googleapis.com/auth/userinfo.email"]`, run again, tick **Select all** → Allow. Last resort: remove the app at `myaccount.google.com/permissions` and re-run.
  3. Deploy a **New version** (Version 9) — Execute as **Me**, Access **Anyone**.
- **Notes:** The TAC goes to the email the student types; it is sent **from** the script owner's Gmail. Apps Script daily email quota ≈ 100/day (consumer Gmail). A temporary `testMail()` may still exist in the live Apps Script editor — it is not in the repo and can be deleted.
- **Reusable prompt** for adding Idle Auto-Logout + Email TAC to other ILC sites (e.g. DJJ40352): `prompts/auto-logout-and-email-tac-prompt.md` in the Claude project files.

---

## 3B. Security & Session Changes — 2026-12-06

- **Closed data leak (PR #3):** `?action=list` used to return every user's email and all records to anyone. It (and the other admin/staff endpoints, listed in §2) now needs a server-issued token from an online Staff/Admin login. Owner chose: **Staff and Admin** may read the list.
- **No auto-login after browser restart (PR #4):** closing the browser ends the login (session cookie). Tabs in the same open browser share one login; 30-min idle logout still applies. Browsers set to "Continue where you left off" may restore the cookie — idle logout still covers that.
- After any future auth change: Logout and log in again ONLINE as JMHZ so the browser holds a fresh token.

## 3C. Login Page Privacy — 2026-12-07

- **PR #6** (`ff5327b`, merged `bef38fa`): Staff/Admin label no longer says `(e.g., JMHZ)`; placeholder no longer shows the admin code and email. Placeholder now changes with the role.
- **PR #7** (`3ac2bfc`, merged `dd001c3`): Student login, register and TAC fields no longer show a sample email, matric number, name, class or TAC; they read `Enter your email or matric number`, `Enter your full name`, `Enter your matric number`, `Enter your class`, `Enter your active email`, `6 digits`.
- Login logic unchanged. Only `scripts/build_login.js` and the generated `login.html` changed. QA `Total failures: 0`.
- Note: the admin code and email still exist in `assets/js/auth-config.js` and the login script for the offline SHA-256 fallback, so they are visible via View Source (not on the page). Removing them would need the offline fallback reworked.

---

## 3D. Circuit & Symbol Corrections (IEC 60617) — 2026-12-09
- **PR #9** (`df663b2`, merged `e004579`): website SVG schematics in `scripts/build_circuit_svgs.js`, `build_topic1.js`, `build_topic4.js`, `build_topic5.js`, `extra_notes_sections.js`. Battery +/− beside the plates, bridge rectifier/diode/NPN/polarised-capacitor helpers (`diodeSym`, `bridgeRectifier`, `polarCapV`, `capV`, `npnSym`), H-bridge drawn with NPN symbols, IEC symbol table rows for cell/battery and electrolytic capacitor, no labels on top of symbols, gold tolerance band `#C9A227`.
- **PR #10** (`14d5f0d`, merged `721b30f`): slide PDFs in `assets/slides/`.
  - Topic 1: p8, 18, 74 stray shapes removed; p60 bridge rectifier redrawn (4 diodes correctly oriented, R_L +/−, current arrow); p79 battery plates reversed fixed; p80 − sign; p81 missing source cell added; p74 +/− on E.
  - Topic 2: p40 cell polarity + signs; p73, 77 terminal wire now touches the coil; p75 return-flux arrow points left.
  - Topic 3: p53 ⊗/⊙ swapped so F = I L × B matches F up/F down; p54 +/− on V and E_b.
  - Topic 4: p17 wiring made orthogonal; p60 R_T drawn as IEC thermistor (−t°).
  - Topic 5: p30 LED now has a 330 Ω series resistor and 0 V return.
- **How the PDFs were patched:** only the circuit area of each page was replaced (vector, via PyMuPDF) inside the original PowerPoint export, so fonts and equations elsewhere are unchanged. Do not replace whole decks with LibreOffice exports (equations lose formatting).
- **Source decks:** the corrected `.pptx` files are in the Claude project Library under `slides-corrected/`. Copy them over the matching files in local `materials/` (not in Git) so the next PowerPoint export keeps the fixes.

---

## 4. Ready-to-Paste Prompt to Continue on Another PC

Copy and paste this prompt into Antigravity on any other PC after running `git pull origin main`:

```markdown
Read `HANDOVER_SYNC.md` in the `ILC-DJJ20263-EET` folder first to restore full project context.
Follow all rules in `HANDOVER_SYNC.md` (Zero Removal, Zero Dummy Data, 100% English ILC UI, GitHub Pages only, run `node scripts/build_all.js` + `node scripts/quality_check.js` with 0 failures before pushing, and update `HANDOVER_SYNC.md` after finishing).

My next task is: [DESCRIBE YOUR NEXT TASK HERE]
```

---

## 5. Pending / Future Ideas (Optional)
- **Slides:** copy the corrected `.pptx` decks (Claude Library `slides-corrected/`) into local `materials/`; optionally re-export the Topic 1–5 PDFs from PowerPoint for a fully native file and replace `assets/slides/`.
- **Verify the security fix:** open `/exec?action=list` in a private window — it must reply `Unauthorized`. The Admin Dashboard must still load after an ONLINE JMHZ login (offline SHA-256 login has no token and cannot load student data).
- **Access code expires 2026-12-09 (today):** create the next class Access Code in the Admin Dashboard.
- Apply the same Idle Auto-Logout + Email TAC to `ILC-DJJ40352-Computer-Programming` (use the reusable prompt above).
- `materials/image/` is currently empty — if new custom diagrams/photos are added there later, copy optimized web images to `assets/img/` and embed them in the corresponding `scripts/build_topic*.js`.
- If additional videos are added to `materials/video/`, copy to `assets/video/` with clean lowercase URL-safe filenames and embed with `<video controls playsinline preload="metadata">`.

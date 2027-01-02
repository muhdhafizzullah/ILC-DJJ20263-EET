# DJJ20263 – Electrical and Electronic Technology | Interactive Learning Course
**Politeknik Merlimau Melaka (PMM) • Department of Mechanical Engineering (JKM)**  
*Based on Official Signed Course Outline Dated 04.08.2025 (Credit Value: 3) & Reference eBook (Aizura Abu Bakar & Nor Hamidah Yatim, 2025)*

🌐 **Live Site (GitHub Pages):** `https://muhdhafizzullah.github.io/ILC-DJJ20263-EET/`

---

## 📖 Overview
A mobile-first, zero-dependency **Interactive Learning Course (ILC)** built in vanilla **HTML5, CSS3, and JavaScript**, standardized with the PMM JKM ILC framework (`ILC-DJJ40352`) for **DJJ20263 – Electrical and Electronic Technology**.

### Key Features
- **Course Hub (`index.html`)**: Official synopsis, CLO1–CLO3 & PLO1/PLO5/PLO11 mapping, Teaching Schedule (Topics 1.0–5.0), live topic progress bars, official Course Outline PDF bar, and complete APA 7th source citations.
- **5 Integrated Topic Modules (`topic1.html` – `topic5.html`)**:
  - **Collapsible Left Sidebar (`❮ Hide` / Static Inline `☰ Show Topic Contents ❯`)** with `localStorage` persistence, **Universal Figure Fullscreen Lightbox**, **Automatic Symbol Reading Guide**, **sequential section locking** (`🔒 Complete previous section first`), per-account progress isolation (`::email`), active study timer, and verified auto-logging to Google Sheets.
  - **Topic 1 (Basic Electrical Principles):** 1.1–1.4 + **Interactive Passive Component Trio (`1.1.3` 4/5-Band Resistor, `1.1.4` EIA Ceramic & Electrolytic Capacitor, `1.1.5` 3-Mode Copper Drum / Coil Geometry / MIL Axial Inductor)** + Energy Source SVGs & YouTube Shorts + Official myTNB Grid Reference (230/400 V, 50 Hz) + **Animated AC-to-DC Power Supply Lab (`1.3.5`)** with real-time current flow, Pause/Resume & **3-Tab Load Modes (`Resistor`, `iPhone Pro 0–100% with Animated USB-C Charging Cable`, `Light Bulb + Variable Resistor Dimmer`)** + DC R–L–C Transient Lab, Ohm's Law Simulator + **1.5 Three-Phase Star (Y) & Delta (Δ) with Live 120° Canvas** + **1.6 Power Factor Correction (PFC)** + **📋 Tutorial 1.1 (`tutorial1_1.html`)**.
  - **Topic 2 (Electromagnetism & Transformers):** 2.1–2.4 + Fleming's Left-Hand vs. Right-Hand 3D Vector Lab + Embedded Figure 2.2 Transformer Video (`assets/video/`), Faraday/Lenz & Solenoid Flux Labs + **Interactive Ideal Transformer Visual Simulator** (live N₁/N₂ coils, oscillating AC flux, 4-way V₁/V₂/N₁/N₂ solver) + **2.4A–2.4H Component Deep-Dives, Qi Wireless Charging Lab & Interactive 3-Speed Desk Fan Motor / Tapped Choke Lab (`OFF / 1 / 2 / 3` + Dead Run-Capacitor Fault Demo)** + **AC Oscilloscope & Phasor Visualizer** (1–240 V slider, Malaysia TNB 230 V default) + **2.5–2.9 DC vs AC R–C / R–L / R–L–C** + **2.10 🔒 Fixed-Value Interactive Circuit Reference Studio (24 locked combinations across 4 topologies)** + **📋 Tutorial 2.1 (`tutorial2_1.html`)**.
  - **Topic 3 (Electrical Machines):** 3.1–3.4 + 9 Machine Type SVGs & authentic YouTube links (including Automotive Alternator) + Split-Ring vs. Slip Rings & Back-EMF visuals + enlarged interactive **Figure 3.3 Torque–Speed curve** (960×478, dual rpm/slip axis, click/drag probe) + Animated 3-Phase Induction Motor Canvas & Slip Calculator + **3.5 DOL vs Star–Delta Starting** + **3.6 VFD & Affinity Laws** + **📋 Tutorial 3.1 (`tutorial3_1.html`)**.
  - **Topic 4 (Automation Control System):** 4.1–4.4 + Open-Loop vs. Closed-Loop SVG, Diagram Type SVGs & Sensor Visuals/IEC Symbols + **NPN/PNP Transistor Lab** (Digital Switch vs. Analog Variable Resistor + Flyback), **Active-High vs. Active-Low Fail-Safe Lab**, **H-Bridge Animated Rotor Lab (`Q1–Q4`)** + **Live Digital Logic Gate Bench** (Interactive Gate IC `74xx` & Switch Equivalent circuits for all 7 gates) + **📋 Tutorial 4.1 (`tutorial4_1.html`)**.
  - **Topic 5 (Electrical Measurement & Instrumentation):** 5.1–5.3 + 4-Band Resistor Colour Code Decoder & DMM Safety Trainer + **5.4 Electrical Protection & Earthing** + **5.5 Malaysian Cable Sizing**.
  - **📋 Timed Randomized Tutorials (`tutorial1_1.html` – `tutorial4_1.html`):** 4 lecturer-gated 60-minute assessments (100-question bank each = 400 total randomized questions), academic-session/date-window scheduling, `🎲 Generate New Random Set (Extra Practice)`, printable Question Sheet download, handwritten-only OCR grading, and AI/digital cheat detection with automatic 50% penalty.
- **🧪 Diagnostic Assessment System (`diagnostic.html`, `topic1_diagnostic.html` – `topic5_diagnostic.html`, `diagnostic_analytics.html`)**: 28-question / 100-mark Initial Diagnostic (Bloom C1–C4, 19 error tags, printable exam paper) plus 5 end-of-topic sequential diagnostics (37 questions) that unlock Topics 2–5 in order, paired with a 6-tab Lecturer Cohort Analytics & Prerequisite Map portal.
- **🏅 Student Achievements & Casio fx-570EX Guide (`my_achievements.html`, `calculator_guide.html`)**: Interactive unlock medal map & printable individual achievement certificate with cognitive/domain commentary, plus a dedicated Casio fx-570EX keystroke & SI prefix converter/drill guide with embedded simulator.
- **🤖 Guarded EET Study Chatbot (`assets/js/eet-chatbot.js`) & 🔔 Animated Course Notification Bell (`assets/js/app.js`)**: Floating course-only Q&A assistant backed by Gemini AI via Apps Script (`GEMINI_API_KEY`) with 3-layer PII/off-topic/exam-answer guardrails and Admin Dashboard `Chatbot_Logs` audit viewer; plus a ringing global notification bell in the header highlighting new labs, additional notes, and unlocked topic diagnostics for students (strictly excluding Admin/Staff items). Every role can **Mark read** and **🗑 Delete** items; the state is saved per account in `localStorage` and synced to the Users sheet (column 13 `notif_prefs_json`, `get_notif_state` / `save_notif_state`) so it is remembered on every login and device.
- **📐 Vertical Whiteboard Working & Shared Interactive Graph Engine (`assets/js/graph-engine.js`)**: 100% of worked examples, 24-topology Reference Studio cases, calculator tutorials, and all 65 diagnostic solutions use stacked vertical equation→rearrangement→`10ⁿ` prefix→SI-unit substitution working (`calcStep`); all 14 interactive waveform/curve plots support 1-2-5 auto-scaling, labelled X/Y axes, value markers, and click/drag probes.
- **📸 3-Submission Photo-Scan OCR Working Checker (`assets/js/calc-checker.js`)**: Client-side Tesseract.js v5 OCR scanner with automated image-quality/handwriting diagnostics and a strict **3-submission limit** per student per module.
- **📡 8K-Sharp Live Classroom Slides (`interactive_slides.html`)**: PDF.js vector viewer for all 6 official PDF decks (`assets/slides/*.pdf`), offline 52-slide native vector fallback, and real-time MQTT classroom sync (`pmm/djj20263/live/`).
- **🔐 3-Layer Auth, 📈 Student Analytics & 🛡️ Admin Dashboard (`login.html`, `student_analytics.html`, `lecturer_dashboard.html`)**:
  - Zero-flash pre-paint auth gate (`assets/js/auth.js`) with 3-Layer Student Registration (Matric + Active Access Code + 6-Digit Email TAC, 10-min single-use) and **4-layer auto-UPPERCASE** on Full Name, Matric No., and Class.
  - **🔒 Server-verified Staff/Admin sessions:** the user list (`?action=list`) and all admin endpoints require a token issued at online Staff/Admin login (6 h); students and logged-out visitors are refused.
  - **🚪 No auto-login after browser restart:** closing the browser ends the login, so shared lab PCs do not reopen the previous user's session.
  - **⏱️ Idle Auto-Logout:** users are logged out after 30 minutes of inactivity by default (all tabs counted, embedded YouTube/Casio iframes count as active); the period (5–1440 min, currently **120 min** live) is adjustable by Admins in the Admin Dashboard.
  - **⏱️ Persistent Study Time & Heartbeats (`assets/js/tracker.js`):** reading time accumulates across visits and is logged at 30 s, 90 s and then every 2 min (plus `sendBeacon` on page hide); `Code.gs` updates the same reading row in place within 2 h. Student Analytics shows a **`Study Time`** column, sort and CSV field.
  - **🧑‍🎓 Login / Register safeguards (`login.html`, `Code.gs`):** identifiers ignore spaces, letter case and invisible pasted characters; a 6-digit TAC typed as login ID or email is caught with a guide; submit buttons lock while a request is in flight (no double registration); repeat submits after a successful registration and matric numbers reused with another email are logged clearly in `Login_Logs`.
  - **📈 Student Progress Matrix & Class Analytics (`student_analytics.html`)** for `admin` & `staff`: filter by class (including 0-activity students), natural Matric No. sorting, 4 dynamic class KPI cards, 2 pure HTML/CSS achievement charts, 1-row-per-student T1–T5 progress matrix, individual activity timeline modal, and Class CSV export.
  - **Admin Dashboard** restricted strictly to `role === 'admin'` (Add, Edit, Assign Role/Level, Suspend/Activate, and Remove users; Dynamic Access Code & Academic Session Manager; separated Student vs Admin/Staff tables; **numbered table pagination `10 / 25 / 50 / All`**, Class filter & natural Matric sorting; **1-click Padlet-ready Student Progress Report (PDF)**; privacy-safe **`Login_Logs` Attempt Monitor**; `Chatbot_Logs` audit viewer; CSV export; 1-click Copy `Code.gs`).
  - **🙈 No example credentials on the login page:** every field uses generic placeholder text, so no real admin code, email or student details are shown.
  - Regular `staff` accounts access Course Content, Student Analytics, and Live Classroom Slides.
- **Interactive Glossary (`glossary.html`) & Global Search (`/`)**: 32 searchable EET terms and instant modal search across all topics.
- **Option B Fallback (`fallback-content/`)**: Plain-text notes & Google Forms–ready quiz banks (`topic1..5-notes-and-quiz.txt`).

---

## 📁 Repository Structure
```text
├── AGENTS.md, HANDOVER_SYNC.md, README.md
├── index.html, topic1..5.html, tutorial1_1..4_1.html, glossary.html, login.html
├── diagnostic.html, topic1..5_diagnostic.html, diagnostic_analytics.html
├── my_achievements.html, calculator_guide.html
├── lecturer_dashboard.html, student_analytics.html, interactive_slides.html, circuits_lab.html
├── assets/
│   ├── css/      (style.css, components.css, eet-extras.css)
│   ├── js/       (auth-config.js, auth.js, tracker.js, app.js, calc-checker.js, graph-engine.js, eet-chatbot.js, ...)
│   ├── img/      (pmm-logo.png)
│   ├── slides/   (6 official PDF decks; circuits follow IEC 60617)
│   └── video/    (001-how-single-phase-transformer-works.mp4)
├── google-sheets/
│   └── Code.gs   (100% pure-ASCII multi-tab Google Apps Script backend: Users, Access_Codes, Academic_Sessions, Rekod_Kemajuan_Kuiz, Diagnostic_Records, Chatbot_Logs, Login_Logs)
├── fallback-content/
│   └── topic1..5-notes-and-quiz.txt
└── scripts/
    ├── build_all.js, quality_check.js
    └── build_*.js, extra_notes_sections.js
```

---

## 🚀 How to Rebuild & Verify
All HTML pages are generated from `scripts/build_*.js`. Never edit generated `.html` files directly:
```bash
node scripts/build_all.js
node scripts/quality_check.js   # Must report: Total failures: 0
```

> **Windows + OneDrive Git Tip:** When committing/pushing from a OneDrive-synced folder on Windows, pass `-c windows.appendAtomically=false` to `git commit` and `git push` to avoid `.git/logs/HEAD: Invalid argument` reflog errors.

### Hosting & Multi-PC Handover
- Hosted purely as a static site on **GitHub Pages** (`main` branch).
- Backend sync powered by **Google Apps Script** (`google-sheets/Code.gs`) connected to Google Sheets.
- After any `Code.gs` change, deploy it in Apps Script as a **New version** (Deploy → Manage deployments → ✏️ Edit → Version: New version). The script owner must have granted the **Send email as you** permission for Email TAC to work (see `HANDOVER_SYNC.md` §3A).
- See [`AGENTS.md`](AGENTS.md) for workspace guardrails and [`HANDOVER_SYNC.md`](HANDOVER_SYNC.md) for multi-PC handover status and live endpoints.

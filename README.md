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
  - **Collapsible Left Sidebar (`❮ Hide` / `☰ Show Topic Contents ❯`)** with `localStorage` persistence, **sequential section locking** (`🔒 Complete previous section first`), per-account progress isolation (`::email`), active study timer, and verified auto-logging to Google Sheets.
  - **Topic 1 (Basic Electrical Principles):** 1.1–1.4 + AC-to-DC Rectifier Lab, DC R–L–C Transient Lab, Ohm's Law Simulator + **1.5 Three-Phase Star (Y) & Delta (Δ) with Live 120° Canvas** + **1.6 Power Factor Correction (PFC)** + **📋 Tutorial 1.1 (`tutorial1_1.html`)**: Lecturer-released timed 60-minute assessment with 5 unique Matric-seeded DC circuit problems (**100-question bank across 6 topologies** + Lecturer-only official answer key), printable Question Sheet download, per-question handwritten OCR photo grading, and AI/digital cheat detection with automatic 50% mark deduction.
  - **Topic 2 (Electromagnetism & Transformers):** 2.1–2.4 + Embedded Figure 2.2 Transformer Video (`assets/video/`), Faraday/Lenz & Solenoid Flux Labs + **2.5–2.9 DC vs AC R–C / R–L / R–L–C** + **2.10 🔒 Fixed-Value Interactive Circuit Reference Studio (24 locked combinations across 4 topologies)**.
  - **Topic 3 (Electrical Machines):** 3.1–3.4 + Animated 3-Phase Induction Motor Canvas & Slip Calculator + **3.5 DOL vs Star–Delta Starting** + **3.6 VFD & Affinity Laws**.
  - **Topic 4 (Basic Digital Electronics & Motor Drivers):** 4.1–4.4 + Interactive Logic Gate Simulator + H-Bridge Q1–Q4 Motor Driver Lab.
  - **Topic 5 (Electrical Measurement & Instrumentation):** 5.1–5.3 + 4-Band Resistor Colour Code Decoder & DMM Safety Trainer + **5.4 Electrical Protection & Earthing** + **5.5 Malaysian Cable Sizing**.
- **📸 3-Submission Photo-Scan OCR Working Checker (`assets/js/calc-checker.js`)**: Client-side Tesseract.js v5 OCR scanner with automated image-quality/handwriting diagnostics and a strict **3-submission limit** per student per module.
- **📡 8K-Sharp Live Classroom Slides (`interactive_slides.html`)**: PDF.js vector viewer for all 6 official PDF decks (`assets/slides/*.pdf`), offline 52-slide native vector fallback, and real-time MQTT classroom sync (`pmm/djj20263/live/`).
- **🔐 3-Layer Auth, 📈 Student Analytics & 🛡️ Admin Dashboard (`login.html`, `student_analytics.html`, `lecturer_dashboard.html`)**:
  - Zero-flash pre-paint auth gate (`assets/js/auth.js`) with 3-Layer Student Registration (Matric + Active Access Code + 6-Digit Email TAC, 10-min single-use) and **4-layer auto-UPPERCASE** on Full Name, Matric No., and Class.
  - **🔒 Server-verified Staff/Admin sessions:** the user list (`?action=list`) and all admin endpoints require a token issued at online Staff/Admin login (6 h); students and logged-out visitors are refused.
  - **🚪 No auto-login after browser restart:** closing the browser ends the login, so shared lab PCs do not reopen the previous user's session.
  - **⏱️ Idle Auto-Logout:** users are logged out after 30 minutes of inactivity by default (all tabs counted); the period (5–1440 min) is adjustable by Admins in the Admin Dashboard.
  - **📈 Student Progress Matrix & Class Analytics (`student_analytics.html`)** for `admin` & `staff`: filter by class (including 0-activity students), natural Matric No. sorting, 4 dynamic class KPI cards, 2 pure HTML/CSS achievement charts, 1-row-per-student T1–T5 progress matrix, individual activity timeline modal, and Class CSV export.
  - **Admin Dashboard** restricted strictly to `role === 'admin'` (Add, Edit, Assign Role/Level, Suspend/Activate, and Remove users; Dynamic Access Code Manager; separated Student vs Admin/Staff tables; CSV export; 1-click Copy `Code.gs`).
  - **🙈 No example credentials on the login page:** every field uses generic placeholder text, so no real admin code, email or student details are shown.
  - Regular `staff` accounts access Course Content, Student Analytics, and Live Classroom Slides.
- **Interactive Glossary (`glossary.html`) & Global Search (`/`)**: 32 searchable EET terms and instant modal search across all topics.
- **Option B Fallback (`fallback-content/`)**: Plain-text notes & Google Forms–ready quiz banks (`topic1..5-notes-and-quiz.txt`).

---

## 📁 Repository Structure
```text
├── AGENTS.md, HANDOVER_SYNC.md, README.md
├── index.html, topic1..5.html, glossary.html, login.html
├── lecturer_dashboard.html, student_analytics.html, interactive_slides.html, circuits_lab.html
├── assets/
│   ├── css/      (style.css, components.css, eet-extras.css)
│   ├── js/       (auth-config.js, auth.js, tracker.js, app.js, calc-checker.js, ...)
│   ├── img/      (pmm-logo.png)
│   ├── slides/   (6 official PDF decks; circuits follow IEC 60617)
│   └── video/    (001-how-single-phase-transformer-works.mp4)
├── google-sheets/
│   └── Code.gs   (100% pure-ASCII 4-tab Google Apps Script backend)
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

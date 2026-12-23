# DJJ20263 Interactive Learning Course — Workspace Rules

## HTML Generator Build Scripts (`scripts/build_*.js`)

- **Do not edit generated `.html` files directly** when a corresponding `scripts/build_*.js` script exists (`scripts/build_login.js`, `scripts/build_dashboard.js`, `scripts/build_student_analytics.js`, `scripts/build_slides.js`, `scripts/build_index_page.js`, `scripts/build_topic*.js`, `scripts/build_circuits_lab.js`, `scripts/build_glossary.js`). Edit the generator script and rebuild.
- **Escape inline `<script>` strings safely inside template literals**:
  - Never write `\'` inside a single-quoted inline JS string within a `` `...` `` template literal — Node.js strips the single backslash during generation, producing an unescaped `'` and a fatal `SyntaxError` in the generated HTML.
  - Wrap strings containing apostrophes in double quotes (`"..."`) or double-escape (`\\'`).
- **No credentials in login UI:** Labels, placeholders and hints on `login.html` (Student, Staff and Admin) must never show a real or example admin code, email, matric number, name, class or TAC. Use generic text such as `Enter your matric number` or `Enter admin code or PMM email` (PR #6, #7).
- **Sync initial UI state on load**: For dropdown- or tab-driven views (such as `#role-dropdown` on `login.html`), call the view-sync function on initial page load as well as on `change` events so hash routes and browser-restored form states always match the rendered section.

## Mandatory Build & Verification

- After editing any `scripts/build_*.js` script or JS asset:
  1. Rebuild the affected page(s) (e.g., `node scripts/build_login.js` or `node scripts/build_all.js`).
  2. Run `node scripts/quality_check.js` and confirm **0 failures**, including the `vm.Script` syntax check on all inline `<script>` blocks across every generated `.html` page.

## SVG Schematics & Canvas Graphs

- **No wires shorting across plates:** Never draw a single continuous `<line>` across a DC battery or capacitor symbol. Split the wire into two segments terminating cleanly at the outer faces of the plates (verified automatically by `scripts/quality_check.js`).
- **Orthogonal 90° closed-loop wiring:** Route circuit schematic wires strictly horizontally/vertically with clear junction nodes; avoid diagonal connecting wires.
- **Shared SVG helpers:** Place reusable circuit topology SVGs (Series, Parallel, Series–Parallel, Parallel–Series) in `scripts/build_circuit_svgs.js` rather than duplicating inline SVG markup.
- **IEC 60617 symbols & polarity:** Cell/battery = long thin plate (+) and short thick plate (−), with `+`/`−` signs beside the plates and conventional current leaving `+`. Draw diodes, bridge rectifiers, polarised (electrolytic) capacitors and NPN transistors only with the shared helpers `diodeSym`, `bridgeRectifier`, `polarCapV`, `capV`, `npnSym` in `scripts/build_circuit_svgs.js` (bridge: AC on top/bottom corners, both cathodes at `+DC`, both anodes at 0 V). Never place a label on top of a symbol or another label.
- **Slide PDFs (`assets/slides/`):** circuits must follow the same IEC rules. Fix circuits in the source `.pptx` (local `materials/`), then either re-export from PowerPoint or patch only the circuit area into the existing PowerPoint PDF. Never replace a whole deck with a LibreOffice export (equations lose formatting).
- **Baked SVGs in `scripts/extra_notes_sections.js`:** these were extracted from an old generator run and are NOT rebuilt when `build_circuit_svgs.js` changes; re-check them visually after any generator layout change.
- **Academic axes on waveform & engineering plots:** All oscilloscope `<canvas>` plots (AC/DC, 3-phase, rectifier) and inline `<svg>` engineering curves (e.g., DOL vs Star–Delta current, VFD Affinity Laws) must display labelled X-axis and Y-axis with units, zero-line, and numeric scale ticks. When maintaining the plate-shorting check in `scripts/quality_check.js`, restrict perpendicular plate segments to `<= 40 px` so full-width chart gridlines do not trigger false positives.

## Content, Integrated Extensions & Search Index Hygiene

- **Integrated Curriculum (No Extra Notes Nav Link):** Applied industrial extensions (3-Phase Star/Delta, PFC, DC vs AC R–C/R–L/R–L–C, 24-Topology Reference Studio, DOL vs Star–Delta, VFD & Affinity Laws, Electrical Protection, Malaysian Cable Sizing) live in `scripts/extra_notes_sections.js` and are embedded directly into Topics 1, 2, 3, and 5. Keep `circuits_lab.html` as a lightweight redirect directory without adding an `Extra Notes` top-nav link.
- **Keep Search & QA in sync:** Whenever adding new sections or worked examples to any topic, also update `scripts/build_search_index.js` and add corresponding arithmetic verification checks to `scripts/quality_check.js`.
- **100% English ILC UI & Zero Dummy Data:** Keep all website UI text, diagnostics (*"Why Doesn't This Work?"*), quizzes, and email templates in English (retain official names such as *Politeknik Merlimau Melaka* and sheet tab `Rekod_Kemajuan_Kuiz`). Never seed dummy student records/codes or plaintext passwords.
- **Mechanical-Diploma Level & Semantic HTML Math:** Keep circuit theory and worked examples practical and field-oriented for Mechanical Engineering (DKM) students (Ohm's Law, Redraw & Reduce, Pythagoras, Affinity Laws — avoid heavy complex `j`-operator algebra). Format all equations using semantic HTML (`<var>`, `<sub>`, `<sup>`, `<span class="frac">`, HTML entities) with zero raw LaTeX delimiters (`\frac`, `\(`, `$$`).

## Google Apps Script & Admin Dashboard Contract

- **`google-sheets/Code.gs`:** Must remain 100% pure-ASCII and start directly with `var ` on line 1 (never a leading `/**` block comment).
- **Real JSON requests:** All Apps Script `POST` calls must use `Content-Type: text/plain; charset=utf-8` and parse real JSON responses — never use silent `mode: 'no-cors'`.
- **Admin-Only Dashboard, Admin/Staff Analytics & Strict RBAC:** `lecturer_dashboard.html` is titled **Admin Dashboard** and restricted strictly to `role === 'admin'` (via `auth.js` pre-paint gate, `tracker.js` status bar, and the server-side `sessionUser_` token check in `Code.gs` — never trust a browser-sent `actor_email`). `student_analytics.html` (**Student Progress Matrix & Class Analytics**) is restricted pre-paint to `admin` & `staff` (`isStaffOrAdmin`). Regular `staff` accounts access Course Content, Student Analytics, and Live Slides; only designated Course Administrators (such as `JMHZ`) hold dual `admin,staff` roles. Keep students (`studentsTbody`) strictly separated from Admin/Staff (`staffTbody`), and count only `role === 'student'` for student and class KPIs.
- **4-Layer Auto-UPPERCASE & Verified Sequential Progress Logging:** Always enforce `.toUpperCase()` on Full Name, Matric/Registration No., and Class across `login.html`, `lecturer_dashboard.html`, `google-sheets/Code.gs`, and `student_analytics.html` display/CSV. Keep per-account `localStorage` (`::email`), sequential section locking (`🔒 Complete previous section first`), active visibility timer (`document.visibilityState === 'visible'`), and verified JSON auto-logging (`Self-Study Progress`, `Topic Quiz`, `Paper-Work OCR` with `Time: Xm YYs`) in `tracker.js`, `quiz.js`, and `calc-checker.js`.

- **Server-verified sessions (no spoofable actor_email):** Staff/Admin password login returns a `token` (CacheService, 6 h) saved in the session profile. `GET ?action=list`, `GET ?matric=`, Access Code endpoints and `admin_list_*` require a Staff or Admin token; `admin_add/edit/set_role/delete_user`, `admin_reset_password` and `admin_set_idle_timeout` require an Admin token (`sessionUser_`). Send `token` with every dashboard request. Offline SHA-256 login has no token and cannot load student data.
- **No auto-login after browser restart:** `setSession` also writes a session cookie `djj20263_browser_session` (no expiry, path = site folder). The auth gate clears a saved profile when that cookie is missing, so reopening the browser requires a fresh login.
- **Idle Auto-Logout contract:** Keep all session writes going through `EETAuth.setSession` (which also sets/clears `djj20263_last_active`); `tracker.js` `setProfile` must keep delegating to it. The idle period lives server-side in Script Property `IDLE_LOGOUT_MIN` (`get_settings` public GET, `admin_set_idle_timeout` admin-only POST, range 5–1440, default 30) and is cached client-side in `djj20263_idle_logout_min`.
- **Backend address is never taken from a link:** do not read `?api=` or any other URL parameter for the Apps Script address. Everyone uses `DEFAULT_WEB_APP_URL` in `assets/js/auth-config.js`; only the Admin Dashboard may override it for its own browser.
- **Student-supplied data is untrusted:** pass diagnostic submissions through `cleanSubmission()` and escape every field before `innerHTML`.
- **Deploy as New Version:** Any `Code.gs` change only goes live after Apps Script **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. Verify the version number in Apps Script → Executions. `MailApp` (Email TAC) needs the owner's `script.send_mail` permission (see `HANDOVER_SYNC.md` §3A).

## Git & Multi-PC Handover Workflow

- **Exclude raw `materials/` from Git:** Keep heavy source files (`.pptx`, raw media) in local/OneDrive `materials/` only. Copy only lightweight web-ready assets (`assets/slides/*.pdf`, `assets/video/*.mp4`, `assets/img/*`) into `assets/`.
- **Update `HANDOVER_SYNC.md` after every push:** After completing changes and pushing to `origin main`, update `HANDOVER_SYNC.md` with the latest commit hash, summary of changes, and any pending items so work can resume seamlessly on any PC via `git pull origin main`.
- **OneDrive-Safe Git Writes on Windows:** Because this workspace lives inside OneDrive, pass `-c windows.appendAtomically=false` to `git commit` and `git push` (or set it in local `.git/config`) to avoid `.git/logs/HEAD: Invalid argument` reflog errors.

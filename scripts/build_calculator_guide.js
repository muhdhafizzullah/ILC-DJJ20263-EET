const fs = require('fs');
const path = require('path');
const { getHead, getHeader, getFooter, getCommonScripts } = require('./build_helpers');

const extraCss = `
  .cg-wrap { max-width: 1140px; width: 100%; margin: 1.5rem auto; padding: 0 1.25rem; flex: 1; }
  .cg-card {
    background: #FFFFFF; border: 1px solid #C9D3E0; border-radius: 12px;
    padding: 1.3rem 1.45rem; margin-bottom: 1.35rem; box-shadow: var(--shadow-sm);
  }
  .cg-card h2 {
    color: #0B2A4A; font-size: 1.16rem; margin: 0 0 0.85rem;
    border-bottom: 2px solid #E0A526; padding-bottom: 0.35rem;
  }
  .cg-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
  @media (max-width: 820px) { .cg-grid-2 { grid-template-columns: 1fr; } }

  /* Casio fx-570EX Keystroke Pills */
  .ckey {
    display: inline-block; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.8rem; font-weight: 800; padding: 2px 7px; margin: 2px 2px;
    border-radius: 5px; background: #1E293B; color: #F8FAFC;
    border: 1px solid #0F172A; box-shadow: 0 2px 0 #0F172A; vertical-align: middle;
  }
  .ckey-shift { background: #D97706; color: #FFFFFF; border-color: #92400E; box-shadow: 0 2px 0 #92400E; }
  .ckey-alpha { background: #BE123C; color: #FFFFFF; border-color: #881337; box-shadow: 0 2px 0 #881337; }
  .ckey-blue { background: #1F5FA8; color: #FFFFFF; border-color: #0B2A4A; box-shadow: 0 2px 0 #0B2A4A; }
  .ckey-eq { background: #16A34A; color: #FFFFFF; border-color: #14532D; box-shadow: 0 2px 0 #14532D; }

  .cg-tut {
    border: 1.5px solid #CBD5E1; border-radius: 10px; padding: 1rem 1.15rem;
    margin-bottom: 1rem; background: #F8FAFC;
  }
  .cg-tut-title { font-size: 0.98rem; font-weight: 800; color: #0B2A4A; margin-bottom: 0.5rem; }
  .cg-step-box {
    background: #FFFFFF; border: 1px solid #E2E8F0; border-left: 4px solid #1F5FA8;
    border-radius: 7px; padding: 0.65rem 0.85rem; margin: 0.45rem 0; font-size: 0.87rem; line-height: 1.6;
  }
  .cg-keys-box {
    background: #EFF6FB; border: 1px solid #BFDBFE; border-radius: 7px;
    padding: 0.6rem 0.85rem; margin: 0.5rem 0; font-size: 0.84rem; line-height: 1.8;
  }
  .cg-trap-box {
    background: #FEF2F2; border: 1px solid #FCA5A5; border-left: 4px solid #DC2626;
    border-radius: 7px; padding: 0.55rem 0.85rem; margin-top: 0.5rem; font-size: 0.82rem; color: #7F1D1D;
  }
  .cg-conv-row {
    display: flex; flex-wrap: wrap; gap: 0.7rem; align-items: flex-end;
    background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 10px; padding: 0.9rem 1rem; margin-bottom: 0.8rem;
  }
  .cg-conv-field { display: flex; flex-direction: column; gap: 0.25rem; flex: 1; min-width: 170px; }
  .cg-conv-field label { font-size: 0.78rem; font-weight: 800; color: #0B2A4A; text-transform: uppercase; }
  .cg-conv-field input, .cg-conv-field select {
    padding: 0.5rem 0.7rem; border: 1.5px solid #94A3B8; border-radius: 7px; font-size: 0.92rem; font-weight: 700;
  }
  .cg-drill-q {
    background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 9px;
    padding: 0.85rem 1rem; margin-bottom: 0.75rem;
  }
`;

const html = `${getHead('Casio fx-570EX Scientific Calculator, SI Units & Prefix Guide', extraCss)}
<body>
  ${getHeader('calculator')}

  <main id="main-content" class="cg-wrap">
    <div style="margin-bottom:0.85rem;">
      <a href="index.html" style="font-size:0.88rem; font-weight:700; color:#1F5FA8; text-decoration:none;">&larr; Back to Course Overview</a>
    </div>

    <div class="topic-header">
      <span class="topic-badge">🧮 ESSENTIAL ENGINEERING TOOLKIT &bull; DJJ20263</span>
      <h1 class="topic-title">Casio fx-570EX ClassWiz, SI Units &amp; Prefix Survival Guide</h1>
      <p class="topic-meta">Step-by-step scientific calculator keystrokes, SI prefix &amp; area conversion rules, and the mandatory <strong>Equation &rarr; Substitution &rarr; Final Answer</strong> working format for Diploma Engineering students.</p>
    </div>

    <!-- 1. MANDATORY 3-STEP WORKING DISCIPLINE -->
    <section class="cg-card">
      <h2>1. Golden Rule of Engineering Calculation: Equation &rarr; Substitution &rarr; Answer</h2>
      <p style="font-size:0.89rem; color:#334155; margin-bottom:0.85rem;">
        In DJJ20263 tutorials, diagnostics, and final examinations, <strong>never jump straight to raw numbers</strong>. Writing the symbolic equation first protects your <strong>Method Marks (M)</strong> even if a minor calculator slip occurs.
      </p>
      <div class="cg-grid-2">
        <div style="background:#FEF2F2; border:1.5px solid #FCA5A5; border-radius:10px; padding:0.9rem 1rem; font-size:0.86rem;">
          <div style="font-weight:800; color:#991B1B; margin-bottom:0.4rem;">✗ Avoid (Jumping Straight to Numbers):</div>
          <div style="font-family:monospace; color:#7F1D1D;">12 / 0.04 = 300</div>
          <div style="margin-top:0.45rem; color:#7F1D1D; font-size:0.8rem;">Missing equation, missing unit conversion step (40 mA &rarr; 0.04 A), and missing final SI unit (&Omega;).</div>
        </div>
        <div style="background:#F0FDF4; border:1.5px solid #86EFAC; border-radius:10px; padding:0.9rem 1rem; font-size:0.86rem;">
          <div style="font-weight:800; color:#166534; margin-bottom:0.4rem;">✓ Standard 3-Step Engineering Working:</div>
          <div><strong>Step 1 (Unit Check &amp; Equation):</strong> <var>I</var> = 40 mA = 0.04 A; &nbsp; <var>R</var> = <span class="frac"><span class="num"><var>V</var></span><span class="den"><var>I</var></span></span></div>
          <div><strong>Step 2 (Substitution):</strong> <var>R</var> = <span class="frac"><span class="num">12 V</span><span class="den">0.04 A</span></span></div>
          <div><strong>Step 3 (Final Answer + Unit):</strong> <var>R</var> = <strong>300 &Omega;</strong> (0.3 k&Omega;)</div>
        </div>
      </div>
    </section>

    <!-- 1B. LIVE EMBEDDED CASIO FX-570EX SIMULATOR (CALCARIUM) -->
    <section class="cg-card" style="border:2px solid #1F5FA8; background:linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%);">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.65rem; margin-bottom:0.75rem;">
        <h2 style="margin:0; border:none; padding:0;">🖥️ Live Interactive Casio fx-570EX Simulator (Practise Directly In-Page)</h2>
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
          <button type="button" id="btn-toggle-sim-frame" class="sim-btn" style="background:#0B2A4A; color:#FFE6A8; font-size:0.83rem; font-weight:800;">🔽 Hide Simulator</button>
          <a href="https://simulator.zeepora.com/casio/fx-570ex/" target="_blank" rel="noopener noreferrer" class="sim-btn" style="background:#1F5FA8; color:#FFFFFF; text-decoration:none; font-size:0.83rem; font-weight:700;">↗ Open Fullscreen Simulator</a>
        </div>
      </div>
      <p style="font-size:0.85rem; color:#475569; margin:0 0 0.75rem;">
        Use the live Casio fx-570EX simulator below to follow the setup steps and 6 DJJ20263 keystroke tutorials directly on screen. <em>If the embedded frame is blocked by your browser or network, click <strong>Open Fullscreen Simulator</strong> above.</em>
      </p>
      <div id="fx570-frame-wrap" style="border:1.5px solid #CBD5E1; border-radius:10px; overflow:hidden; background:#0F172A;">
        <iframe
          src="https://simulator.zeepora.com/casio/fx-570ex/"
          title="Casio fx-570EX ClassWiz Scientific Calculator Simulator (Calcarium)"
          loading="lazy"
          style="width:100%; height:640px; border:0; display:block;"
          allow="fullscreen">
        </iframe>
      </div>
    </section>

    <!-- 2. CASIO FX-570EX ESSENTIAL SETUP -->
    <section class="cg-card">
      <h2>2. Casio fx-570EX ClassWiz: 4 Essential Setup Checks Before Every Class / Exam</h2>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>Setting / Feature</th><th>Casio fx-570EX Keystrokes</th><th>Why It Matters in DJJ20263</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Natural Textbook Display (MathI/MathO)</strong></td>
              <td><kbd class="ckey ckey-shift">SHIFT</kbd> <kbd class="ckey">MENU</kbd> <kbd class="ckey">1</kbd> <kbd class="ckey">1</kbd></td>
              <td>Lets you type fractions <span class="frac"><span class="num">a</span><span class="den">b</span></span> and square roots exactly as written on paper.</td>
            </tr>
            <tr>
              <td><strong>2. Degree Mode (<code>D</code> on screen)</strong></td>
              <td><kbd class="ckey ckey-shift">SHIFT</kbd> <kbd class="ckey">MENU</kbd> <kbd class="ckey">2</kbd> <kbd class="ckey">1</kbd></td>
              <td>Ensures trigonometry (cos &theta;, sin &theta; in power factor &amp; work) uses Degrees, not Radians.</td>
            </tr>
            <tr>
              <td><strong>3. Fraction &harr; Decimal Toggle</strong></td>
              <td><kbd class="ckey ckey-blue">S&hArr;D</kbd></td>
              <td>Converts fraction results like <code>1/4</code> immediately into decimal <code>0.25</code>.</td>
            </tr>
            <tr>
              <td><strong>4. Engineering Prefix Shift (<code>ENG</code>)</strong></td>
              <td><kbd class="ckey ckey-blue">ENG</kbd> (step down) &nbsp;|&nbsp; <kbd class="ckey ckey-shift">SHIFT</kbd> <kbd class="ckey ckey-blue">ENG</kbd> (step up)</td>
              <td>Shifts answers in powers of 3 (<code>&times;10&sup3;</code> = k, <code>&times;10&sup6;</code> = M, <code>&times;10&minus;&sup3;</code> = m, <code>&times;10&minus;&sup6;</code> = &mu;).</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 3. SI PREFIX LADDER + INTERACTIVE CONVERTER -->
    <section class="cg-card">
      <h2>3. SI Prefix Ladder, Area Conversions (mm&sup2; / cm&sup2;) &amp; Interactive Converter</h2>
      <div class="eet-table-wrap">
        <table class="eet-table">
          <thead>
            <tr><th>Prefix</th><th>Symbol</th><th>Power of 10</th><th>Casio fx-570EX Input</th><th>DJJ20263 Example</th></tr>
          </thead>
          <tbody>
            <tr><td><strong>Mega</strong></td><td><strong>M</strong></td><td>10<sup>6</sup> (1 000 000)</td><td>Value <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd> <kbd class="ckey">6</kbd></td><td>12.42 MJ = 12.42 &times; 10<sup>6</sup> J</td></tr>
            <tr><td><strong>kilo</strong></td><td><strong>k</strong></td><td>10<sup>3</sup> (1 000)</td><td>Value <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd> <kbd class="ckey">3</kbd></td><td>2.5 k&Omega; = 2.5 &times; 10<sup>3</sup> &Omega; = 2500 &Omega;</td></tr>
            <tr style="background:#EFF6FB;"><td><strong>Base Unit</strong></td><td>&mdash;</td><td><strong>10<sup>0</sup> (1)</strong></td><td>Plain number</td><td>V, A, &Omega;, W, Wb, T, m, s</td></tr>
            <tr><td><strong>centi</strong></td><td><strong>c</strong></td><td>10<sup>&minus;2</sup> (0.01)</td><td>Value <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd> <kbd class="ckey">(&minus;)</kbd> <kbd class="ckey">2</kbd></td><td>40 cm = 0.40 m &nbsp;|&nbsp; <strong>4 cm&sup2; = 4 &times; 10<sup>&minus;4</sup> m&sup2;</strong></td></tr>
            <tr><td><strong>milli</strong></td><td><strong>m</strong></td><td>10<sup>&minus;3</sup> (0.001)</td><td>Value <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd> <kbd class="ckey">(&minus;)</kbd> <kbd class="ckey">3</kbd></td><td>40 mA = 0.04 A &nbsp;|&nbsp; <strong>500 mm&sup2; = 500 &times; 10<sup>&minus;6</sup> m&sup2;</strong></td></tr>
            <tr><td><strong>micro</strong></td><td><strong>&mu;</strong></td><td>10<sup>&minus;6</sup> (0.000001)</td><td>Value <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd> <kbd class="ckey">(&minus;)</kbd> <kbd class="ckey">6</kbd></td><td>100 &mu;F = 100 &times; 10<sup>&minus;6</sup> F = 0.0001 F</td></tr>
          </tbody>
        </table>
      </div>

      <h3 style="font-size:0.96rem; color:#0B2A4A; margin:1rem 0 0.5rem;">🔧 Interactive SI Prefix &amp; Area Unit Converter (with Casio fx-570EX Keystrokes)</h3>
      <div class="cg-conv-row">
        <div class="cg-conv-field">
          <label for="conv-val">Enter Value</label>
          <input type="number" step="any" id="conv-val" value="500">
        </div>
        <div class="cg-conv-field" style="flex:1.6;">
          <label for="conv-type">Conversion Type</label>
          <select id="conv-type">
            <option value="mm2_m2" selected>Area: mm² &rarr; m² (&times; 10⁻⁶)</option>
            <option value="cm2_m2">Area: cm² &rarr; m² (&times; 10⁻⁴)</option>
            <option value="mm_m">Length: mm &rarr; m (&times; 10⁻³)</option>
            <option value="mA_A">Current: mA &rarr; A (&times; 10⁻³)</option>
            <option value="mWb_Wb">Magnetic Flux: mWb &rarr; Wb (&times; 10⁻³)</option>
            <option value="uF_F">Capacitance: µF &rarr; F (&times; 10⁻⁶)</option>
            <option value="kOhm_Ohm">Resistance: kΩ &rarr; Ω (&times; 10³)</option>
            <option value="kmh_ms">Speed: km/h &rarr; m/s (&divide; 3.6)</option>
            <option value="gcm3_kgm3">Density: g/cm³ &rarr; kg/m³ (&times; 1000)</option>
          </select>
        </div>
      </div>
      <div id="conv-output" class="cg-keys-box"></div>
    </section>

    <!-- 4. SIX STEP-BY-STEP CASIO FX-570EX TUTORIALS -->
    <section class="cg-card">
      <h2>4. Six Step-by-Step Casio fx-570EX Tutorials for DJJ20263</h2>

      <div class="cg-tut">
        <div class="cg-tut-title">Tutorial 1: Dividing Powers of 10 &amp; Area Conversions (Topic 2 Magnetic Flux Density)</div>
        <div class="cg-step-box">
          <strong>Step 1 — Convert Prefixes to Powers of 10:</strong><br>
          &Phi; = 0.25 mWb = 0.25 &times; 10<sup>&minus;3</sup> Wb<br>
          A = 500 mm<sup>2</sup> = 500 &times; 10<sup>&minus;6</sup> m<sup>2</sup><br>
          <strong>Step 2 — Equation &amp; Substitution:</strong><br>
          <var>B</var> = <span class="frac"><span class="num"><var>&Phi;</var></span><span class="den"><var>A</var></span></span><br>
          <var>B</var> = <span class="frac"><span class="num">0.25 &times; 10<sup>&minus;3</sup> Wb</span><span class="den">500 &times; 10<sup>&minus;6</sup> m<sup>2</sup></span></span><br>
          <var>B</var> = <strong>0.5 T</strong>
        </div>
        <div class="cg-keys-box">
          <strong>Casio fx-570EX Keys:</strong>
          <kbd class="ckey ckey-blue">&blacksquare;/&square;</kbd>
          <kbd class="ckey">0</kbd><kbd class="ckey">.</kbd><kbd class="ckey">2</kbd><kbd class="ckey">5</kbd> <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd> <kbd class="ckey">(&minus;)</kbd><kbd class="ckey">3</kbd>
          <kbd class="ckey">&darr;</kbd>
          <kbd class="ckey">5</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd> <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd> <kbd class="ckey">(&minus;)</kbd><kbd class="ckey">6</kbd>
          <kbd class="ckey ckey-eq">=</kbd> &rarr; <code>0.5</code> (T)
        </div>
        <div class="cg-trap-box">
          <strong>⚠️ Common Trap:</strong> Never type <code>0.25 &times; 10 ^ -3 &divide; 500 &times; 10 ^ -6</code> without the fraction key <kbd class="ckey ckey-blue">&blacksquare;/&square;</kbd> or brackets! Your calculator will multiply by <code>10⁻⁶</code> instead of dividing, giving <code>5 &times; 10⁻¹³</code> (wrong by 10<sup>12</sup>!). Always use <kbd class="ckey ckey-blue">&blacksquare;/&square;</kbd> and <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd>.
        </div>
      </div>

      <div class="cg-tut">
        <div class="cg-tut-title">Tutorial 2: Parallel Resistance Using the Reciprocal Key <kbd class="ckey ckey-blue">x⁻¹</kbd> (Topic 1)</div>
        <div class="cg-step-box">
          <strong>Equation:</strong> <span class="frac"><span class="num">1</span><span class="den"><var>R<sub>T</sub></var></span></span> = <span class="frac"><span class="num">1</span><span class="den"><var>R<sub>1</sub></var></span></span> + <span class="frac"><span class="num">1</span><span class="den"><var>R<sub>2</sub></var></span></span><br>
          <strong>Rearranged for Calculator:</strong> <var>R<sub>T</sub></var> = (<var>R<sub>1</sub></var><sup>&minus;1</sup> + <var>R<sub>2</sub></var><sup>&minus;1</sup>)<sup>&minus;1</sup><br>
          <strong>Substitution:</strong> <var>R<sub>T</sub></var> = ((6 &Omega;)<sup>&minus;1</sup> + (12 &Omega;)<sup>&minus;1</sup>)<sup>&minus;1</sup><br>
          <var>R<sub>T</sub></var> = <strong>4 &Omega;</strong>
        </div>
        <div class="cg-keys-box">
          <strong>Casio fx-570EX Keys:</strong>
          <kbd class="ckey">(</kbd> <kbd class="ckey">6</kbd><kbd class="ckey ckey-blue">x⁻¹</kbd> <kbd class="ckey">+</kbd> <kbd class="ckey">1</kbd><kbd class="ckey">2</kbd><kbd class="ckey ckey-blue">x⁻¹</kbd> <kbd class="ckey">)</kbd> <kbd class="ckey ckey-blue">x⁻¹</kbd> <kbd class="ckey ckey-eq">=</kbd> &rarr; <code>4</code> (&Omega;)
        </div>
        <div class="cg-trap-box">
          <strong>⚠️ Sanity Check:</strong> Parallel total resistance <var>R<sub>T</sub></var> must ALWAYS be smaller than the smallest branch resistor (here 4 &Omega; &lt; 6 &Omega;). If you get <code>0.25</code>, you forgot the final <kbd class="ckey ckey-blue">x⁻¹</kbd>!
        </div>
      </div>

      <div class="cg-tut">
        <div class="cg-tut-title">Tutorial 3: Square Root After Rearranging <var>P = I&sup2;R</var> (Topic 1)</div>
        <div class="cg-step-box">
          <strong>Original Equation:</strong> <var>P</var> = <var>I</var><sup>2</sup> &times; <var>R</var><br>
          <strong>Rearranged:</strong> <var>I</var> = &radic;(<span class="frac"><span class="num"><var>P</var></span><span class="den"><var>R</var></span></span>)<br>
          <strong>Substitution:</strong> <var>I</var> = &radic;(<span class="frac"><span class="num">100 W</span><span class="den">4 &Omega;</span></span>)<br>
          <var>I</var> = &radic;(25 A<sup>2</sup>) = <strong>5 A</strong>
        </div>
        <div class="cg-keys-box">
          <strong>Casio fx-570EX Keys:</strong>
          <kbd class="ckey ckey-blue">&radic;&blacksquare;</kbd> <kbd class="ckey ckey-blue">&blacksquare;/&square;</kbd> <kbd class="ckey">1</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd> <kbd class="ckey">&darr;</kbd> <kbd class="ckey">4</kbd> <kbd class="ckey ckey-eq">=</kbd> &rarr; <code>5</code> (A)
        </div>
      </div>

      <div class="cg-tut">
        <div class="cg-tut-title">Tutorial 4: Multi-Term Denominator Brackets (Thermal Energy &amp; Induction Motor)</div>
        <div class="cg-step-box">
          <strong>Original Equation:</strong> <var>Q</var> = <var>m &times; c &times; &Delta;&theta;</var><br>
          <strong>Rearranged:</strong> <var>m</var> = <span class="frac"><span class="num"><var>Q</var></span><span class="den"><var>c &times; &Delta;&theta;</var></span></span><br>
          <strong>Substitution:</strong> <var>m</var> = <span class="frac"><span class="num">42 000 J</span><span class="den">4200 J/kg&deg;C &times; 20 &deg;C</span></span><br>
          <var>m</var> = <strong>0.5 kg</strong>
        </div>
        <div class="cg-keys-box">
          <strong>Casio fx-570EX Keys:</strong>
          <kbd class="ckey ckey-blue">&blacksquare;/&square;</kbd> <kbd class="ckey">4</kbd><kbd class="ckey">2</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd> <kbd class="ckey">&darr;</kbd> <kbd class="ckey">4</kbd><kbd class="ckey">2</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd> <kbd class="ckey">&times;</kbd> <kbd class="ckey">2</kbd><kbd class="ckey">0</kbd> <kbd class="ckey ckey-eq">=</kbd> <kbd class="ckey ckey-blue">S&hArr;D</kbd> &rarr; <code>0.5</code> (kg)
        </div>
        <div class="cg-trap-box">
          <strong>⚠️ Common Trap:</strong> Typing <code>42000 &divide; 4200 &times; 20</code> gives <code>200 kg</code> (400&times; too big!). Always use the fraction key <kbd class="ckey ckey-blue">&blacksquare;/&square;</kbd> or brackets <code>(4200 &times; 20)</code>.
        </div>
      </div>

      <div class="cg-tut">
        <div class="cg-tut-title">Tutorial 5: Entering Permeability Constant <var>&mu;<sub>0</sub> = 4&pi; &times; 10<sup>&minus;7</sup></var> (Topic 2)</div>
        <div class="cg-step-box">
          <strong>Original Equation:</strong> <var>B</var> = <var>&mu;<sub>0</sub> &times; &mu;<sub>r</sub> &times; H</var><br>
          <strong>Substitution:</strong> <var>B</var> = (4&pi; &times; 10<sup>&minus;7</sup> H/m) &times; 1000 &times; 500 At/m<br>
          <var>B</var> = <strong>0.628 T</strong>
        </div>
        <div class="cg-keys-box">
          <strong>Casio fx-570EX Keys:</strong>
          <kbd class="ckey">4</kbd> <kbd class="ckey ckey-shift">SHIFT</kbd> <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd> <em>(&pi;)</em> <kbd class="ckey">&times;</kbd> <kbd class="ckey">1</kbd> <kbd class="ckey ckey-blue">&times;10<sup>x</sup></kbd> <kbd class="ckey">(&minus;)</kbd><kbd class="ckey">7</kbd> <kbd class="ckey">&times;</kbd> <kbd class="ckey">1</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd> <kbd class="ckey">&times;</kbd> <kbd class="ckey">5</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd> <kbd class="ckey ckey-eq">=</kbd> <kbd class="ckey ckey-blue">S&hArr;D</kbd> &rarr; <code>0.6283</code> (T)
        </div>
      </div>

      <div class="cg-tut">
        <div class="cg-tut-title">Tutorial 6: Percentage Slip &amp; Using <kbd class="ckey ckey-blue">ENG</kbd> to Read mA / k&Omega; (Topic 3)</div>
        <div class="cg-step-box">
          <strong>Original Equation:</strong> <var>%s</var> = <span class="frac"><span class="num"><var>N<sub>s</sub> &minus; N<sub>r</sub></var></span><span class="den"><var>N<sub>s</sub></var></span></span> &times; 100%<br>
          <strong>Substitution:</strong> <var>%s</var> = <span class="frac"><span class="num">1500 rpm &minus; 1440 rpm</span><span class="den">1500 rpm</span></span> &times; 100%<br>
          <var>%s</var> = <strong>4%</strong> &nbsp;(decimal slip <var>s</var> = 0.04)
        </div>
        <div class="cg-keys-box">
          <strong>Casio fx-570EX Keys:</strong>
          <kbd class="ckey ckey-blue">&blacksquare;/&square;</kbd> <kbd class="ckey">1</kbd><kbd class="ckey">5</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd> <kbd class="ckey">&minus;</kbd> <kbd class="ckey">1</kbd><kbd class="ckey">4</kbd><kbd class="ckey">4</kbd><kbd class="ckey">0</kbd> <kbd class="ckey">&darr;</kbd> <kbd class="ckey">1</kbd><kbd class="ckey">5</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd> <kbd class="ckey">&rarr;</kbd> <kbd class="ckey">&times;</kbd> <kbd class="ckey">1</kbd><kbd class="ckey">0</kbd><kbd class="ckey">0</kbd> <kbd class="ckey ckey-eq">=</kbd> &rarr; <code>4</code> (%)
        </div>
      </div>
    </section>

    <!-- 5. MINI 5-QUESTION CALCULATOR PRACTICE DRILL -->
    <section class="cg-card">
      <h2>5. Quick 5-Question Casio fx-570EX Practice Drill</h2>
      <p style="font-size:0.86rem; color:#475569; margin-bottom:0.85rem;">Use your Casio fx-570EX to solve these 5 items, then click <strong>Check My Calculator Answers</strong> to verify your keystrokes.</p>
      <div id="drill-list"></div>
      <button type="button" id="btn-check-drill" class="sim-btn" style="background:#16A34A; color:#FFFFFF; font-weight:800; padding:0.65rem 1.25rem;">✓ Check My Calculator Answers</button>
      <div id="drill-summary" style="margin-top:0.7rem; font-size:0.9rem; font-weight:800;"></div>
    </section>
  </main>

  ${getFooter()}
  ${getCommonScripts()}
  <script>
    (function() {
      var CONV_MAP = {
        mm2_m2: { factor: 1e-6, unit: 'm²', exp: '-6', keys: '×10ˣ (−) 6' },
        cm2_m2: { factor: 1e-4, unit: 'm²', exp: '-4', keys: '×10ˣ (−) 4' },
        mm_m: { factor: 1e-3, unit: 'm', exp: '-3', keys: '×10ˣ (−) 3' },
        mA_A: { factor: 1e-3, unit: 'A', exp: '-3', keys: '×10ˣ (−) 3' },
        mWb_Wb: { factor: 1e-3, unit: 'Wb', exp: '-3', keys: '×10ˣ (−) 3' },
        uF_F: { factor: 1e-6, unit: 'F', exp: '-6', keys: '×10ˣ (−) 6' },
        kOhm_Ohm: { factor: 1e3, unit: 'Ω', exp: '3', keys: '×10ˣ 3' },
        kmh_ms: { factor: 1 / 3.6, unit: 'm/s', exp: null, keys: '÷ 3.6' },
        gcm3_kgm3: { factor: 1000, unit: 'kg/m³', exp: '3', keys: '× 1000' }
      };

      function updateConverter() {
        var val = parseFloat(document.getElementById('conv-val').value);
        var key = document.getElementById('conv-type').value;
        var out = document.getElementById('conv-output');
        var meta = CONV_MAP[key];
        if (isNaN(val) || !meta) { out.textContent = 'Enter a valid number above.'; return; }
        var res = val * meta.factor;
        var sci = res !== 0 ? res.toExponential(3) : '0';
        var decStr = Math.abs(res) >= 0.0001 && Math.abs(res) < 1e7 ? Number(res.toPrecision(6)).toString() : sci;
        out.innerHTML = '<strong>Converted Value:</strong> <span style="font-size:1.05rem; color:#0B2A4A;">' + decStr + ' ' + meta.unit + '</span>'
          + ' &nbsp;|&nbsp; <strong>Scientific:</strong> <code>' + sci + ' ' + meta.unit + '</code>'
          + '<br><strong>Casio fx-570EX Keystrokes:</strong> <kbd class="ckey">' + val + '</kbd> <kbd class="ckey ckey-blue">' + meta.keys + '</kbd> <kbd class="ckey ckey-eq">=</kbd>';
      }

      var DRILL = [
        { id: 1, prompt: 'Use [x⁻¹] to find parallel RT for R1 = 10 Ω and R2 = 15 Ω (answer in Ω):', expected: 6, hint: '( 10 x⁻¹ + 15 x⁻¹ ) x⁻¹ = 6 Ω' },
        { id: 2, prompt: 'Use [■/□] and [×10ˣ] to compute B = (0.3 mWb) / (600 mm²) (answer in T):', expected: 0.5, hint: '[■/□] 0.3 ×10ˣ (−) 3 ↓ 600 ×10ˣ (−) 6 = 0.5 T' },
        { id: 3, prompt: 'Use [√■] to find I = √(P / R) for P = 180 W and R = 5 Ω (answer in A):', expected: 6, hint: '√■ [■/□] 180 ↓ 5 = 6 A' },
        { id: 4, prompt: 'Convert 40 mA to A and compute R = 20 V / 40 mA (answer in Ω):', expected: 500, hint: '[■/□] 20 ↓ 40 ×10ˣ (−) 3 = 500 Ω' },
        { id: 5, prompt: 'Compute synchronous speed Ns = (120 × 50) / 8 (answer in rpm):', expected: 750, hint: '[■/□] 120 × 50 ↓ 8 = 750 rpm' }
      ];

      document.addEventListener('DOMContentLoaded', function() {
        if (window.EETTracker) window.EETTracker.init();
        document.getElementById('conv-val').addEventListener('input', updateConverter);
        document.getElementById('conv-type').addEventListener('change', updateConverter);
        updateConverter();

        var btnTogSim = document.getElementById('btn-toggle-sim-frame');
        var simWrap = document.getElementById('fx570-frame-wrap');
        if (btnTogSim && simWrap) {
          btnTogSim.addEventListener('click', function() {
            var hidden = simWrap.style.display === 'none';
            simWrap.style.display = hidden ? 'block' : 'none';
            btnTogSim.textContent = hidden ? '🔽 Hide Simulator' : '▶️ Show Simulator';
          });
        }

        document.getElementById('drill-list').innerHTML = DRILL.map(function(d) {
          return '<div class="cg-drill-q">'
            + '<div style="font-size:0.88rem; font-weight:700; color:#0B2A4A; margin-bottom:0.4rem;">Q' + d.id + '. ' + d.prompt + '</div>'
            + '<div style="display:flex; gap:0.6rem; align-items:center; flex-wrap:wrap;">'
            + '<input type="number" step="any" id="drill-inp-' + d.id + '" placeholder="Enter answer..." style="padding:0.42rem 0.65rem; border:1.5px solid #94A3B8; border-radius:6px; font-weight:700; width:160px;">'
            + '<span id="drill-fb-' + d.id + '" style="font-size:0.82rem; font-weight:700;"></span>'
            + '</div></div>';
        }).join('');

        document.getElementById('btn-check-drill').addEventListener('click', function() {
          var score = 0;
          DRILL.forEach(function(d) {
            var v = parseFloat(document.getElementById('drill-inp-' + d.id).value);
            var fb = document.getElementById('drill-fb-' + d.id);
            if (!isNaN(v) && Math.abs(v - d.expected) <= Math.max(Math.abs(d.expected) * 0.01, 1e-4)) {
              score++;
              fb.textContent = '✓ Correct! Keystrokes: ' + d.hint;
              fb.style.color = '#166534';
            } else {
              fb.textContent = '✗ Expected ' + d.expected + '. Try: ' + d.hint;
              fb.style.color = '#DC2626';
            }
          });
          var sum = document.getElementById('drill-summary');
          sum.textContent = 'Calculator Drill Score: ' + score + ' / ' + DRILL.length;
          sum.style.color = score === DRILL.length ? '#166534' : '#1F5FA8';
        });
      });
    })();
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, '..', 'calculator_guide.html'), html, 'utf8');
console.log('Generated calculator_guide.html successfully.');

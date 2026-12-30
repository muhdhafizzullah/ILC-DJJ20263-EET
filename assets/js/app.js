/**
 * Main Application Logic for DJJ20263 Electrical and Electronic Technology
 * Politeknik Merlimau Melaka (PMM)
 */

document.addEventListener('DOMContentLoaded', () => {
  // 0. Collapsible Left Sidebar (Topic Contents Hide / Expand)
  const pageWrap = document.querySelector('.page-wrapper');
  const sidebar = pageWrap ? pageWrap.querySelector('.sidebar') : null;
  const contentArea = pageWrap ? pageWrap.querySelector('.content-area') : null;
  if (pageWrap && sidebar && contentArea) {
    const SIDEBAR_KEY = 'djj20263_sidebar_collapsed';
    const titleEl = sidebar.querySelector('.sidebar-title');
    const hideBtn = document.createElement('button');
    hideBtn.type = 'button';
    hideBtn.className = 'sidebar-hide-btn';
    hideBtn.setAttribute('aria-expanded', 'true');
    hideBtn.title = 'Hide Topic Contents to expand reading area';
    hideBtn.innerHTML = '&#x276E; Hide';
    if (titleEl) titleEl.appendChild(hideBtn);

    const expandBar = document.createElement('div');
    expandBar.className = 'sidebar-expand-bar';
    const expandBtn = document.createElement('button');
    expandBtn.type = 'button';
    expandBtn.className = 'sidebar-expand-btn';
    expandBtn.setAttribute('aria-expanded', 'false');
    expandBtn.title = 'Expand Topic Contents sidebar';
    expandBtn.innerHTML = '&#9776; Show Topic Contents &#x276F;';
    expandBar.appendChild(expandBtn);
    contentArea.insertBefore(expandBar, contentArea.firstChild);

    function setSidebarCollapsed(collapsed) {
      pageWrap.classList.toggle('sidebar-collapsed', collapsed);
      hideBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      expandBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      try { localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0'); } catch (e) {}
    }

    hideBtn.addEventListener('click', () => setSidebarCollapsed(true));
    expandBtn.addEventListener('click', () => setSidebarCollapsed(false));

    try {
      if (localStorage.getItem(SIDEBAR_KEY) === '1') setSidebarCollapsed(true);
    } catch (e) {}
  }

  // 0B. Live Page Sync (lecturer cursor, laser and annotations shown to students in real time)
  (function loadLivePageSync() {
    const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const skip = ['login.html', 'interactive_slides.html', 'lecturer_dashboard.html', 'student_analytics.html', 'diagnostic_analytics.html'];
    if (skip.includes(page) || document.querySelector('script[data-eet-live-page]')) return;
    const s = document.createElement('script');
    s.src = 'assets/js/live-page-sync.js';
    s.setAttribute('data-eet-live-page', '1');
    document.head.appendChild(s);
  })();

  // 1. Collapsible Sections (Collapsed by default on load for clean navigation; click header or TOC link to expand)
  const allTopicSections = document.querySelectorAll('.topic-section');
  allTopicSections.forEach(sec => sec.classList.remove('open'));

  function openSectionForTarget(targetEl) {
    if (!targetEl) return;
    const sec = targetEl.classList.contains('topic-section')
      ? targetEl
      : targetEl.closest('.topic-section');
    if (sec && !sec.classList.contains('open')) {
      sec.classList.add('open');
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    }
  }

  function openFromHash(scrollNow) {
    const rawHash = (window.location.hash || '').replace(/^#/, '');
    if (!rawHash) return;
    const target = document.getElementById(decodeURIComponent(rawHash));
    if (!target) return;
    openSectionForTarget(target);
    if (scrollNow) {
      setTimeout(() => {
        try { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
      }, 60);
    }
  }
  openFromHash(true);
  window.addEventListener('hashchange', () => openFromHash(false));

  const sectionHeaders = document.querySelectorAll('.section-header');
  sectionHeaders.forEach(header => {
    header.addEventListener('click', (e) => {
      if (e.target.closest('.section-done-control')) return;
      const section = header.closest('.topic-section');
      if (section) {
        section.classList.toggle('open');
        if (section.classList.contains('open')) {
          try { window.dispatchEvent(new Event('resize')); } catch (err) {}
        }
      }
    });
  });

  // Auto-expand target section when clicking any sidebar TOC link or in-page anchor
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => {
      const id = (link.getAttribute('href') || '').slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      if (target) openSectionForTarget(target);
    });
  });

  // 2. Worked Example Solution Toggle
  const weBtns = document.querySelectorAll('.we-steps-toggle');
  weBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.worked-example');
      if (!card) return;
      const sol = card.querySelector('.we-solution');
      if (!sol) return;
      const isShown = sol.classList.toggle('show');
      btn.textContent = isShown ? 'Hide Step-by-Step Solution' : 'Show Step-by-Step Solution';
    });
  });

  // 3. Self-Check / Predict Widgets
  const predictBtns = document.querySelectorAll('.predict-btn-reveal');
  predictBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const widget = btn.closest('.predict-widget');
      if (!widget) return;
      const revealBox = widget.querySelector('.predict-reveal-box');
      if (!revealBox) return;
      const isHidden = window.getComputedStyle(revealBox).display === 'none';
      if (isHidden) {
        revealBox.classList.add('show');
        revealBox.style.display = 'block';
        btn.textContent = 'Hide Answer';
      } else {
        revealBox.classList.remove('show');
        revealBox.style.display = 'none';
        btn.textContent = 'Reveal Answer & Working';
      }
    });
  });

  // 4. Hint Toggle
  const hintBtns = document.querySelectorAll('.btn-toggle-hint');
  hintBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.card-task');
      if (!card) return;
      const hintContent = card.querySelector('.task-hint-content');
      if (!hintContent) return;
      const isHidden = window.getComputedStyle(hintContent).display === 'none';
      if (isHidden) {
        hintContent.classList.add('show');
        hintContent.style.display = 'block';
        btn.textContent = 'Hide Hint';
      } else {
        hintContent.classList.remove('show');
        hintContent.style.display = 'none';
        btn.textContent = '💡 Show Hint';
      }
    });
  });

  // 5. Global Search Modal
  const searchInput = document.getElementById('global-search-input');
  const searchModal = document.getElementById('search-modal');
  const modalInput = document.getElementById('modal-search-input');
  const modalClose = document.getElementById('modal-search-close');
  const resultsContainer = document.getElementById('modal-search-results');

  function openSearchModal(initialQuery = '') {
    if (!searchModal) return;
    searchModal.classList.add('active');
    if (modalInput) {
      modalInput.value = initialQuery;
      modalInput.focus();
      renderSearchResults(initialQuery);
    }
  }

  function closeSearchModal() {
    if (!searchModal) return;
    searchModal.classList.remove('active');
  }

  if (searchInput) {
    searchInput.addEventListener('focus', () => openSearchModal(searchInput.value));
  }
  if (modalClose) modalClose.addEventListener('click', closeSearchModal);
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearchModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
      e.preventDefault();
      openSearchModal();
    } else if (e.key === 'Escape' && searchModal && searchModal.classList.contains('active')) {
      closeSearchModal();
    }
  });

  if (modalInput) {
    modalInput.addEventListener('input', (e) => renderSearchResults(e.target.value));
  }

  function renderSearchResults(query) {
    if (!resultsContainer) return;
    const cleanQuery = (query || '').trim().toLowerCase();
    if (!cleanQuery) {
      resultsContainer.innerHTML = '<li class="search-result-item" style="color:#718096;">Type keyword to search topics, formulas, components, and glossary...</li>';
      return;
    }
    if (typeof EET_SEARCH_INDEX === 'undefined') {
      resultsContainer.innerHTML = '<li class="search-result-item">Search index loading...</li>';
      return;
    }
    const matches = EET_SEARCH_INDEX.filter(item =>
      item.title.toLowerCase().includes(cleanQuery) ||
      item.snippet.toLowerCase().includes(cleanQuery) ||
      (item.keywords && item.keywords.toLowerCase().includes(cleanQuery))
    ).slice(0, 12);

    if (matches.length === 0) {
      resultsContainer.innerHTML = `<li class="search-result-item" style="color:#718096;">No matching content found for "<strong>${cleanQuery}</strong>".</li>`;
      return;
    }

    let html = '';
    matches.forEach(m => {
      html += `
        <li class="search-result-item">
          <a href="${m.url}">
            <div class="search-result-title">${m.topic ? `<span class="badge" style="background:#EFF6FB;color:#1F5FA8;font-size:0.75rem;padding:2px 6px;border-radius:4px;margin-right:6px;">${m.topic}</span>` : ''}${m.title}</div>
            <div class="search-result-snippet">${m.snippet}</div>
          </a>
        </li>`;
    });
    resultsContainer.innerHTML = html;
  }

  // 7. Universal Figure Fullscreen & Close Lightbox (all SVG/Image figures across Topics 1-5 & Tutorials)
  (function initFigureFullscreen() {
    let lb = document.getElementById('eet-fig-lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.id = 'eet-fig-lightbox';
      lb.className = 'fig-lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', 'Fullscreen Figure Viewer');
      lb.innerHTML = `
        <div class="fig-lightbox-bar">
          <div class="fig-lightbox-title" id="fig-lb-title">Figure Viewer</div>
          <div class="fig-lightbox-actions">
            <button type="button" class="fig-lb-btn" id="fig-lb-zoom-out" title="Zoom Out">➖ Zoom Out</button>
            <button type="button" class="fig-lb-btn" id="fig-lb-zoom-reset" title="Reset Zoom">100%</button>
            <button type="button" class="fig-lb-btn" id="fig-lb-zoom-in" title="Zoom In">➕ Zoom In</button>
            <button type="button" class="fig-lb-close" id="fig-lb-close" title="Close and return to page">✕ Close</button>
          </div>
        </div>
        <div class="fig-lightbox-viewport" id="fig-lb-viewport">
          <div class="fig-lightbox-stage" id="fig-lb-stage"></div>
        </div>
      `;
      document.body.appendChild(lb);
    }

    const titleEl = document.getElementById('fig-lb-title');
    const stageEl = document.getElementById('fig-lb-stage');
    const zoomResetBtn = document.getElementById('fig-lb-zoom-reset');
    let zoomLevel = 1;

    function applyZoom() {
      stageEl.style.transform = zoomLevel === 1 ? 'none' : `scale(${zoomLevel})`;
      if (zoomResetBtn) zoomResetBtn.textContent = Math.round(zoomLevel * 100) + '%';
    }

    function closeLightbox() {
      lb.classList.remove('open');
      stageEl.innerHTML = '';
      lb._sourceMedia = null;
      document.body.style.overflow = '';
    }

    function openLightbox(container) {
      const media = container.querySelector('svg, img');
      if (!media) return;
      const capEl = container.querySelector('.diagram-caption, figcaption');
      const ariaTitle = media.getAttribute('aria-label') || media.getAttribute('alt') || 'Technical Figure';
      const capText = capEl ? capEl.textContent.trim() : '';

      titleEl.textContent = capText || ariaTitle;
      stageEl.innerHTML = '';

      const cloned = media.cloneNode(true);
      if (cloned.tagName && cloned.tagName.toLowerCase() === 'svg') {
        cloned.removeAttribute('width');
        cloned.removeAttribute('height');
        cloned.style.maxWidth = '100%';
      }
      stageEl.appendChild(cloned);
      lb._sourceMedia = media; // lets Live Page Sync map the pointer back to the figure on the page

      if (capText) {
        const capDiv = document.createElement('div');
        capDiv.className = 'fig-lightbox-caption';
        capDiv.textContent = capText;
        stageEl.appendChild(capDiv);
      }

      zoomLevel = 1;
      applyZoom();
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    document.getElementById('fig-lb-close').addEventListener('click', closeLightbox);
    document.getElementById('fig-lb-zoom-in').addEventListener('click', () => {
      zoomLevel = Math.min(3, +(zoomLevel + 0.25).toFixed(2));
      applyZoom();
    });
    document.getElementById('fig-lb-zoom-out').addEventListener('click', () => {
      zoomLevel = Math.max(0.5, +(zoomLevel - 0.25).toFixed(2));
      applyZoom();
    });
    zoomResetBtn.addEventListener('click', () => {
      zoomLevel = 1;
      applyZoom();
    });
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lb.classList.contains('open')) closeLightbox();
    });

    function attachButtons() {
      const candidates = document.querySelectorAll('.diagram-frame, figure, .tut-svg-wrap, #ref-studio-svg');
      candidates.forEach(el => {
        if (el.closest('#eet-fig-lightbox')) return;
        const hasGraphic = !!el.querySelector('svg, img');
        if (!hasGraphic) return;
        if (el.querySelector(':scope > .fig-fs-btn')) return;
        el.classList.add('fig-fs-host');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'fig-fs-btn';
        btn.setAttribute('aria-label', 'View figure in fullscreen');
        btn.title = 'Open figure in fullscreen';
        btn.textContent = '⛶ Fullscreen';
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          openLightbox(el);
        });
        el.insertBefore(btn, el.firstChild);
      });
    }

    attachButtons();
    if (typeof MutationObserver !== 'undefined') {
      let timer = null;
      const obs = new MutationObserver(() => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(attachButtons, 150);
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  })();

  // ------------------------------------------------------------------
  // 5. AUTOMATIC SYMBOL READING GUIDE (GREEK / ELECTRICAL SYMBOLS)
  // ------------------------------------------------------------------
  (function initSymbolReferenceGuide() {
    const SYM_DICT = {
      '\u03C6': { name: 'phi', desc: 'phase angle / magnetic flux' },
      '\u03D5': { name: 'phi', desc: 'phase angle / magnetic flux' },
      '\u03A6': { name: 'capital phi', desc: 'magnetic flux (Wb)' },
      '\u03C9': { name: 'omega', desc: 'angular frequency (rad/s)' },
      '\u03A9': { name: 'omega (ohm)', desc: 'unit of resistance / impedance' },
      '\u03C1': { name: 'rho', desc: 'electrical resistivity' },
      '\u03BC': { name: 'mu', desc: 'micro (10^-6) / permeability' },
      '\u03B5': { name: 'epsilon', desc: 'permittivity (F/m)' },
      '\u03B8': { name: 'theta', desc: 'phase / mechanical angle' },
      '\u03C4': { name: 'tau', desc: 'time constant (s)' },
      '\u03B7': { name: 'eta', desc: 'efficiency (%)' },
      '\u0394': { name: 'delta', desc: 'change / difference' },
      '\u03C0': { name: 'pi', desc: 'constant (~3.1416)' },
      '\u03A3': { name: 'sigma', desc: 'sum of (summation)' },
      '\u03BB': { name: 'lambda', desc: 'wavelength / flux linkage' },
      '\u03B1': { name: 'alpha', desc: 'temperature coeff. / firing angle' },
      '\u03B2': { name: 'beta', desc: 'transistor current gain' },
      '\u2220': { name: 'angle', desc: 'phasor phase angle (deg)' }
    };
    const symChars = Object.keys(SYM_DICT);
    const symRegex = new RegExp('([' + symChars.join('') + '])', 'g');

    function collectSymbols(text) {
      const found = [];
      const seen = new Set();
      for (const ch of text) {
        if (SYM_DICT[ch] && !seen.has(ch)) {
          seen.add(ch);
          found.push(ch);
        }
      }
      return found;
    }

    function appendSymbolNote(container) {
      if (!container || container.querySelector(':scope > .sym-note')) return;
      const found = collectSymbols(container.textContent || '');
      if (found.length === 0) return;
      const note = document.createElement('div');
      note.className = 'sym-note';
      const label = document.createElement('span');
      label.className = 'sym-note-label';
      label.textContent = 'Symbol Note:';
      note.appendChild(label);
      found.forEach((ch, idx) => {
        const info = SYM_DICT[ch];
        const item = document.createElement('span');
        item.className = 'sym-note-item';
        const glyph = document.createElement('span');
        glyph.className = 'sym-note-glyph';
        glyph.textContent = ch;
        item.appendChild(glyph);
        item.appendChild(document.createTextNode(' = ' + info.name + ' (' + info.desc + ')' + (idx < found.length - 1 ? ' ·' : '')));
        note.appendChild(item);
      });
      container.appendChild(note);
    }

    function wrapInlineSymbols(root) {
      if (!root) return;
      const skipTags = new Set(['SCRIPT', 'STYLE', 'SVG', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'BUTTON', 'CODE', 'PRE']);
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !symRegex.test(node.nodeValue)) {
            symRegex.lastIndex = 0;
            return NodeFilter.FILTER_REJECT;
          }
          symRegex.lastIndex = 0;
          let p = node.parentElement;
          if (p && p.closest && p.closest('svg')) return NodeFilter.FILTER_REJECT;
          while (p && p !== root) {
            if (skipTags.has(p.tagName.toUpperCase()) || p.classList.contains('sym-ref') || p.classList.contains('sym-note')) {
              return NodeFilter.FILTER_REJECT;
            }
            p = p.parentElement;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const textNodes = [];
      let curr;
      while ((curr = walker.nextNode())) textNodes.push(curr);

      textNodes.forEach((tNode) => {
        const val = tNode.nodeValue;
        symRegex.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        let m;
        while ((m = symRegex.exec(val)) !== null) {
          if (m.index > lastIdx) {
            frag.appendChild(document.createTextNode(val.slice(lastIdx, m.index)));
          }
          const ch = m[1];
          const info = SYM_DICT[ch];
          const span = document.createElement('span');
          span.className = 'sym-ref';
          span.tabIndex = 0;
          span.setAttribute('data-sym-tip', ch + ' ("' + info.name + '") — ' + info.desc);
          span.textContent = ch;
          frag.appendChild(span);
          lastIdx = m.index + ch.length;
        }
        if (lastIdx < val.length) {
          frag.appendChild(document.createTextNode(val.slice(lastIdx)));
        }
        if (tNode.parentNode) tNode.parentNode.replaceChild(frag, tNode);
      });
    }

    // 1. Add visible small reference notes inside formula cards and worked examples
    document.querySelectorAll('.formula-card, .we-box').forEach(appendSymbolNote);

    // 2. Add interactive hover/tap symbol tooltips throughout lesson content
    document.querySelectorAll('.section-body, .glossary-card, .tut-card').forEach(wrapInlineSymbols);
  })();

  // ------------------------------------------------------------------
  // 6. PRESENTER LASER POINTER & PAGE ANNOTATION TOOLKIT (STAFF / ADMIN ONLY)
  // ------------------------------------------------------------------
  (function initPresenterAnnotator() {
    if (document.getElementById('eet-ann-dock')) return;
    if (!window.EETAuth || typeof window.EETAuth.isStaffOrAdmin !== 'function' || !window.EETAuth.isStaffOrAdmin()) return;

    const annCanvas = document.createElement('canvas');
    annCanvas.id = 'eet-ann-canvas';
    annCanvas.className = 'eet-ann-canvas';
    annCanvas.setAttribute('aria-hidden', 'true');

    const laserCanvas = document.createElement('canvas');
    laserCanvas.id = 'eet-laser-canvas';
    laserCanvas.className = 'eet-laser-canvas';
    laserCanvas.setAttribute('aria-hidden', 'true');

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'eet-ann-fab';
    fab.className = 'eet-ann-fab';
    fab.title = 'Open Laser Pointer & Annotate Toolkit (Shortcuts: L = Laser, P = Pen, H = Highlight, E = Eraser, Esc = Off)';
    fab.innerHTML = '<span class="eet-ann-fab-dot"></span><span>Laser / Annotate</span>';

    const COLORS = [
      { hex: '#EF4444', name: 'Red' },
      { hex: '#2563EB', name: 'Blue' },
      { hex: '#16A34A', name: 'Green' },
      { hex: '#F59E0B', name: 'Amber' },
      { hex: '#0F172A', name: 'Dark Navy' }
    ];
    const SIZES = [
      { label: 'S', pen: 2.5, hl: 16 },
      { label: 'M', pen: 4.5, hl: 24 },
      { label: 'L', pen: 7.5, hl: 34 }
    ];

    const dock = document.createElement('div');
    dock.id = 'eet-ann-dock';
    dock.className = 'eet-ann-dock';
    dock.setAttribute('role', 'toolbar');
    dock.setAttribute('aria-label', 'Presenter Laser Pointer and Page Annotation Toolbar');
    dock.innerHTML = `
      <button type="button" class="eet-ann-btn active" data-tool="cursor" title="Normal Cursor / Scroll (Esc)">🖱️ Cursor</button>
      <button type="button" class="eet-ann-btn" data-tool="laser" title="Laser Pointer with Trail (L)">🔴 Laser</button>
      <button type="button" class="eet-ann-btn" data-tool="pen" title="Freehand Pen (P)">✏️ Pen</button>
      <button type="button" class="eet-ann-btn" data-tool="highlighter" title="Highlighter (H)">🖍️ Highlight</button>
      <button type="button" class="eet-ann-btn" data-tool="eraser" title="Stroke Eraser (E)">🧹 Eraser</button>
      <span class="eet-ann-sep"></span>
      <div class="eet-ann-colors" id="eet-ann-colors">
        ${COLORS.map((c, idx) => `<button type="button" class="eet-ann-swatch${idx === 0 ? ' active' : ''}" data-color="${c.hex}" title="${c.name}" style="background:${c.hex};"></button>`).join('')}
      </div>
      <button type="button" class="eet-ann-btn" id="eet-ann-size" title="Cycle Stroke Width (S / M / L)">Size: M</button>
      <span class="eet-ann-sep"></span>
      <button type="button" class="eet-ann-btn" id="eet-ann-undo" title="Undo Last Stroke (Ctrl+Z)">↩️ Undo</button>
      <button type="button" class="eet-ann-btn" id="eet-ann-vis" title="Hide or Show Drawings">👁️ Hide</button>
      <button type="button" class="eet-ann-btn danger" id="eet-ann-clear" title="Clear All Drawings on This Page">🗑️ Clear</button>
      <span class="eet-ann-sep"></span>
      <button type="button" class="eet-ann-btn" id="eet-ann-live" title="Broadcast cursor, laser, annotations and scrolling to students in real time">📡 Go Live</button>
      <button type="button" class="eet-ann-btn" id="eet-ann-live-link" title="Copy the student join link for this live room" style="display:none;">🔗 Student Link</button>
      <button type="button" class="eet-ann-btn" id="eet-ann-collapse" title="Collapse Toolbar">✕</button>
    `;

    document.body.appendChild(annCanvas);
    document.body.appendChild(laserCanvas);
    document.body.appendChild(fab);
    document.body.appendChild(dock);

    const annCtx = annCanvas.getContext('2d');
    const laserCtx = laserCanvas.getContext('2d');

    let tool = 'cursor';
    let color = COLORS[0].hex;
    let sizeIdx = 1;
    let inkVisible = true;
    let strokes = [];
    let activeStroke = null;
    let isPointerDown = false;
    let scrollRaf = null;

    // Laser trail & ripple state
    let laserActivePos = null;
    let laserTrail = [];
    let laserRipples = [];
    let laserRaf = null;

    function resizeCanvases() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      [annCanvas, laserCanvas].forEach((c) => {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
        c.style.width = w + 'px';
        c.style.height = h + 'px';
      });
      annCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      laserCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redrawAnnotations();
    }

    function drawSingleStroke(ctx, s, sx, sy) {
      const pts = s.points;
      if (!pts || pts.length === 0) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = s.color;
      ctx.fillStyle = s.color;
      ctx.lineWidth = s.width;
      ctx.globalAlpha = s.alpha;

      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x - sx, pts[0].y - sy, s.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      ctx.beginPath();
      ctx.moveTo(pts[0].x - sx, pts[0].y - sy);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2 - sx;
        const my = (pts[i].y + pts[i + 1].y) / 2 - sy;
        ctx.quadraticCurveTo(pts[i].x - sx, pts[i].y - sy, mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x - sx, last.y - sy);
      ctx.stroke();
      ctx.restore();
    }

    function redrawAnnotations() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      annCtx.clearRect(0, 0, w, h);
      if (!inkVisible) return;
      const sx = window.scrollX || window.pageXOffset || 0;
      const sy = window.scrollY || window.pageYOffset || 0;
      for (let i = 0; i < strokes.length; i++) {
        drawSingleStroke(annCtx, strokes[i], sx, sy);
      }
      if (activeStroke) {
        drawSingleStroke(annCtx, activeStroke, sx, sy);
      }
    }

    function eraseNear(pageX, pageY) {
      const radius = 16;
      const rSq = radius * radius;
      let removed = false;
      strokes = strokes.filter((s) => {
        for (let i = 0; i < s.points.length; i++) {
          const dx = s.points[i].x - pageX;
          const dy = s.points[i].y - pageY;
          if (dx * dx + dy * dy <= rSq) {
            removed = true;
            return false;
          }
        }
        return true;
      });
      if (removed) redrawAnnotations();
      return removed;
    }

    function renderLaserFrame() {
      const now = performance.now();
      const w = window.innerWidth;
      const h = window.innerHeight;
      laserCtx.clearRect(0, 0, w, h);

      // Keep trail points from last 320ms
      laserTrail = laserTrail.filter((p) => now - p.t < 320);
      laserRipples = laserRipples.filter((r) => now - r.t < 420);

      if (laserTrail.length > 1) {
        for (let i = 1; i < laserTrail.length; i++) {
          const p0 = laserTrail[i - 1];
          const p1 = laserTrail[i];
          const age = 1 - (now - p1.t) / 320;
          laserCtx.save();
          laserCtx.strokeStyle = `rgba(239, 68, 68, ${(age * 0.72).toFixed(3)})`;
          laserCtx.lineWidth = Math.max(1.5, age * 7);
          laserCtx.lineCap = 'round';
          laserCtx.beginPath();
          laserCtx.moveTo(p0.x, p0.y);
          laserCtx.lineTo(p1.x, p1.y);
          laserCtx.stroke();
          laserCtx.restore();
        }
      }

      for (let i = 0; i < laserRipples.length; i++) {
        const r = laserRipples[i];
        const prog = (now - r.t) / 420;
        laserCtx.save();
        laserCtx.strokeStyle = `rgba(239, 68, 68, ${((1 - prog) * 0.85).toFixed(3)})`;
        laserCtx.lineWidth = 2.5;
        laserCtx.beginPath();
        laserCtx.arc(r.x, r.y, 10 + prog * 28, 0, Math.PI * 2);
        laserCtx.stroke();
        laserCtx.restore();
      }

      if (tool === 'laser' && laserActivePos) {
        const { x, y } = laserActivePos;
        const grad = laserCtx.createRadialGradient(x, y, 2, x, y, 18);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
        grad.addColorStop(0.28, 'rgba(239, 68, 68, 0.95)');
        grad.addColorStop(0.65, 'rgba(239, 68, 68, 0.35)');
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        laserCtx.fillStyle = grad;
        laserCtx.beginPath();
        laserCtx.arc(x, y, 18, 0, Math.PI * 2);
        laserCtx.fill();
      }

      if (tool === 'laser' || laserTrail.length > 0 || laserRipples.length > 0) {
        laserRaf = requestAnimationFrame(renderLaserFrame);
      } else {
        laserRaf = null;
      }
    }

    function ensureLaserLoop() {
      if (!laserRaf) laserRaf = requestAnimationFrame(renderLaserFrame);
    }

    function setTool(nextTool) {
      tool = nextTool;
      isPointerDown = false;
      activeStroke = null;

      annCanvas.classList.toggle('drawing-active', tool === 'pen' || tool === 'highlighter');
      annCanvas.classList.toggle('eraser-active', tool === 'eraser');
      document.body.classList.toggle('eet-laser-on', tool === 'laser');
      fab.classList.toggle('has-active-tool', tool !== 'cursor');

      dock.querySelectorAll('[data-tool]').forEach((btn) => {
        const t = btn.getAttribute('data-tool');
        btn.classList.remove('active', 'active-laser', 'active-hl');
        if (t === tool) {
          if (t === 'laser') btn.classList.add('active-laser');
          else if (t === 'highlighter') btn.classList.add('active-hl');
          else btn.classList.add('active');
        }
      });

      if (tool === 'laser') {
        ensureLaserLoop();
      } else {
        laserActivePos = null;
      }
      if (tool === 'cursor') live('pointerHide');
    }

    // Live Page Sync bridge (assets/js/live-page-sync.js loads asynchronously)
    function live(method, ...args) {
      const api = window.EETLivePage;
      if (api && typeof api[method] === 'function') api[method](...args);
    }
    function notifyStrokes() {
      live('strokesChanged', inkVisible);
    }
    function bindLiveSource() {
      live('registerStrokeSource', () => strokes);
    }
    const liveScript = document.querySelector('script[data-eet-live-page]');
    if (window.EETLivePage) bindLiveSource();
    else if (liveScript) liveScript.addEventListener('load', bindLiveSource);

    function openDock() {
      dock.classList.add('open');
      fab.style.display = 'none';
    }

    function closeDock() {
      dock.classList.remove('open');
      fab.style.display = 'inline-flex';
    }

    fab.addEventListener('click', openDock);
    dock.querySelector('#eet-ann-collapse').addEventListener('click', closeDock);

    dock.querySelectorAll('[data-tool]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.getAttribute('data-tool');
        if (t === tool && t !== 'cursor') setTool('cursor');
        else setTool(t);
      });
    });

    dock.querySelectorAll('.eet-ann-swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        color = sw.getAttribute('data-color');
        dock.querySelectorAll('.eet-ann-swatch').forEach((b) => b.classList.remove('active'));
        sw.classList.add('active');
        if (tool === 'cursor' || tool === 'eraser') setTool('pen');
      });
    });

    const sizeBtn = dock.querySelector('#eet-ann-size');
    sizeBtn.addEventListener('click', () => {
      sizeIdx = (sizeIdx + 1) % SIZES.length;
      sizeBtn.textContent = 'Size: ' + SIZES[sizeIdx].label;
    });

    dock.querySelector('#eet-ann-live').addEventListener('click', () => live('toggleBroadcast'));
    dock.querySelector('#eet-ann-live-link').addEventListener('click', () => live('copyStudentLink'));

    dock.querySelector('#eet-ann-undo').addEventListener('click', () => {
      if (strokes.length > 0) {
        strokes.pop();
        redrawAnnotations();
        notifyStrokes();
      }
    });

    const visBtn = dock.querySelector('#eet-ann-vis');
    visBtn.addEventListener('click', () => {
      inkVisible = !inkVisible;
      visBtn.textContent = inkVisible ? '👁️ Hide' : '👁️ Show';
      redrawAnnotations();
      notifyStrokes();
    });

    dock.querySelector('#eet-ann-clear').addEventListener('click', () => {
      strokes = [];
      activeStroke = null;
      redrawAnnotations();
      notifyStrokes();
    });

    // Drawing / Eraser pointer events on annCanvas
    annCanvas.addEventListener('pointerdown', (e) => {
      if (tool !== 'pen' && tool !== 'highlighter' && tool !== 'eraser') return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isPointerDown = true;
      annCanvas.setPointerCapture(e.pointerId);
      const px = e.clientX + (window.scrollX || 0);
      const py = e.clientY + (window.scrollY || 0);
      if (tool === 'eraser') {
        if (eraseNear(px, py)) notifyStrokes();
        return;
      }
      if (!inkVisible) {
        inkVisible = true;
        visBtn.textContent = '👁️ Hide';
        notifyStrokes();
      }
      const cfg = SIZES[sizeIdx];
      activeStroke = {
        type: tool,
        color,
        width: tool === 'highlighter' ? cfg.hl : cfg.pen,
        alpha: tool === 'highlighter' ? 0.32 : 0.95,
        points: [{ x: px, y: py }]
      };
      live('beginStroke', activeStroke, e.clientX, e.clientY);
      redrawAnnotations();
      live('ink', activeStroke);
    });

    annCanvas.addEventListener('pointermove', (e) => {
      if (!isPointerDown) return;
      const px = e.clientX + (window.scrollX || 0);
      const py = e.clientY + (window.scrollY || 0);
      if (tool === 'eraser') {
        if (eraseNear(px, py)) notifyStrokes();
        return;
      }
      if (!activeStroke) return;
      const last = activeStroke.points[activeStroke.points.length - 1];
      const dx = px - last.x;
      const dy = py - last.y;
      if (dx * dx + dy * dy >= 4) {
        activeStroke.points.push({ x: px, y: py });
        redrawAnnotations();
        live('ink', activeStroke);
      }
    });

    function finishStroke() {
      if (!isPointerDown) return;
      isPointerDown = false;
      if (activeStroke) {
        live('endStroke', activeStroke);
        strokes.push(activeStroke);
        activeStroke = null;
        redrawAnnotations();
        notifyStrokes();
      }
    }
    annCanvas.addEventListener('pointerup', finishStroke);
    annCanvas.addEventListener('pointercancel', finishStroke);

    // Laser pointer global tracking (non-blocking)
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || tool !== 'cursor') live('pointer', e.clientX, e.clientY, tool);
      if (tool !== 'laser') return;
      laserActivePos = { x: e.clientX, y: e.clientY };
      laserTrail.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      ensureLaserLoop();
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      if (tool !== 'laser') return;
      if (e.target.closest('#eet-ann-dock') || e.target.closest('#eet-ann-fab')) return;
      laserRipples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      ensureLaserLoop();
      live('pointerClick', e.clientX, e.clientY, 'laser');
    }, { passive: true });

    window.addEventListener('scroll', () => {
      if (strokes.length === 0 && !activeStroke) return;
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = null;
        redrawAnnotations();
      });
    }, { passive: true });

    window.addEventListener('resize', resizeCanvases);

    // Keyboard shortcuts (when not typing in form fields)
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) return;
      if (searchModal && searchModal.classList.contains('active')) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && strokes.length > 0 && dock.classList.contains('open')) {
        e.preventDefault();
        strokes.pop();
        redrawAnnotations();
        notifyStrokes();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const k = e.key.toLowerCase();
      if (k === 'l') {
        openDock();
        setTool(tool === 'laser' ? 'cursor' : 'laser');
      } else if (k === 'p') {
        openDock();
        setTool(tool === 'pen' ? 'cursor' : 'pen');
      } else if (k === 'h') {
        openDock();
        setTool(tool === 'highlighter' ? 'cursor' : 'highlighter');
      } else if (k === 'e') {
        openDock();
        setTool(tool === 'eraser' ? 'cursor' : 'eraser');
      } else if (k === 'escape' && tool !== 'cursor') {
        setTool('cursor');
      }
    });

    resizeCanvases();
  })();

  // =========================================================================
  // ANIMATED COURSE NOTIFICATION BELL (STUDENT & ADDITIONAL NOTES ONLY)
  // Excludes all Admin / Staff role features & backend items.
  // =========================================================================
  (function initCourseNotifications() {
    const btn = document.getElementById('eet-notif-btn');
    const badge = document.getElementById('eet-notif-badge');
    const panel = document.getElementById('eet-notif-panel');
    const listEl = document.getElementById('eet-notif-list');
    const markAllBtn = document.getElementById('eet-notif-markall');
    const wrap = document.getElementById('eet-notif-wrap');
    if (!btn || !panel || !listEl) return;

    const COURSE_NOTIFICATIONS = [
      {
        id: 'n-deskfan-lab-2026',
        tag: '🌀 New Classroom Demo',
        tagBg: '#DBEAFE', tagFg: '#1E40AF',
        date: 'New',
        title: 'Interactive Desk Fan Speed Control (OFF / 1 / 2 / 3) in Topic 2',
        desc: 'Press OFF, 1, 2, or 3 on the desk fan to see tapped choke inductor coils (X_L) and the 1.5 uF run capacitor control motor speed live!',
        url: 'topic2.html#sec-2-4-deskfan-app'
      },
      {
        id: 'n-acdc-loads-2026',
        tag: '⚡ New Interactive Lab',
        tagBg: '#DCFCE7', tagFg: '#166534',
        date: 'New',
        title: 'DC Power Supply: Smartphone Charger & Light Bulb Dimmer',
        desc: 'Watch electricity flow live from 230 V AC to a 0-100% USB smartphone charger or dimmable light bulb with variable resistor!',
        url: 'topic1.html#sec-1-3'
      },
      {
        id: 'n-rcl-simulators-2026',
        tag: '🎨 New Component Labs',
        tagBg: '#DBEAFE', tagFg: '#1E40AF',
        date: 'New',
        title: 'Interactive Resistor, Capacitor & Inductor Value Decoders',
        desc: 'Practice reading 4/5-band resistors, 3-digit ceramic & electrolytic capacitors, and copper-wound drum / coil inductors.',
        url: 'topic1.html#sec-1-1-resistor-code'
      },
      {
        id: 'n-materials-ptable-2026',
        tag: '✨ Additional Notes',
        tagBg: '#FEF3C7', tagFg: '#92400E',
        date: 'Topic 1.1',
        title: 'Expanded Material Class: Periodic Table & Energy Band Gap',
        desc: 'Explore Conductors, Semiconductors (Si, Ge) & Insulators with a colour-coded Periodic Table and short video explainer.',
        url: 'topic1.html#sec-1-1-materials'
      },
      {
        id: 'n-whiteboard-calc-2026',
        tag: '📐 Study Upgrade',
        tagBg: '#EDE9FE', tagFg: '#5B21B6',
        date: 'All Topics',
        title: 'Step-by-Step Vertical Calculations & Casio fx-570EX Guide',
        desc: 'Every worked example now shows Equation -> Rearrangement -> 10^n SI Prefix -> Final Answer with Units, plus calculator keystrokes.',
        url: 'calculator_guide.html'
      },
      {
        id: 'n-t2-lc-interactive-2026',
        tag: '✨ Additional Notes',
        tagBg: '#ECFEFF', tagFg: '#155E75',
        date: 'Topic 2.4',
        title: 'Interactive L & C Lab: Back-EMF Flyback, RC & RLC Resonance',
        desc: 'Test flyback diode clamping, RC charging curves, and tune RLC resonance frequency live with click/drag graph probes.',
        url: 'topic2.html#sec-lc-interactive'
      },
      {
        id: 'n-industrial-ext-2026',
        tag: '📘 Additional Notes',
        tagBg: '#FFEDD5', tagFg: '#9A3412',
        date: 'Topics 1, 3 & 5',
        title: 'Industrial Notes: 3-Phase Star/Delta, PFC, VFD & Cable Sizing',
        desc: 'Applied Malaysian engineering notes embedded directly in Topics 1, 3, and 5 with worked industrial examples.',
        url: 'topic1.html#sec-3phase'
      }
    ];

    function getReadStorageKey() {
      let acct = '';
      try {
        if (window.EETAuth && typeof window.EETAuth.getSession === 'function') {
          const s = window.EETAuth.getSession();
          if (s && (s.email || s.matric)) acct = String(s.email || s.matric).trim().toLowerCase();
        }
      } catch (e) {}
      return acct ? ('djj20263_notifs_read_v1::' + acct) : 'djj20263_notifs_read_v1';
    }

    function getReadSet() {
      try {
        const raw = localStorage.getItem(getReadStorageKey());
        return new Set(raw ? JSON.parse(raw) : []);
      } catch (e) { return new Set(); }
    }

    function saveReadSet(set) {
      try {
        localStorage.setItem(getReadStorageKey(), JSON.stringify(Array.from(set)));
      } catch (e) {}
    }

    function buildActiveFeed() {
      const items = COURSE_NOTIFICATIONS.slice();
      // Add live student progression reminders (never shown for Admin/Staff)
      try {
        if (window.EETAuth && !window.EETAuth.isStaffOrAdmin()) {
          for (let t = 1; t <= 5; t++) {
            if (window.EETAuth.isTopicSectionsComplete(t) && !window.EETAuth.isTopicDiagnosticDone(t)) {
              items.unshift({
                id: 'n-diag-ready-t' + t,
                tag: '🔓 Unlocked Now',
                tagBg: '#DCFCE7', tagFg: '#166534',
                date: 'Action Ready',
                title: `Topic ${t}.0 Diagnostic Assessment is Ready!`,
                desc: `You finished all sections in Topic ${t}. Complete this diagnostic to unlock ${t < 5 ? ('Topic ' + (t + 1) + '.0') : 'your full course certificate'}!`,
                url: `topic${t}_diagnostic.html`
              });
              break;
            }
          }
        }
      } catch (e) {}
      return items;
    }

    let showReadHistory = false;

    function renderNotifLi(it, isUnread) {
      return `
        <li class="eet-notif-item${isUnread ? ' unread' : ''}" data-nid="${it.id}">
          <a href="${it.url}" class="eet-notif-link">
            <div class="eet-notif-meta">
              <span class="eet-notif-tag" style="background:${it.tagBg}; color:${it.tagFg};">${it.tag}</span>
              <span class="eet-notif-date">${it.date}</span>
            </div>
            <div class="eet-notif-title">${isUnread ? '<span class="eet-notif-dot"></span>' : ''}${it.title}</div>
            <div class="eet-notif-desc">${it.desc}</div>
          </a>
        </li>`;
    }

    function renderNotifs() {
      const readSet = getReadSet();
      const items = buildActiveFeed();
      const unreadItems = items.filter(it => !readSet.has(it.id));
      const readItems = items.filter(it => readSet.has(it.id));
      const unreadCount = unreadItems.length;

      if (unreadCount === 0 && !showReadHistory) {
        listEl.innerHTML = `
          <li style="padding:1.25rem 1rem; text-align:center; color:#475569; list-style:none;">
            <div style="font-size:1.35rem; margin-bottom:0.3rem;">✅</div>
            <div style="font-weight:800; color:#0B2A4A; font-size:0.88rem; margin-bottom:0.2rem;">You're all caught up!</div>
            <div style="font-size:0.78rem; color:#64748B; line-height:1.4;">No new notifications. New course updates or unlocked diagnostics will appear here automatically.</div>
            ${readItems.length > 0 ? `<button type="button" id="eet-notif-toggle-hist" style="margin-top:0.65rem; background:#EFF6FF; color:#1F5FA8; border:1px solid #BFDBFE; border-radius:999px; padding:4px 11px; font-size:0.74rem; font-weight:700; cursor:pointer;">View past updates (${readItems.length})</button>` : ''}
          </li>`;
      } else {
        const displayItems = showReadHistory ? items : unreadItems;
        listEl.innerHTML = displayItems.map(it => renderNotifLi(it, !readSet.has(it.id))).join('') +
          (readItems.length > 0 && showReadHistory
            ? `<li style="padding:0.55rem; text-align:center; list-style:none; background:#F8FAFC; border-top:1px solid #E2E8F0;"><button type="button" id="eet-notif-toggle-hist" style="background:none; color:#475569; border:none; font-size:0.75rem; font-weight:700; cursor:pointer; text-decoration:underline;">Hide read history</button></li>`
            : '');
      }

      if (badge) badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
      btn.classList.toggle('has-unread', unreadCount > 0);
      if (markAllBtn) markAllBtn.style.display = unreadCount > 0 ? '' : 'none';

      const histBtn = document.getElementById('eet-notif-toggle-hist');
      if (histBtn) {
        histBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          showReadHistory = !showReadHistory;
          renderNotifs();
        });
      }

      listEl.querySelectorAll('.eet-notif-item').forEach(li => {
        li.addEventListener('click', () => {
          const nid = li.getAttribute('data-nid');
          if (nid) {
            const rs = getReadSet();
            rs.add(nid);
            saveReadSet(rs);
            renderNotifs();
          }
        });
      });
    }

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !panel.classList.contains('open');
      if (willOpen) showReadHistory = false;
      panel.classList.toggle('open', willOpen);
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) renderNotifs();
    });

    if (markAllBtn) {
      markAllBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rs = getReadSet();
        buildActiveFeed().forEach(it => rs.add(it.id));
        saveReadSet(rs);
        showReadHistory = false;
        renderNotifs();
      });
    }

    document.addEventListener('click', (e) => {
      if (panel.classList.contains('open') && wrap && !wrap.contains(e.target)) {
        panel.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('open')) {
        panel.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    renderNotifs();
  })();
});

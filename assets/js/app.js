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

  // 1. Collapsible Sections
  const sectionHeaders = document.querySelectorAll('.section-header');
  sectionHeaders.forEach(header => {
    header.addEventListener('click', (e) => {
      if (e.target.closest('.section-done-control')) return;
      const section = header.closest('.topic-section');
      if (section) section.classList.toggle('open');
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
});

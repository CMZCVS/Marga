'use strict';

// ===== Minimal tabs + Mermaid Visual View (no canvas) =====
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// Mermaid diagram updated to reflect the provided verification + manager flow
const MERMAID_SAMPLE = `flowchart TD
%% main workflow
A([START VERIFICATION]) --> getID(Get employee ID)
getID --> isID{Does the user have PING ID}
isID -- YES --> isPhone{Does the user have a phone number?}
isPhone -- NO --> manager1((manager))
isComplete -- NO --> manager2((manager))
isPhone -- YES --> verSMS(Send verification link via SMS)
verSMS --> isComplete{Did the user complete the verification process?}
isComplete -- YES --> manageAcc(Proceed with the user's account management)
manageAcc --> END([END])
isID -- NO --> isSymantec{Does the user have SYMANTEC?}
isSymantec -- YES --> getCredID(Get the user's credentialID)
isSymantec -- NO --> directManager(Do not proceed, send user with Direct Manager)
%%karla Salvatore rules
manager3((manager)) --> isManager(who is the user's manager?)
isManager --> KarlaSalvatore{KARLA SALVATORE}
KarlaSalvatore -- YES --> isSymantec
KarlaSalvatore -- NO --> directManager
getCredID --> isMatch{Does the credentialID provided match with the one registered?}
isMatch -- YES --> manageAcc
isMatch -- NO --> directManager
`;

function setMermaidStatus(text, type = 'info') {
  const el = $('#mermaidStatus');
  if (!el) return;
  el.textContent = text;
  el.style.borderColor =
    type === 'error'
      ? 'rgba(220,38,38,0.35)'
      : type === 'success'
        ? 'rgba(16,185,129,0.35)'
        : 'rgba(226,232,240,1)';
}

function safeMsg(err) {
  if (!err) return 'Unknown error';
  return String(err?.message || err);
}

// ===== Mermaid Preview: Fit + Zoom/Scroll toggle =====
let __previewMode = 'fit'; // 'fit' | 'scroll'
let __zoom = 1;

function getMermaidOutputEl() {
  return $('#mermaidOutput');
}

function getMermaidSvgEl() {
  return getMermaidOutputEl()?.querySelector('svg');
}

/**
 * Ensure Mermaid SVG is responsive:
 * - remove fixed width/height
 * - ensure viewBox exists
 * - set preserveAspectRatio for "contain" fitting
 */
function normalizeMermaidSvg() {
  const svg = getMermaidSvgEl();
  if (!svg) return;

  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.removeAttribute('width');
  svg.removeAttribute('height');

  if (!svg.getAttribute('viewBox')) {
    try {
      const bbox = svg.getBBox();
      svg.setAttribute('viewBox', `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`);
    } catch (_) {
      // If bbox fails (rare), keep as-is; CSS fit may still work.
    }
  }
}

/**
 * Apply current mode to preview container.
 * - Fit: no scroll, SVG fills container via CSS
 * - Zoom/Scroll: scroll enabled; SVG zoom via CSS transform
 */
function applyPreviewMode() {
  const out = getMermaidOutputEl();
  const svg = getMermaidSvgEl();
  const btn = $('#btnTogglePreviewMode');
  if (!out) return;

  if (__previewMode === 'scroll') {
    out.classList.add('is-scroll');
    if (btn) btn.textContent = 'Zoom/Scroll';
    if (svg) {
      svg.style.transformOrigin = 'top left';
      svg.style.transform = `scale(${__zoom})`;
    }
  } else {
    out.classList.remove('is-scroll');
    if (btn) btn.textContent = 'Fit';
    if (svg) {
      svg.style.transform = '';
      svg.style.transformOrigin = '';
    }
    __zoom = 1; // reset zoom when returning to fit
  }
}

function setZoom(nextZoom) {
  __zoom = Math.min(3, Math.max(0.4, nextZoom)); // clamp 40%..300%
  if (__previewMode !== 'scroll') return; // zoom only in scroll mode
  const svg = getMermaidSvgEl();
  if (svg) {
    svg.style.transformOrigin = 'top left';
    svg.style.transform = `scale(${__zoom})`;
  }
}

function wirePreviewControls() {
  const btnMode = $('#btnTogglePreviewMode');
  const btnIn = $('#btnZoomIn');
  const btnOut = $('#btnZoomOut');
  const btnReset = $('#btnZoomReset');

  if (btnMode) {
    btnMode.addEventListener('click', () => {
      __previewMode = (__previewMode === 'fit') ? 'scroll' : 'fit';
      applyPreviewMode();
    });
  }

  if (btnIn) btnIn.addEventListener('click', () => setZoom(__zoom + 0.1));
  if (btnOut) btnOut.addEventListener('click', () => setZoom(__zoom - 0.1));
  if (btnReset) btnReset.addEventListener('click', () => setZoom(1));
}

async function renderMermaidFromEditor() {
  const input = $('#mermaidInput');
  const output = $('#mermaidOutput');
  if (!input || !output) return;

  const code = (input.value || '').trim();
  if (!code) {
    setMermaidStatus('Nothing to render', 'error');
    output.innerHTML = `
Paste Mermaid code above.
`;
    return;
  }

  // Mermaid loader may still be initializing
  if (!window.mermaid) {
    setMermaidStatus('Loading Mermaid…', 'info');
    output.innerHTML = `
Loading Mermaid library…
`;
    const once = () => {
      window.removeEventListener('mermaid:ready', once);
      renderMermaidFromEditor();
    };
    window.addEventListener('mermaid:ready', once);
    return;
  }

  try {
    setMermaidStatus('Rendering…', 'info');

    if (!window.__mermaidInitialized) {
      window.mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'default',
        flowchart: { curve: 'basis' }
      });
      window.__mermaidInitialized = true;
    }

    const id = `mmd-${Date.now()}`;
    const { svg } = await window.mermaid.render(id, code);

    output.innerHTML = svg;

    // ✅ NEW: normalize SVG + apply fit/scroll mode after each render
    normalizeMermaidSvg();
    applyPreviewMode();

    setMermaidStatus('Rendered', 'success');
  } catch (err) {
    console.error(err);
    setMermaidStatus('Syntax error', 'error');
    output.innerHTML = `
Mermaid Error:
${safeMsg(err)}
`;
  }
}

function initMermaidVisual() {
  const input = $('#mermaidInput');
  const btnRender = $('#btnMermaidRender');
  const btnReset = $('#btnMermaidReset');
  if (!input || !btnRender || !btnReset) return;

  if (!input.value.trim()) input.value = MERMAID_SAMPLE;

  btnRender.addEventListener('click', renderMermaidFromEditor);
  btnReset.addEventListener('click', () => {
    input.value = MERMAID_SAMPLE;
    renderMermaidFromEditor();
  });

  // Ctrl/⌘ + Enter to render
  input.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      renderMermaidFromEditor();
    }
  });
}

function setTab(tabName) {
  const buttons = $$('.tab-btn');
  const views = $$('.tab-view');

  buttons.forEach(btn => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  views.forEach(v => v.classList.toggle('hidden', v.dataset.view !== tabName));

  // update hint
  const hint = $('#leftHint');
  if (hint) {
    const hints = {
      list: 'Tip: Use LIST to manage steps. (This version focuses on Mermaid Visual.)',
      visual: 'Tip: Edit Mermaid code and click Render. Ctrl/⌘ + Enter also works.',
      settings: 'Tip: Settings can be extended for import/export and validation rules.',
      runpreview: 'Tip: Preview can simulate how an agent experiences the workflow.'
    };
    hint.textContent = hints[tabName] || 'Tip: Select a step to edit it on the right.';
  }

  // Auto-render when switching to visual
  if (tabName === 'visual') {
    setTimeout(() => {
      renderMermaidFromEditor();
    }, 50);
  }
}

function wireTabs() {
  $$('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => setTab(btn.dataset.tab));
  });
}

// ===== Preview button (btnPreviewWorkflow) should show ONLY Mermaid preview (modal) =====
function openMermaidPreviewOnly() {
  const overlay = $('#mermaidPreviewOverlay');
  const target = $('#mermaidPreviewOnly');
  const source = $('#mermaidOutput');
  if (!overlay || !target || !source) return;

  // Ensure we're on the visual tab so output exists and stays in sync
  setTab('visual');

  Promise.resolve(renderMermaidFromEditor()).then(() => {
    target.innerHTML = source.innerHTML || `
No diagram to preview.
`;
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
  });
}

function closeMermaidPreviewOnly() {
  const overlay = $('#mermaidPreviewOverlay');
  const target = $('#mermaidPreviewOnly');
  if (!overlay) return;
  overlay.classList.add('hidden');
  overlay.setAttribute('aria-hidden', 'true');
  if (target) target.innerHTML = '';
}

function wirePreviewModal() {
  const btnOpen = $('#btnPreviewWorkflow');
  const btnClose1 = $('#btnCloseMermaidPreview');
  const btnClose2 = $('#btnCloseMermaidPreview2');
  const overlay = $('#mermaidPreviewOverlay');

  if (btnOpen) btnOpen.addEventListener('click', openMermaidPreviewOnly);
  if (btnClose1) btnClose1.addEventListener('click', closeMermaidPreviewOnly);
  if (btnClose2) btnClose2.addEventListener('click', closeMermaidPreviewOnly);

  // click outside modal closes
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeMermaidPreviewOnly();
    });
  }

  // Escape closes
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMermaidPreviewOnly();
  });
}

function init() {
  wireTabs();
  initMermaidVisual();

  // ✅ NEW: Fit/Zoom+Scroll controls
  wirePreviewControls();

  // modal preview wiring (keeps Preview button working)
  wirePreviewModal();

  // Default tab
  setTab('visual');

  // Ensure default mode label is correct on load
  applyPreviewMode();
}

document.addEventListener('DOMContentLoaded', init);
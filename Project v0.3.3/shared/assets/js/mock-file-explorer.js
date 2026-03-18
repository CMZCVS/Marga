// ============================================================
// Mock File Explorer (MFE) - Non functional mock
// Public API:
//   window.MockFileExplorer.open({ mode: 'import' | 'export' })
//   window.MockFileExplorer.close()
// Optional callback:
//   window.MockFileExplorer.open({ onPrimary: (mode, selection) => {} })
// ============================================================
(function () {
  const state = {
    mode: 'import',
    selection: null,
    onPrimary: null,
  };

  function qs(sel, root = document) { return root.querySelector(sel); }
  function qsa(sel, root = document) { return Array.from(root.querySelectorAll(sel)); }

  function getRoot() {
    return document.getElementById('mfe-root');
  }

  function setMode(mode) {
    state.mode = mode === 'export' ? 'export' : 'import';

    const title = qs('#mfeTitle');
    const primary = qs('#mfePrimaryBtn');

    if (title) title.textContent = state.mode === 'export' ? 'Export (mock)' : 'Import (mock)';
    if (primary) primary.textContent = state.mode === 'export' ? 'Save' : 'Open';
  }

  function clearSelection() {
    state.selection = null;
    const selected = qs('#mfeSelected');
    if (selected) selected.textContent = 'None';
    qsa('[data-mfe-item]').forEach(btn => btn.classList.remove('is-selected'));
  }

  function selectItem(btn) {
    qsa('[data-mfe-item]').forEach(b => b.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    const name = qs('.mfe__name', btn)?.textContent?.trim() || 'Unknown';
    state.selection = name;
    const selected = qs('#mfeSelected');
    if (selected) selected.textContent = name;
  }

  function open(options = {}) {
    const root = getRoot();
    if (!root) return;

    state.onPrimary = typeof options.onPrimary === 'function' ? options.onPrimary : null;
    setMode(options.mode);
    clearSelection();

    root.hidden = false;

    // focus first interactive element
    const closeBtn = qs('[data-mfe-close]', root);
    closeBtn && closeBtn.focus();

    document.body.style.overflow = 'hidden';
  }

  function close() {
    const root = getRoot();
    if (!root) return;
    root.hidden = true;
    document.body.style.overflow = '';
  }

  function onPrimaryClick() {
    // mock: just close. If app provided callback, call it first.
    if (state.onPrimary) {
      try { state.onPrimary(state.mode, state.selection); } catch (_) {}
    }
    close();
  }

  function wireOnce() {
    const root = getRoot();
    if (!root) return;

    // close by any [data-mfe-close]
    qsa('[data-mfe-close]', root).forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        close();
      });
    });

    // stop overlay click from bubbling inside window
    const win = qs('.mfe__window', root);
    win && win.addEventListener('click', (e) => e.stopPropagation());

    // overlay click closes
    const overlay = qs('.mfe__overlay', root);
    overlay && overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });

    // ESC closes
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });

    // select items
    qsa('[data-mfe-item]', root).forEach(btn => {
      btn.addEventListener('click', () => selectItem(btn));
    });

    // primary button
    const primary = qs('#mfePrimaryBtn', root);
    primary && primary.addEventListener('click', onPrimaryClick);
  }

  document.addEventListener('DOMContentLoaded', () => {
    wireOnce();
  });

  // Public API
  window.MockFileExplorer = {
    open,
    close,
  };
})();

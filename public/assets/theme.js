// Load in <head> before styles so the first frame has the right paper color.
(() => {
  const root = document.documentElement;
  const key = 'neat.theme';
  const device = window.matchMedia('(prefers-color-scheme: dark)');
  const meta = document.querySelector('meta[name="theme-color"]');
  const dayColor = meta?.content;
  let choice;

  function restore() {
    try {
      const stored = localStorage.getItem(key);
      choice = stored === 'night' || stored === 'day' ? stored : null;
    } catch {
      // Keep the in-page switch usable if the browser blocks storage.
    }
    paint();
  }

  function paint() {
    const dark = choice ? choice === 'night' : device.matches;
    root.dataset.theme = dark ? 'night' : 'day';
    if (meta) meta.content = dark ? '#191921' : dayColor;
    for (const button of document.querySelectorAll('[data-theme-toggle]')) {
      if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', String(dark));
      if (button.tagName === 'BUTTON') {
        button.title = dark ? 'Switch to day mode' : 'Switch to after-hours mode';
      }
    }
  }

  function toggle() {
    choice = root.dataset.theme === 'night' ? 'day' : 'night';
    try { localStorage.setItem(key, choice); } catch {}
    paint();
  }

  restore();
  document.addEventListener('DOMContentLoaded', () => {
    for (const button of document.querySelectorAll('[data-theme-toggle]')) {
      button.addEventListener('click', toggle);
      // The illustrated desk lamp is an SVG control, not a native button.
      if (button.getAttribute('role') === 'button') {
        button.addEventListener('keydown', event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          if (!event.repeat) toggle();
        });
      }
    }
    paint();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
  if (device.addEventListener) device.addEventListener('change', paint);
  else device.addListener(paint);
})();

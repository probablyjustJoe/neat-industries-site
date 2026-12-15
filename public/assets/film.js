// neat.industries film player. Plays a video once in a pop-up player that
// closes itself when the film ends. Usage: any element with data-film="URL"
// (optional data-poster, data-title). Load with <script defer src="/assets/film.js">.
// The site's static hosting ignores byte-range requests, so the whole file is
// fetched into a blob first; that keeps seeking working in Safari.
(() => {
  'use strict';
  const triggers = document.querySelectorAll('[data-film]');
  if (!triggers.length) return;

  const style = document.createElement('style');
  style.textContent = `
.nf-box{width:min(94vw,1100px);max-width:none;padding:0;border:2px solid #141412;border-radius:16px;background:#141412;color:#f4f3ef;overflow:hidden}
.nf-box::backdrop{background:rgba(20,20,18,.78)}
.nf-head{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:10px 12px 10px 18px;font:700 15px/1.2 Archivo,Arial,sans-serif}
.nf-head span{color:#e04400}
.nf-close{width:40px;height:40px;border:0;border-radius:10px;background:transparent;color:inherit;font:400 30px/1 Arial,sans-serif;cursor:pointer}
.nf-close:hover,.nf-close:focus-visible{background:#2a2a26}
.nf-screen{position:relative;aspect-ratio:16/9;background:#000}
.nf-screen video{display:block;width:100%;height:100%}
.nf-status{position:absolute;inset:auto 0 18px;text-align:center;font:600 14px/1.3 ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:#fff;text-shadow:0 1px 3px #000}
.nf-status a{color:inherit}`;
  document.head.append(style);

  const box = document.createElement('dialog');
  box.className = 'nf-box';
  box.innerHTML = '<div class="nf-head"><strong class="nf-title"></strong>' +
    '<button type="button" class="nf-close" aria-label="Close video">×</button></div>' +
    '<div class="nf-screen"><video playsinline preload="none"></video>' +
    '<p class="nf-status" role="status" hidden></p></div>';
  document.body.append(box);
  const video = box.querySelector('video');
  const status = box.querySelector('.nf-status');
  const title = box.querySelector('.nf-title');
  video.loop = false;

  const blobs = new Map();
  let current = null, opener = null, loadId = 0;

  function say(html) { status.hidden = !html; status.innerHTML = html || ''; }

  async function open(trigger) {
    opener = trigger;
    const src = new URL(trigger.dataset.film, location.href).href;
    const name = trigger.dataset.title || 'Video';
    title.innerHTML = name.replace(/&/g,'&amp;').replace(/</g,'&lt;') + '<span>.</span>';
    video.setAttribute('aria-label', name);
    if (trigger.dataset.poster) video.poster = trigger.dataset.poster;
    box.showModal();
    box.querySelector('.nf-close').focus();
    if (current !== src) {
      // Only track a film once its media source has been attached.
      current = null;
      video.removeAttribute('src');
      video.controls = false;
      const id = ++loadId;
      let url = blobs.get(src);
      if (!url) {
        say('Loading video…');
        try {
          const res = await fetch(src);
          if (!res.ok) throw new Error(res.status);
          const blob = await res.blob();
          url = URL.createObjectURL(blob.slice(0, blob.size, 'video/mp4'));
          blobs.set(src, url);
        } catch (e) {
          url = src; // fall back to streaming the file directly
        }
        if (id !== loadId || !box.open) return;
      }
      say('');
      video.src = url;
      current = src;
    }
    if (video.ended) video.currentTime = 0;
    video.controls = true;
    video.play().catch(() => {
      if (box.open && video.paused && !video.error) say('Tap play to start');
    });
  }

  video.addEventListener('playing', () => say(''));
  video.addEventListener('error', () => {
    if (current) say('The video didn’t load. <a href="' + current + '">Open the file</a>');
  });
  // Play once: when the film ends, leave full screen and close the player.
  video.addEventListener('ended', () => {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (fs && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    else if (fs && document.webkitExitFullscreen) document.webkitExitFullscreen();
    if (video.webkitDisplayingFullscreen && video.webkitExitFullscreen) video.webkitExitFullscreen();
    if (box.open) box.close();
  });
  box.querySelector('.nf-close').addEventListener('click', () => box.close());
  box.addEventListener('click', ev => { if (ev.target === box) box.close(); });
  box.addEventListener('close', () => {
    video.pause();
    if (opener) opener.focus({ preventScroll: true });
  });
  for (const t of triggers) {
    t.addEventListener('click', ev => { ev.preventDefault(); open(t); });
  }
})();

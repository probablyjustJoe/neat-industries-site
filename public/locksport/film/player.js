// Neat Industries • Donnovin's Workbench. A self-contained, click-to-load player.
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script || document.getElementById('ni-reel')) return;
  const asset = path => new URL(path, script.src).href;
  const source = script.dataset.movie || asset('workbench.mp4');
  const mount = document.querySelector('[data-workbench-film]');
  const actions = document.querySelector('.hero .actions');
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = asset('player.css');
  document.head.append(css);
  const launch = document.createElement('button');
  launch.type = 'button';
  launch.id = 'ni-watch';
  launch.setAttribute('aria-haspopup','dialog');
  launch.setAttribute('aria-controls','ni-reel');
  launch.setAttribute('aria-label','Play Donnovin’s Christmas film, 1 minute 26 seconds');
  launch.innerHTML = '<span aria-hidden="true"></span>Watch the film <small>1:26</small>';
  if (mount) mount.append(launch);
  else if (actions) actions.querySelector('.inline') ? actions.querySelector('.inline').before(launch) : actions.append(launch);
  else (document.querySelector('main h1') || document.querySelector('h1'))?.insertAdjacentElement('afterend',launch);
  const chapters = [
    [0, 'For Donnovin', 'A brass lock pops open. The gift tag reads “A Christmas gift for Donnovin.”'],
    [4, 'The workbench', 'Your green toolbox opens. Why so many little wrenches?'],
    [12, 'Vise & trainer', 'The PanaVise Jr. holds the brass practice lock steady so both hands are free.'],
    [16, 'Inside one chamber', 'Wear eye protection. One screw holds the spring, driver pin and key pin inside the chamber.'],
    [22, 'The hook', 'Watch the hook lift the key pin. The gap between pins goes too low, too high, then meets the orange shear line.'],
    [28, 'The turner', 'Gentle pressure turns the center of the lock when the pins line up.'],
    [32, 'Choosing a turner', 'The 2-in-1, flat, Ergo and Reaper turners fit different keyways. Leave room for the hook.'],
    [36, 'Hooks & rakes', 'Genesis short and medium hooks lift one pin at a time. Quad and quint wave rakes brush a row.'],
    [42, 'Apex Lite', 'Five thinner picks give different reaches in tight spaces. Compare the Gem, Gentle Reach, Scooped Medium, Deforest Diamond and Crescent.'],
    [48, 'Tweezers & patch', 'Relax the reverse-grip tweezers to hold a pin. Squeeze to release it into a groove in the pinning patch.'],
    [52, 'Security pins', 'A spool has a narrow waist. A serrated driver has grooves. Both can make misleading clicks.'],
    [56, 'The extras', 'Combs lift a row on compatible locks. Shims move a loose spring latch on the bench. The logo patch looks good on a bag.'],
    [60, 'Tool storage', 'Pins go in the two organizers. Picks slide into the Tradecraft case. Keep them in the toolbox.'],
    [64, 'Book tabs', 'In Practical Lock Picking by Deviant Ollam, see page 37 for technique, 85 for practice and 207 for the tool reference.'],
    [68, 'Workbench rules', 'Practice only on loose locks you own that secure nothing.'],
    [72, 'Practice locks', 'Master Lock 140D, ABUS 55/40 and American Lock A1106RED.'],
    [78, 'Click!', 'The music drops out. The shackle springs open with a click.'],
    [80, 'Merry Christmas', 'Merry Christmas, Donnovin. Can’t wait to hear that first click. Your guide is at neat.industries/locksport/.']
  ];
  const stamp = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2,'0');
  const box = document.createElement('dialog');
  box.id = 'ni-reel';
  box.setAttribute('aria-labelledby','ni-title');
  box.innerHTML = [
    '<div class="ni-head"><strong id="ni-title">Donnovin’s Workbench<span>.</span></strong>',
    '<button type="button" id="ni-close" aria-label="Close film" autofocus>×</button></div>',
    '<div class="ni-body"><div class="ni-screen">',
    '<video playsinline preload="none" aria-label="Donnovin’s Christmas film. Instrumental music with on-screen explanations."></video>',
    '<button type="button" id="ni-play" aria-label="Play film"><span aria-hidden="true"></span></button><span id="ni-loading" role="status" hidden>Loading film…</span></div>',
    '<p id="ni-issue" hidden>Playback didn’t start. <a>Open the MP4</a> or read the film below.</p>',
    '<div class="ni-row"><label for="ni-select">Jump to</label><select id="ni-select" aria-label="Jump to chapter"></select></div>',
    '<details><summary>Read the film</summary><p>Instrumental music and mechanical clicks accompany the illustrations.</p><ol></ol></details></div>'
  ].join('');
  document.body.append(box);
  const q = sel => box.querySelector(sel);
  const video = q('video'), play = q('#ni-play'), menu = q('select'), issue = q('#ni-issue');
  const list = q('ol');
  for (const [t, name, line] of chapters) {
    menu.add(new Option(stamp(t)+'  ·  '+name,t));
    const item = document.createElement('li'), point = document.createElement('button');
    point.type = 'button';
    point.textContent = stamp(t) + '  ' + name;
    point.addEventListener('click', () => {
      q('details').open = false;
      q('.ni-body').scrollTop = 0;
      start(t);
    });
    item.append(point,document.createTextNode(' '+line));
    list.append(item);
  }
  let seek = null;
  const update = () => {
    if (seek !== null || document.activeElement === menu) return;
    let i = 0;
    while (i+1 < chapters.length && video.currentTime >= chapters[i+1][0]) i++;
    if (menu.selectedIndex !== i) menu.selectedIndex = i;
  };
  const jump = () => {
    if (seek !== null && video.readyState > 0) { video.currentTime = seek; seek = null; }
  };
  // Some static hosts do not honor byte ranges. On those hosts one local
  // object URL makes all chapters seekable, including repeat plays.
  const loading = q('#ni-loading');
  let waiting = null, clipURL = null;
  function start(t) {
    if (typeof t === 'number') seek = t;
    issue.hidden = true;
    play.hidden = true;
    if (script.hasAttribute('data-full-file') && !clipURL) {
      loading.hidden = false;
      if (!waiting) waiting = fetch(source).then(async response => {
        if (!response.ok) throw new Error('Video unavailable');
        const movie = await response.blob();
        clipURL = URL.createObjectURL(movie.slice(0, movie.size, 'video/mp4'));
      }).catch(() => {clipURL = source;}).finally(() => {
        loading.hidden = true;
        waiting = null;
        if (box.open) start();
        else play.hidden = false;
      });
      return;
    }
    if (!video.hasAttribute('src') || video.error) video.src = clipURL || source;
    jump();
    video.controls = true;
    video.play().catch(() => {
      if (box.open && video.paused && !video.error) { play.hidden = false; video.controls = false; }
    });
  }
  function openFilm(auto) {
    if (!box.open) {
      video.poster = asset('cover.webp');
      box.showModal();
      q('.ni-body').scrollTop = 0;
    }
    if (auto) start(video.ended ? 0 : undefined);
  }
  launch.addEventListener('click',() => openFilm(true));
  play.addEventListener('click',() => start());
  menu.addEventListener('change',() => { start(Number(menu.value)); menu.blur(); });
  video.addEventListener('loadedmetadata',jump);
  video.addEventListener('timeupdate',update);
  video.addEventListener('error', () => {
    q('#ni-issue a').href = source;
    issue.hidden = false;
    play.hidden = true;
  });
  video.addEventListener('playing',() => {play.hidden = true; video.controls = true;});
  // Play once: never loop, and close the player when the film ends.
  video.loop = false;
  video.addEventListener('ended', () => {
    const fs = document.fullscreenElement || document.webkitFullscreenElement;
    if (fs && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    else if (fs && document.webkitExitFullscreen) document.webkitExitFullscreen();
    if (video.webkitDisplayingFullscreen && video.webkitExitFullscreen) video.webkitExitFullscreen();
    if (box.open) box.close();
  });
  q('#ni-close').addEventListener('click',() => box.close());
  box.addEventListener('click', ev => {
    if (ev.target !== box) return;
    const a=box.getBoundingClientRect();
    if (ev.clientX < a.left || ev.clientX > a.right || ev.clientY < a.top || ev.clientY > a.bottom) box.close();
  });
  box.addEventListener('keydown',ev=>{ if(ev.key==='/') ev.stopPropagation(); });
  box.addEventListener('close',() => {
    video.pause();
    if (location.hash === '#film') history.replaceState(history.state,'',location.pathname+location.search);
    launch.focus({preventScroll:true});
  });
  function checkHash() {
    if (location.hash === '#film') openFilm(false);
    else if (box.open) box.close();
  }
  window.addEventListener('hashchange',checkHash);
  checkHash();
})();

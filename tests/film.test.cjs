// Run from the repo root: node --test tests/film.test.cjs
// Execute the actual player with a small DOM/media double and controllable fetches.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

const source = readFileSync(require('node:path').join(__dirname, '../public/assets/film.js'), 'utf8');
const base = 'https://neat.example/';
const a = base + 'a.mp4';
const b = base + 'b.mp4';

class Element extends EventTarget {
  focus(options) { this.focusOptions = options; }
  click() { this.dispatchEvent(new Event('click', { cancelable: true })); }
  setAttribute(name, value) { this[name] = value; }
  removeAttribute(name) { delete this[name]; }
}

function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

// Allow all promise continuations from fetch(), blob(), and play() to finish.
const flush = () => new Promise(resolve => setImmediate(resolve));

function player() {
  const triggers = ['a', 'b'].map(name => Object.assign(new Element(), {
    dataset: { film: name + '.mp4', title: name.toUpperCase(), poster: name + '.jpg' }
  }));
  const close = new Element();
  const title = new Element();
  const status = new Element();
  const video = Object.assign(new Element(), {
    paused: true, ended: false, currentTime: 0, plays: 0, playError: null,
    play() {
      this.plays++;
      if (this.playError) return Promise.reject(this.playError);
      this.paused = false;
      return Promise.resolve();
    },
    pause() { this.paused = true; }
  });
  const box = Object.assign(new Element(), {
    open: false,
    showModal() { this.open = true; },
    close() {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    },
    querySelector(selector) {
      return { video, '.nf-status': status, '.nf-title': title, '.nf-close': close }[selector];
    }
  });
  const requests = [];
  const objectURLs = [];
  const document = {
    querySelectorAll: () => triggers,
    createElement: tag => tag === 'dialog' ? box : new Element(),
    head: { append() {} },
    body: { append() {} }
  };

  class TestURL extends URL {
    static createObjectURL(blob) {
      assert.equal(blob.type, 'video/mp4');
      const url = 'blob:film-' + (objectURLs.length + 1);
      objectURLs.push(url);
      return url;
    }
  }
  vm.runInNewContext(source, {
    document, location: { href: base }, URL: TestURL,
    fetch(url) {
      const request = deferred();
      requests.push({ url, ...request });
      return request.promise;
    }
  });

  const respond = (index, blob = new Blob(['video'])) => requests[index].resolve({
    ok: true, blob: () => Promise.resolve(blob)
  });
  return { triggers, box, close, video, title, status, requests, objectURLs, respond, document };
}

test('closing before fetch completes, then reopening, attaches the cached blob', async () => {
  const p = player();
  p.triggers[0].click();
  assert.equal(p.requests.length, 1);
  assert.equal(p.status.innerHTML, 'Loading video…');
  p.close.click();
  p.respond(0);
  await flush();
  assert.equal(p.box.open, false);
  assert.equal(p.video.src, undefined);
  assert.equal(p.video.plays, 0);

  p.triggers[0].click();
  await flush();
  assert.equal(p.box.open, true);
  assert.equal(p.video.src, p.objectURLs[0]);
  assert.equal(p.requests.length, 1);
  assert.equal(p.status.hidden, true);
  assert.equal(p.video.controls, true);
  assert.equal(p.video.plays, 1);
});

test('reopening while a previous blob body is pending cannot attach the stale result', async () => {
  const p = player();
  p.triggers[0].click();
  const body = deferred();
  p.requests[0].resolve({ ok: true, blob: () => body.promise });
  await flush();
  p.close.click();

  p.triggers[0].click();
  assert.equal(p.requests.length, 2);
  assert.equal(p.video.plays, 0);
  p.respond(1);
  await flush();
  const activeURL = p.video.src;
  assert.equal(activeURL, p.objectURLs[0]);
  body.resolve(new Blob(['older video']));
  await flush();
  assert.equal(p.video.src, activeURL);
  assert.equal(p.video.plays, 1);
});

test('a reopened film ignores a stale failure while its new request is pending', async () => {
  const p = player();
  p.triggers[0].click();
  p.close.click();
  p.triggers[0].click();
  assert.equal(p.requests.length, 2);
  p.requests[0].reject(new Error('older request failed'));
  await flush();
  assert.equal(p.video.src, undefined);
  assert.equal(p.video.plays, 0);
  assert.equal(p.status.innerHTML, 'Loading video…');
  p.respond(1);
  await flush();
  assert.equal(p.video.src, p.objectURLs[0]);
  assert.equal(p.video.plays, 1);
});

test('closing during a failed fetch allows the same film to retry', async () => {
  const p = player();
  p.triggers[0].click();
  p.close.click();
  p.requests[0].reject(new Error('network failure'));
  await flush();
  assert.equal(p.video.src, undefined);

  p.triggers[0].click();
  assert.equal(p.requests.length, 2);
  p.respond(1);
  await flush();
  assert.equal(p.video.src, p.objectURLs[0]);
  assert.equal(p.video.plays, 1);
});

test('a different film opened after closing wins over a late response', async () => {
  const p = player();
  p.triggers[0].click();
  p.close.click();
  p.triggers[1].click();
  assert.deepEqual(p.requests.map(request => request.url), [a, b]);
  p.respond(1);
  await flush();
  const activeURL = p.video.src;
  assert.equal(activeURL, p.objectURLs[0]);
  p.respond(0);
  await flush();
  assert.equal(p.video.src, activeURL);
  assert.equal(p.video.plays, 1);
  assert.equal(p.title.innerHTML, 'B<span>.</span>');
});

test('a loaded film resumes on reopen and a switched film uses the blob cache', async () => {
  const p = player();
  p.triggers[0].click();
  p.respond(0);
  await flush();
  const firstURL = p.video.src;
  assert.equal(p.video.poster, 'a.jpg');
  assert.equal(p.video['aria-label'], 'A');
  assert.equal(p.video.loop, false);
  p.video.currentTime = 12;
  p.close.click();
  assert.equal(p.video.paused, true);
  assert.deepEqual({ ...p.triggers[0].focusOptions }, { preventScroll: true });
  p.triggers[0].click();
  assert.equal(p.video.src, firstURL);
  assert.equal(p.video.currentTime, 12);
  assert.equal(p.requests.length, 1);

  p.close.click();
  p.triggers[1].click();
  p.respond(1);
  await flush();
  assert.notEqual(p.video.src, firstURL);
  p.close.click();
  p.triggers[0].click();
  assert.equal(p.video.src, firstURL);
  assert.equal(p.requests.length, 2);
});

test('switching back to a loaded film after interrupting another restores its cached source', async () => {
  const p = player();
  p.triggers[0].click();
  p.respond(0);
  await flush();
  const firstURL = p.video.src;
  p.close.click();
  p.triggers[1].click();
  assert.equal(p.video.src, undefined);
  p.close.click();

  p.triggers[0].click();
  assert.equal(p.video.src, firstURL);
  assert.equal(p.requests.length, 2);
  p.respond(1);
  await flush();
  assert.equal(p.video.src, firstURL);
  assert.equal(p.video.plays, 2);
});

test('failed fetch still streams the original URL and reports media errors', async () => {
  const p = player();
  p.triggers[0].click();
  p.requests[0].resolve({ ok: false, status: 503 });
  await flush();
  assert.equal(p.video.src, a);
  assert.equal(p.video.controls, true);
  assert.equal(p.video.plays, 1);
  p.video.dispatchEvent(new Event('error'));
  assert.ok(p.status.innerHTML.includes('href="' + a + '"'));
  p.close.click();
  p.triggers[0].click();
  assert.equal(p.requests.length, 1);
  assert.equal(p.video.src, a);
});

test('blocked autoplay shows a prompt; ending closes the dialog and reopening restarts', async () => {
  const p = player();
  p.video.playError = new Error('autoplay blocked');
  p.triggers[0].click();
  p.respond(0);
  await flush();
  assert.equal(p.status.innerHTML, 'Tap play to start');
  p.video.playError = null;
  p.video.dispatchEvent(new Event('playing'));
  assert.equal(p.status.hidden, true);

  p.document.fullscreenElement = p.video;
  let fullscreenExited = false;
  p.document.exitFullscreen = () => {
    fullscreenExited = true;
    return Promise.resolve();
  };
  p.video.currentTime = 20;
  p.video.ended = true;
  p.video.dispatchEvent(new Event('ended'));
  assert.equal(fullscreenExited, true);
  assert.equal(p.box.open, false);
  assert.equal(p.video.paused, true);
  p.triggers[0].click();
  assert.equal(p.video.currentTime, 0);
  assert.equal(p.requests.length, 1);
});

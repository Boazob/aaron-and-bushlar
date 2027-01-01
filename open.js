/* The opening: a spilled jar of beads. Run a finger through them and they thread themselves into two names. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, hero = document.getElementById('hero'), cv = document.getElementById('names'), ask = document.getElementById('ask'), body = document.body, C = COUPLE;
  let F, N, state = 'loose', caught = 0, wW = 0;
  const rnd = Math.random, lay = () => {
    const W = cv.clientWidth, H = cv.clientHeight, wide = W >= 900, s = wide ? Math.min(W * .53 / 900, H * .84 / 850) : Math.min(W / 900, H * .47 / 815), ox = wide ? W * .05 : (W - 900 * s) / 2, oy = wide ? (H - 850 * s) / 2 - 30 * s : 0, step = Math.max(3.3, 6.1 * s), P = [];
    const put = (t, x, y, w, tilt) => { const z = w / Beads.measure(t).w; for (const p of Beads.word(t, Math.min(z, 330) * s, step, tilt)) P.push([ox + x * s + p[0], oy + y * s + p[1], p[2]]); };
    put(C.one, 46, 372, 800, 6); put('&', 52, 548, 118, 0); put(C.two, 58, 782, 808, 6);
    hero.style.setProperty('--s', s); hero.style.setProperty('--ox', ox + 'px'); hero.style.setProperty('--oy', oy + 'px'); return { P, r: step * .49, W, H };
  };
  const PAL = ['ivory', 'ivory', 'mint', 'rust', 'gold', 'rust', 'gold', 'rust'];
  function build(loose) {
    wW = innerWidth; F ? F.fit() : F = new Beads.Field(cv); const { P, r, W, H } = lay(); N = P.length;
    if (!loose) { F.set(P, r, PAL); return; }
    // spill them: an even scatter, thicker towards the middle, with a clearing for the words
    const box = ask.querySelector('div').getBoundingClientRect(), b0 = hero.getBoundingClientRect(), cx = box.left - b0.left + box.width / 2, cy = box.top - b0.top + box.height / 2, rx = box.width / 2 + 30, ry = box.height / 2 + 30;
    F.set(P, r, PAL, () => { let x, y, d; do { x = W * (rnd() < .6 ? .5 + (rnd() + rnd() - 1) * .62 : rnd()); y = H * (rnd() < .6 ? .5 + (rnd() + rnd() - 1) * .62 : rnd()); d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; } while (d < 1 || x < 2 || x > W - 2 || y < 2 || y > H - 2); return [x, y, -1]; });
  }
  const at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  let px = null, py = null;
  function sweep(x, y) {
    if (!N) return;
    const b = F.b, R = Math.max(44, Math.min(74, F.W * .1)), mx = px === null ? 0 : x - px, my = py === null ? 0 : y - py; px = x; py = y; let hit = 0;
    for (let i = 0; i < N; i++) { if (F.w[i] !== -1) continue; const dx = b[i * 6] - x, dy = b[i * 6 + 1] - y, d = Math.hypot(dx, dy); if (d < R) { F.w[i] = .02 + rnd() * .22; F.vx[i] = mx * 16 + (rnd() - .5) * 260; F.vy[i] = my * 16 + (rnd() - .5) * 260; caught++; hit++; } else if (d < R * 1.7) { const q = 90 * (1.7 - d / R) / d; F.vx[i] += dx * q; F.vy[i] += dy * q; } }
    if (hit) { Sound.tick(.1); ask.classList.add('busy'); } F.go(); if (caught > N * .4) gather(x, y);
  }
  function gather(x, y) {
    if (state !== 'loose') return; state = 'gather'; ask.classList.add('gone'); const b = F.b;
    for (let i = 0; i < N; i++) if (F.w[i] === -1) { F.w[i] = .05 + Math.hypot(b[i * 6] - x, b[i * 6 + 1] - y) / 900 + rnd() * .35; F.vx[i] = (rnd() - .5) * 500; F.vy[i] = (rnd() - .5) * 500; }
    F.go(); let k = 0; const t = setInterval(() => { Sound.tick(.07); if (++k > 30) clearInterval(t); }, 38); setTimeout(done, 1500);
  }
  function done() { state = 'set'; hero.classList.add('in'); body.classList.remove('shut'); cv.style.touchAction = 'pan-y'; dispatchEvent(new Event('opened')); }
  cv.addEventListener('pointerdown', e => { Sound.wake(); if (state === 'loose') { px = py = null; sweep(...at(e)); } });
  cv.addEventListener('pointerup', () => { Sound.wake(); if (caught) Sound.play(); });
  cv.addEventListener('pointermove', e => { const [x, y] = at(e); if (state === 'loose') sweep(x, y); else if (state === 'set' && !still) { F.push(x, y, 42, 190); if (rnd() < .3) Sound.tick(.03); } });
  document.getElementById('auto').onclick = () => { Sound.wake(); Sound.play(); Ready.then(() => { caught = N; gather(F.W / 2, F.H / 2); }); };
  document.getElementById('again').onclick = () => { scrollTo(0, 0); if (still) return; state = 'loose'; caught = 0; hero.classList.remove('in'); ask.classList.remove('gone', 'busy'); body.classList.add('shut'); cv.style.touchAction = 'none'; build(true); };
  addEventListener('resize', () => { if (innerWidth !== wW && F) { if (state === 'loose') { caught = 0; build(true); } else build(false); } });
  const ready = Promise.race([Promise.all([document.fonts.load('900 60px "Sansita Swashed"'), document.fonts.load('700 30px Sansita')]), new Promise(r => setTimeout(r, 4000))]);
  window.Ready = ready.then(() => { if (still) { ask.hidden = true; build(false); done(); } else build(true); window.__open = { gather, get F() { return F; } }; });
})();

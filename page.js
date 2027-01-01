/* Everything after the names. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, C = COUPLE, $ = i => document.getElementById(i), all = (q, f) => document.querySelectorAll(q).forEach(f), rgb = Beads.rgb;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), DAY = 864e5, vows = new Date(C.vows), dayNo = t => Math.floor((+t + C.utcOffset * 36e5) / DAY);
  const fmt = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: C.timezone, ...o }).format(d), clock = t => { const m = Math.round(t * 60), h = Math.floor(m / 60), q = m % 60; return `${h % 12 || 12}${q ? '.' + String(q).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
  all('.one', e => e.textContent = C.one); all('.two', e => e.textContent = C.two); const wd = fmt(vows, { weekday: 'long' });
  $('dd').textContent = fmt(vows, { day: 'numeric' }); $('dm').textContent = `${fmt(vows, { month: 'long' })} ${fmt(vows, { year: 'numeric' })}, a ${wd}`; $('dt').textContent = C.vowsInWords; $('dp').textContent = C.place;
  const jobs = [], onSize = f => { jobs.push(f); f(); }; let w0 = innerWidth, rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== w0) { w0 = innerWidth; jobs.forEach(f => f()); } }, 180); });
  const seen = new WeakMap(), eye = new IntersectionObserver(es => es.forEach(e => { seen.set(e.target, e.isIntersecting); if (e.isIntersecting && e.target.__wake) e.target.__wake(); }), { rootMargin: '60px' });
  const local = (cv, e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };

  /* woven borders between the cloths, and the strings things hang from */
  all('.seam', s => { const { a, b, c } = s.dataset; s.style.backgroundImage = Beads.strip(24, 9, 6, (i, j) => { if (j === 0 || j === 8) return 'ivory'; const u = Math.abs((i % 12) - 5.5), v = j - 1; return v > u + .6 ? (v > u + 2.6 ? c : 'ivory') : a === 'navy' || a === 'rust' || a === 'gold' || a === 'mint' ? (v < 1 && u < 1 ? c : a) : b; }); });
  $('rail').style.backgroundImage = Beads.strip(9, 2, 8, (i, j) => (i + j) % 9 < 6 ? 'navy' : (i + j) % 9 === 7 ? 'rust' : 'ivory');
  const cord = Beads.strip(1, 9, 8, (i, j) => j % 9 === 4 ? 'rust' : j % 3 ? 'navy' : 'ivory'); all('#tags li', l => l.style.backgroundImage = cord);

  /* a word that drops into place bead by bead the first time it is seen */
  function strung(cv, pal, make) {
    let F, shown = false; const set = first => { F ? F.fit() : F = new Beads.Field(cv); const { pts, r } = make(F.W, F.H); F.set(pts, r, pal, first && !still ? p => [p[0] + (Math.random() - .5) * 30, -20 - Math.random() * 260, .02 + p[0] / F.W * .9 + Math.random() * .25] : null); };
    const hide = () => { F = F || new Beads.Field(cv); }; cv.addEventListener('pointermove', e => { if (!still && shown) { F.push(...local(cv, e), 40, 170); Math.random() < .3 && Sound.tick(.03); } });
    return { show() { if (shown) return; shown = true; set(true); F.go(); let k = 0; const t = setInterval(() => { Sound.tick(.045); ++k > 26 && clearInterval(t); }, 42); }, redo(anim) { if (shown) { set(anim); anim && F.go(); } }, hide };
  }
  const once = (el, f, th = .35) => { if (still) return f(); const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); f(); } }, { threshold: th }); o.observe(el); };

  Ready.then(() => {
    /* ---- the guest ---- */
    let who = 'You';
    const gcv = $('gname1'), plan = (W, wide = W >= 900, mw = Math.min(W - 40, 1000), maxH = wide ? 330 : 300, cap = wide ? 260 : 210) => { // break the name into lines so that it is as big as it can be
      const ws = who.split(' '); let best = null;
      for (let m = 0; m < 1 << Math.min(ws.length - 1, 6); m++) { const L = [[]]; ws.forEach((x, i) => { L[L.length - 1].push(x); if (m >> i & 1) L.push([]); }); const t = L.filter(l => l.length).map(l => l.join(' ')), z = Math.min(cap, ...t.map(x => mw / (Beads.measure(x).w + .03)), maxH / (t.length * .95)); if (!best || z > best.z * 1.02) best = { z, t }; } return best; };
    const gl = strung(gcv, ['ivory', 'ivory', 'navy', 'gold', 'mint', 'navy'], (W, H) => { const { z, t } = plan(W), step = Math.max(3.2, Math.min(6, z / 30)), pts = [], x0 = W >= 1124 ? (W - 1080) / 2 : 20; t.forEach((l, i) => { const w = Beads.measure(l).w * z, off = t.length > 1 && i % 2 ? Math.min(W - 24 - w, x0 + 34) : x0; for (const p of Beads.word(l, z, step, 4)) pts.push([Math.max(6, off) + p[0], 26 + w * .07 + z * .78 + i * z * .95 + p[1], p[2]]); }); return { pts, r: step * .49 }; });
    const tall = () => { const { z, t } = plan(gcv.clientWidth), w = Math.max(...t.map(l => Beads.measure(l).w * z)); gcv.style.height = Math.ceil(26 + w * .07 + z * .78 + (t.length - 1) * z * .95 + z * .34) + 'px'; };
    tall(); once(gcv, gl.show); jobs.push(() => { tall(); gl.redo(); });
    // the same name again under the reply form, where a guest without a link of their own can watch it being strung
    const mcv = $('mine'), small = W => plan(W, false, W - 16, 170, 92), ml = strung(mcv, ['navy', 'navy', 'rust', 'navy', 'gold', 'navy'], W => { const { z, t } = small(W), step = Math.max(2.6, Math.min(4.6, z / 26)), pts = []; t.forEach((l, i) => { const w = Beads.measure(l).w * z; for (const p of Beads.word(l, z, step, 4)) pts.push([6 + p[0], 10 + w * .07 + z * .78 + i * z * .95 + p[1], p[2]]); }); return { pts, r: step * .49 }; });
    const low = () => { const { z, t } = small(mcv.clientWidth), w = Math.max(...t.map(l => Beads.measure(l).w * z)); mcv.style.height = Math.ceil(10 + w * .07 + z * .78 + (t.length - 1) * z * .95 + z * .34) + 'px'; };
    jobs.push(() => { if (!mcv.hidden && mcv.clientWidth) { low(); ml.redo(); } });
    let own = null, pause; const typed = () => { clearTimeout(pause); if (own) return; const n = $('who').value.trim().replace(/\s+/g, ' ') || 'You'; if (n === who) return;
      const root = document.documentElement, y = $('form').getBoundingClientRect().top; root.style.overflowAnchor = 'none'; // the name further up may change height, so hold the form still
      who = n; $('gn').textContent = $('cg').textContent = n; tall(); gl.redo(true); scrollBy({ top: $('form').getBoundingClientRect().top - y, behavior: 'instant' }); requestAnimationFrame(() => requestAnimationFrame(() => { root.style.overflowAnchor = ''; }));
      mcv.hidden = n === 'You'; if (!mcv.hidden && mcv.clientWidth) { low(); ml.show(); ml.redo(true); } };
    $('who').addEventListener('input', () => { clearTimeout(pause); pause = setTimeout(typed, 700); }); $('who').addEventListener('change', () => { clearTimeout(pause); pause = setTimeout(typed, 400); }); // a beat later, so the tap that left the box still lands where it was aimed
    $('form').addEventListener('submit', typed, true);
    Guest.tool(C.page, g => {
      own = g; if (g) { clearTimeout(pause); mcv.hidden = true; }
      const n = g ? g.name : 'You'; $('gn').textContent = $('cg').textContent = n; $('ga').textContent = g ? `It admits ${Guest.words(g.admits)}` : 'Each guest gets their own name here'; $('ca').textContent = g ? `Admits ${Guest.words(g.admits)}. Bring this card with you` : 'Bring this card with you'; if (g) $('who').value = g.name;
      if (n !== who) { who = n; tall(); gl.redo(true); }
      const f = $('heads'); f.querySelectorAll('label').forEach(x => x.remove()); for (let i = 1; i <= Math.min(g ? g.admits : 4, 10); i++) { const l = document.createElement('label'); l.innerHTML = `<input type="radio" name="c" value="${i}"${i === 1 ? ' checked' : ''}><span>${i}</span>`; f.append(l); }
    });

    /* ---- how long ---- */
    const left = () => Math.max(0, dayNo(vows) - dayNo(Date.now())); let shownN = left();
    const nl = strung($('num'), ['navy', 'navy', 'rust', 'gold', 'ivory', 'rust', 'gold'], (W, H) => { const t = String(shownN), m = Beads.measure(t), z = Math.min(H * .86 / (m.up + .07 * m.w), W * .9 / m.w), step = Math.max(3.6, z / 36), w = m.w * z; return { pts: Beads.word(t, z, step, 4).map(p => [(W - w) / 2 + p[0], H * .9 + p[1], p[2]]), r: step * .49 }; }); once($('num'), nl.show); jobs.push(() => nl.redo());
    const said = () => { const L = left(), over = Date.now() > +new Date(C.ends); $('num').style.display = L ? '' : 'none'; $('left').textContent = L > 1 ? 'days until we need you by the lake' : L ? 'day until we need you by the lake' : over ? 'It was a very good day' : 'It is today. Come.'; if (L !== shownN) { shownN = L; L && nl.redo(true); } }; said(); setInterval(said, 30000);
  });

  /* ---- abacus: what is left sits on the left, what has gone slides to the right ---- */
  {
    const cv = $('rods'), R = [['weeks', 52, 'rust'], ['days', 7, 'gold'], ['hours', 24, 'navy'], ['minutes', 60, 'ivory']], pos = R.map(() => null); let s; eye.observe(cv); const buf = new Float32Array(150 * 6);
    const paint = () => {
      const { W, H, k, g } = s, ms = Math.max(0, +vows - Date.now()), m = ms / 6e4, v = [Math.min(52, Math.floor(m / 10080)), Math.floor(m / 1440) % 7, Math.floor(m / 60) % 24, Math.floor(m) % 60], part = m % 1; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); let n = 0;
      let y = 40; R.forEach(([t, N, c], i) => { const two = N > 30, per = two ? N / 2 : N, d = Math.min(21, W * .82 / per), r = d * .49, rod = Y => { g.lineCap = 'round'; for (const [q, w, c2] of [[4, 4, 'rgba(0,0,0,.22)'], [0, 3, '#6d4a1d']]) { g.strokeStyle = c2; g.lineWidth = w; g.beginPath(); g.moveTo(2, Y + q); g.lineTo(W - 2, Y + q); g.stroke(); } };
        g.fillStyle = '#1d2b4a'; g.font = '700 22px Sansita'; g.fillText(`${v[i]} ${v[i] === 1 ? t.slice(0, -1) : t}`, 0, y - 18); rod(y); if (two) rod(y + d + 5);
        for (let j = 0; j < N; j++) { const line = j < per ? 0 : 1, u = j % per, home = d * (u + .5) + 2, gone = W - 2 - d * (per - u - .5), go = i === 3 && j === v[i] && ms, x = go ? mix(gone, home, part) : j < v[i] ? home : gone; const q = pos[i] || (pos[i] = []); q[j] = q[j] === undefined || still ? x : mix(q[j], x, .2); buf.set([q[j], y + line * (d + 5), r, ...(go ? rgb.rust : (j + 1) % 10 === 0 && N > 7 ? rgb.gold : rgb[c])], n++ * 6); } y += two ? 92 : 76; });
      g.setTransform(1, 0, 0, 1, 0, 0); Beads.draw(g, W, H, k, buf, n);
    };
    onSize(() => { s = Beads.size(cv); pos.fill(null); paint(); }); Ready.then(paint); setInterval(() => { if (seen.get(cv)) paint(); }, still ? 1000 : 50);
  }

  /* ---- the curtain ---- */
  {
    const cv = $('strings'), sec = $('veil'); let s, n, m, gap, r, X, V, buf, len, on = false, last = -1, shut = true;
    const open = () => still ? 1 : ease(clamp(-(sec.getBoundingClientRect().top) / (innerHeight * .8) - .06)), top = (i, p) => { const a = (i + .5) / n * s.W, side = i < n / 2 ? 3 + i * 3.4 : s.W - 3 - (n - 1 - i) * 3.4; return mix(a, side, p); };
    const col = (i, j) => { const u = Math.abs(((i + 6) % 12) - 5.5), v = Math.abs((j % 18) - 8.5), q = u * 1.45 + v; return q < 2.6 ? 'gold' : q < 5.4 ? 'rust' : q < 7.2 ? 'ivory' : q < 9 ? 'navy' : 'mint'; };
    onSize(() => { s = Beads.size(cv); const wide = s.W >= 900; n = Math.round(s.W / (wide ? 17 : 12.6)); gap = wide ? 13 : 10; r = gap * .48; m = Math.ceil(s.H / gap) + 1; X = new Float32Array(n * m); V = new Float32Array(n * m); buf = new Float32Array(n * m * 6); const p = open(); len = Array.from({ length: n }, (_, i) => m - Math.round(Math.abs(((i + 6) % 12) - 5.5) * 1.2) ); let o = 0; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++, o++) { X[o] = top(i, p); const c = rgb[col(i, j)], t = .92 + .1 * Math.random(); buf.set([X[o], j * gap, r, c[0] * t, c[1] * t, c[2] * t], o * 6); } draw(); });
    function draw() { const { g, W, H, k } = s; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, 0, 0); g.strokeStyle = 'rgba(20,20,20,.5)'; g.lineWidth = .8; for (let i = 0; i < n; i++) { g.beginPath(); for (let j = 0; j < m; j += 3) { const o = i * m + j; j ? g.lineTo(X[o], j * gap) : g.moveTo(X[o], 0); } g.stroke(); } g.setTransform(1, 0, 0, 1, 0, 0); Beads.draw(g, W, H, k, buf, n * m); }
    const step = () => { const p = open(); let busy = Math.abs(p - last) > .0004; last = p; $('there').classList.toggle('on', p > .93); for (let q = 0; q < 2; q++) for (let i = 0; i < n; i++) { X[i * m] += (top(i, p) - X[i * m]) * .3; for (let j = 1; j < m; j++) { const o = i * m + j, w = 1 - j / m, x = X[o]; let a = (X[o - 1] - x) * (.5 * w + .05); if (j < m - 1) a += (X[o + 1] - x) * (.5 * (w - 1 / m) + .05); a += (X[i * m] - x) * .0016; V[o] = (V[o] + a) * .982; } for (let j = 1; j < m; j++) { const o = i * m + j; X[o] += V[o]; if (!busy && Math.abs(V[o]) > .02) busy = true; } } for (let o = 0; o < n * m; o++) buf[o * 6] = X[o]; draw(); return busy; };
    const run = () => { if (on || still) return; on = true; const f = () => { if (step() && seen.get(cv) !== false) requestAnimationFrame(f); else on = false; }; requestAnimationFrame(f); };
    cv.__wake = run; eye.observe(cv);
    let lx = 0; const poke = e => { const [x, y] = local(cv, e), dx = clamp(x - lx, -26, 26); lx = x; let hit = false; for (let o = 0; o < n * m; o++) { const a = X[o] - x, b = buf[o * 6 + 1] - y, d = a * a + b * b; if (d < 2300) { V[o] += (a > 0 ? 1 : -1) * (1 - d / 2300) * 2.6 + dx * .09; hit = true; } } if (hit) { Sound.tick(.05); run(); } }; cv.addEventListener('pointermove', poke); cv.addEventListener('pointerdown', e => { lx = local(cv, e)[0]; Sound.wake(); poke(e); });
  }

  /* ---- the day ---- */
  {
    const ol = $('neck'), cv = $('thread'), sec = $('day'), E = C.day, big = [], roll = new Image(); let y0 = 120, gap, W, H, A, off = 0;
    E.forEach(([t, a, b], i) => { const im = new Image(); im.src = `art/b${i % 7}.webp`; im.alt = ''; big.push(im); const li = document.createElement('li'); li.className = (i % 2 ? 'l' : 'r') + (i > 2 ? ' dusk' : ''); const q = ['time', 'b', 'p'].map(x => document.createElement(x)); q[0].textContent = clock(t); q[1].textContent = a; q[2].textContent = b; li.append(...q); ol.append(im, li); });
    roll.src = 'art/b7.webp'; roll.alt = ''; roll.id = 'roll'; ol.append(roll); const X = y => W / 2 - A * Math.cos(Math.PI * (y - y0) / gap);
    onSize(() => { W = ol.clientWidth; gap = W < 600 ? 250 : 330; A = W < 600 ? W / 2 - 58 : W * .34; H = y0 + gap * (E.length - 1) + 190; ol.style.height = H + 'px'; const li = ol.querySelectorAll('li'); big.forEach((b, i) => { const y = y0 + i * gap; b.style.left = X(y) + 'px'; b.style.top = y + 'px'; li[i].style.top = y + 'px'; if (W >= 600) li[i].style.cssText += `;width:38%;${i % 2 ? 'left:auto;right:' + (W - X(y) + 82) + 'px' : 'right:auto;left:' + (X(y) + 82) + 'px'}`; else li[i].style.width = ''; });
      const s = Beads.size(cv), d = 9, a = []; let px = X(0), py = 0, run = 0, i = 0; for (let y = 0; y < H + 12; y += .5) { const x = X(y); run += Math.hypot(x - px, y - py); px = x; py = y; if (run >= d) { run -= d; const c = i++ % 11; a.push(x, y, d * .48, ...rgb[c === 5 ? 'rust' : c === 4 || c === 6 ? 'gold' : y > y0 + gap * 2.5 ? 'mint' : c % 2 ? 'ivory' : 'navy']); } } Beads.draw(s.g, s.W, s.H, s.k, new Float32Array(a), a.length / 6);
      const T = sec.clientHeight, at = i => ((ol.offsetTop + y0 + gap * i) / T * 100).toFixed(1) + '%'; const dot = 'radial-gradient(circle,rgba(255,255,255,.22) 0 .8px,transparent 1.4px)'; sec.style.background = `${dot} 0 0/18px 18px,${dot} 9px 9px/18px 18px,linear-gradient(#ecbd57,#e6ac42 ${at(0)},#dd9333 ${at(2)},#b5421b ${at(2.75)},#a53a1c ${at(3.1)},#452543 ${at(3.8)},#1d2b4a ${at(4.7)})`; move(); });
    function move() { const b = ol.getBoundingClientRect(), y = clamp(innerHeight * .5 - b.top, 0, H + 40); roll.style.transform = `translate(${X(y)}px,${y}px) rotate(${y * 1.6}deg)`; big.forEach((q, i) => { const on = y >= y0 + i * gap - 30; if (on !== q.classList.contains('on')) { q.classList.toggle('on', on); on && Sound.tick(.12, .5); } }); }
    if (still) { roll.hidden = true; } let tick = false; addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; move(); }); }, { passive: true });
  }

  /* ---- tags that swing ---- */
  if (!still) { const L = [...document.querySelectorAll('#tags li')].map((e, i) => ({ e, a: 0, v: 0, k: 26 + i * 5 })); let on = false, ly = scrollY; const ul = L[0].e.parentNode; eye.observe(ul);
    const go = () => { if (on) return; on = true; let t0 = performance.now(); const f = t => { const dt = Math.min(.03, (t - t0) / 1000); t0 = t; let b = false; L.forEach(q => { q.v += (-q.k * q.a - q.v * 1.1) * dt; q.a += q.v * dt; q.e.style.transform = `rotate(${q.a}deg)`; if (Math.abs(q.a) + Math.abs(q.v) > .05) b = true; }); if (b) requestAnimationFrame(f); else on = false; }; requestAnimationFrame(f); };
    addEventListener('scroll', () => { const d = scrollY - ly; ly = scrollY; if (seen.get(ul)) { L.forEach((q, i) => { q.v = clamp(q.v + d * (i % 2 ? .1 : -.08), -22, 22); }); go(); } }, { passive: true }); L.forEach(q => q.e.addEventListener('pointerdown', e => { const b = q.e.getBoundingClientRect(); q.v += e.clientX < b.left + b.width / 2 ? -34 : 34; Sound.tick(.08); go(); })); }

  const z = d => new Date(d).toISOString().replace(/[-:]|\.\d+/g, '');
  $('cal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${C.one} and ${C.two}’s wedding`, dates: `${z(C.vows)}/${z(C.ends)}`, location: C.venue });
  $('flip').onclick = () => $('flip').setAttribute('aria-pressed', $('flip').getAttribute('aria-pressed') !== 'true');

  /* ---- reply: a bead on the string ---- */
  {
    const box = $('line'), cv = box.querySelector('canvas'), form = $('form'), done = $('done'); let s, mine = 0, art = 0; const sag = x => 30 + 92 * (1 - Math.pow(x / s.W * 2 - 1, 2));
    for (let i = 0; i < 8; i++) { const l = document.createElement('label'); l.innerHTML = `<input type="radio" name="b" value="${i}"${i ? '' : ' checked'} aria-label="Bead ${i + 1}"><img src="art/b${i}.webp" alt="">`; $('pick').append(l); }
    const slots = k => { const d = Math.min(60, (s.W - 60) / k); return Array.from({ length: k }, (_, i) => s.W / 2 + (i - (k - 1) / 2) * d); };
    const draw = () => { s = Beads.size(cv); const a = [], d = s.W < 600 ? 10 : 13; let px = -6, py = sag(-6), run = 0, i = 0; for (let x = -6; x < s.W + 8; x += .25) { const y = sag(x); run += Math.hypot(x - px, y - py); px = x; py = y; if (run >= d) { run -= d; const c = i++ % 8; a.push(x, y, d * .48, ...rgb[c === 3 ? 'rust' : c === 7 ? 'gold' : c % 2 ? 'navy' : 'ivory']); } } Beads.draw(s.g, s.W, s.H, s.k, new Float32Array(a), a.length / 6); };
    onSize(() => { draw(); const q = box.querySelectorAll('img'), x = slots(q.length || 1); q.forEach((e, i) => { e.style.left = x[i] + 'px'; e.style.top = sag(x[i]) + 'px'; }); });
    all('[name=a]', r => r.onchange = () => { $('heads').hidden = $('n').checked; $('heads').style.display = $('n').checked ? 'none' : ''; $('song').parentNode.style.display = $('n').checked ? 'none' : ''; form.querySelector('.tie').textContent = $('n').checked ? 'Send a bead in my place' : 'Thread it on'; });
    form.onsubmit = e => {
      e.preventDefault(); const name = $('who').value.trim(); if (!name) { $('err').textContent = 'Write your name first, so we know whose bead it is.'; $('who').focus(); return; } $('err').textContent = ''; Sound.wake();
      const no = $('n').checked, c = no ? 1 : +form.querySelector('[name=c]:checked').value, b = form.querySelector('[name=b]:checked').value, song = $('song').value.trim(), x = slots(c);
      const text = no ? `Hello ${C.one} and ${C.two}, it's ${name}. I can't make it, but I'm sending love, and a bead.` : `Hello ${C.one} and ${C.two}, it's ${name}. ${c === 1 ? 'I will' : `${c} of us will`} be at your wedding on ${fmt(vows, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')}.${song ? ` Play "${song}".` : ''}`;
      box.querySelectorAll('img').forEach(i => i.remove()); x.forEach((p, i) => { const im = new Image(); im.src = `art/b${b}.webp`; im.alt = ''; im.style.left = p + 'px'; im.style.top = sag(p) + 'px'; box.append(im); if (!still) { const a = im.animate([{ transform: `translate(${s.W / 2 + 60 + i * 30}px,${-70}px) rotate(540deg)` }, { transform: 'translate(0,0) rotate(0)', offset: .72 }, { transform: 'translate(10px,2px) rotate(-16deg)', offset: .84 }, { transform: 'none' }], { duration: 1300, delay: 350 + i * 170, fill: 'backwards', easing: 'cubic-bezier(.3,.1,.3,1)' }); a.onfinish = () => Sound.tick(.16, .5); } });
      form.hidden = true; form.style.display = 'none'; done.hidden = false; const h = document.createElement('h2'), p = document.createElement('p'), a = document.createElement('a'), r = document.createElement('button'); h.textContent = no ? `We will miss you, ${name}` : `You are on the string, ${name}`; const R = C.replies, note = document.createElement('p'), wa = `https://wa.me/${C.whatsapp}?text=` + encodeURIComponent(text); p.textContent = text; a.target = '_blank'; a.rel = 'noopener'; a.href = wa; a.className = 'tie'; a.textContent = 'Send it on WhatsApp'; note.className = 'note'; note.setAttribute('role', 'status');
      if (R.form) { // straight to the hosts' list. Google's answer can't be read from here, only whether it was reached
        const q = new URLSearchParams({ [R.name]: name, [R.coming]: no ? R.no : R.yes, [R.count]: no ? 0 : c }); if (!no && song) q.set(R.song, song);
        a.className = 'also'; a.textContent = 'Send a WhatsApp message too'; note.textContent = 'Sending your answer to the hosts…';
        fetch(R.form + '/formResponse', { method: 'POST', mode: 'no-cors', credentials: 'omit', body: q }).then(() => { note.textContent = 'Your answer has gone to the hosts. Other guests can’t see it.'; }, () => { // no connection, or blocked: the form itself, already filled in
          const f = document.createElement('a'); f.className = 'tie'; f.target = '_blank'; f.rel = 'noopener'; f.href = `${R.form}/viewform?usp=pp_url&${q}`; f.textContent = 'Send my answer'; note.textContent = 'Your answer hasn’t gone yet. Tap below, then press Submit on the page that opens.'; note.after(f); }); } r.textContent = 'Change my answer'; r.type = 'button'; r.style.cssText = 'justify-self:start;border:0;background:none;padding:8px 0;min-height:44px;text-decoration:underline dotted 3px;text-underline-offset:7px'; r.onclick = () => { done.hidden = true; done.style.display = 'none'; form.hidden = false; form.style.display = ''; box.querySelectorAll('img').forEach(i => i.remove()); }; done.style.display = ''; done.replaceChildren(h, p, ...(R.form ? [note] : []), a, r); done.focus({ preventScroll: true }); box.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    };
  }
})();

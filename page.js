(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, C = COUPLE, body = document.body, $ = i => document.getElementById(i), all = (q, f) => document.querySelectorAll(q).forEach(f);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), DAY = 864e5, vows = new Date(C.vows), dayNo = t => Math.floor((+t + C.utcOffset * 36e5) / DAY), make = (t, s) => { const e = document.createElement(t); if (s !== undefined) e.textContent = s; return e; };
  const fmt = (d, o) => new Intl.DateTimeFormat('en-GB', { timeZone: C.timezone, ...o }).format(d), clock = t => { const m = Math.round(t * 60), h = Math.floor(m / 60), q = m % 60; return `${h % 12 || 12}${q ? '.' + String(q).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
  const date = fmt(vows, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''), year = fmt(vows, { year: 'numeric' });
  all('.one', e => e.textContent = C.one); all('.two', e => e.textContent = C.two); all('.both', e => e.textContent = `${C.one} & ${C.two}`); $('dd').textContent = `${date} ${year}`; $('dd2').textContent = date; $('dt').textContent = C.vowsInWords; $('dp').textContent = C.place;
  const once = (el, f, o) => { const q = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { q.disconnect(); f(); } }, o); q.observe(el); };

  /* ---- music ---- */
  const harp = $('harp'), snd = $('snd'); let want = false, held = false, fade = 0, box3d; // want: the guest likes the music on. held: the music box has the floor
  const sync = () => { const on = want && !held && !document.hidden; snd.classList.toggle('on', on); snd.setAttribute('aria-pressed', on); snd.setAttribute('aria-label', on ? 'Stop the music' : 'Play the music'); clearInterval(fade);
    if (on && harp.paused) { harp.volume = 0; harp.play().catch(() => {}); } if (!on && (document.hidden || harp.paused)) return harp.pause();
    fade = setInterval(() => { const v = clamp(harp.volume + (on ? .03 : -.05), 0, .5); harp.volume = v; if (on ? v >= .5 : v <= 0) { clearInterval(fade); if (!on) harp.pause(); } }, 50); if (!on) setTimeout(() => { if (!want || held || document.hidden) harp.pause(); }, 650); }; // iPhones ignore volume, so the pause has to come on its own
  const hold = v => { if (held !== v) { held = v; sync(); } }, play = () => { snd.hidden = false; want = true; sync(); };
  snd.onclick = () => { if (want && !held) want = false; else { want = true; held = false; box3d && box3d.stop(); } sync(); }; document.addEventListener('visibilitychange', sync);

  /* ---- doors ---- */
  let timer; $('seal').onclick = () => { if (!body.classList.contains('shut')) return; play(); scrollTo(0, 0); body.classList.add('opening'); body.classList.remove('shut'); clearTimeout(timer); timer = setTimeout(() => { body.classList.remove('opening'); body.classList.add('in-room'); }, 4600); };
  $('again').onclick = () => { scrollTo(0, 0); if (still) return; body.classList.remove('opening', 'in-room'); body.classList.add('shut'); $('seal').focus({ preventScroll: true }); };
  if (!still) [[351, 278], [397, 247], [487, 235], [559, 250], [599, 278], [312, 463], [396, 452], [431, 490], [348, 502], [580, 486], [669, 468], [700, 502], [609, 522], [216, 552], [653, 592], [723, 597], [433, 1055], [512, 1050], [549, 1062]].forEach(([x, y]) => { const i = make('i'); i.style.cssText = `left:${x / 10}%;top:${y / 11.8}%;--d:${(.9 + Math.random() * 1.6).toFixed(2)}s;--e:-${(Math.random() * 3).toFixed(2)}s`; $('lamp').append(i); });

  /* ---- the guest ---- */
  let own = null, pause; const fit = () => { const b = $('gn'); b.style.fontSize = ''; const box = $('card'), base = parseFloat(getComputedStyle(b).fontSize); let z = base; while (z > base * .42 && (b.scrollWidth > box.clientWidth - 6 || b.offsetHeight > box.clientHeight * .7)) { z *= .94; b.style.fontSize = z + 'px'; } };
  const named = n => { $('gn').textContent = n || 'You'; if (!own) $('ga').textContent = n ? 'is invited' : 'are invited'; fit(); };
  const heads = () => +document.querySelector('[name=c]:checked').value; const lay = (k, sent) => { const L = $('lay'); L.classList.toggle('sent', !!sent); L.classList.toggle('none', k === 0); const w = Math.max(1, k); while (L.children.length > w) L.lastChild.remove(); while (L.children.length < w) { const i = make('i'); i.style.animationDelay = L.children.length * .05 + 's'; L.append(i); } };
  Guest.tool(C.page, g => {
    own = g; named(g && g.name); if (g) $('ga').textContent = `Admits ${Guest.words(g.admits)}`; const f = $('for'); f.textContent = g ? 'is ready for' : 'is ready for you'; if (g) { f.append(make('b', g.name)); $('who').value = g.name; }
    const h = $('heads'); h.querySelectorAll('label').forEach(x => x.remove()); for (let i = 1; i <= Math.min(g ? g.admits : 4, 10); i++) { const l = make('label'); l.innerHTML = `<input type="radio" name="c" value="${i}"${i === 1 ? ' checked' : ''}><span>${i}</span>`; h.append(l); } lay(1);
  });
  $('heads').addEventListener('change', () => lay(heads())); $('who').addEventListener('input', () => { clearTimeout(pause); if (!own) pause = setTimeout(() => named($('who').value.trim().replace(/\s+/g, ' ')), 300); });
  document.fonts.ready.then(fit); let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; fit(); } });

  /* ---- the month ---- */
  { const y = +fmt(vows, { year: 'numeric' }), m = +fmt(vows, { month: 'numeric' }) - 1, d = +fmt(vows, { day: 'numeric' }), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), off = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, tb = document.querySelector('#month tbody'), hr = document.querySelector('#month thead tr'); $('mname').textContent = fmt(vows, { month: 'long' });
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(t => { const h = make('th', t); h.scope = 'col'; hr.append(h); }); let r; for (let i = 0; i < off + n; i++) { if (i % 7 === 0) tb.append(r = make('tr')); const q = i - off + 1, c = make('td', q > 0 ? q : ''); if (q === d) { c.className = 'big'; c.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 62 58" aria-hidden="true"><path pathLength="1" d="M30 54C12 41 3 30 4 18 5 5 23 2 31 16 38 1 58 4 58 19 58 32 46 43 27 56"/></svg>'); } r.append(c); }
    once(document.querySelector('.leafcard'), () => document.querySelector('.leafcard').classList.add('on'), { threshold: .5 });
    const L = $('left'), say = () => { const k = Math.max(0, dayNo(vows) - dayNo(Date.now())), over = Date.now() > +new Date(C.ends); L.firstChild.textContent = k || ''; L.lastChild.textContent = k > 1 ? 'days to go' : k ? 'day to go' : over ? 'It was a very good day' : 'It’s today. Come.'; }; say(); setInterval(say, 30000); }
  const z = d => new Date(d).toISOString().replace(/[-:]|\.\d+/g, ''); $('cal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: `${C.one} and ${C.two}’s wedding`, dates: `${z(C.vows)}/${z(C.ends)}`, location: C.venue });

  /* ---- a candle clock: the flame burns down past each hour as the page scrolls ---- */
  { const B = $('burn'), ol = B.querySelector('ol'); C.day.forEach(([t, a, b]) => { const li = make('li'); li.append(make('time', clock(t)), make('b', a), make('p', b)); ol.append(li); });
    const L = [...ol.children], move = () => { const b = B.getBoundingClientRect(); if (b.top > innerHeight * 1.2 || b.bottom < -200) return; const y = clamp(innerHeight * .46 - b.top, 0, b.height - 70); B.style.setProperty('--y', y + 'px'); L.forEach(l => { const at = l.offsetTop + 22; l.classList.toggle('lit', y > at - 90); l.classList.toggle('gone', y > at); }); };
    if (still) L.forEach(l => l.classList.add('lit')); else { let tick = false; addEventListener('scroll', () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; move(); }); }, { passive: true }); move(); } }

  /* ---- reply ---- */
  { const form = $('form'), done = $('done'); all('[name=a]', r => r.onchange = () => { const no = $('n').checked; $('heads').style.display = no ? 'none' : ''; $('song').parentNode.style.display = no ? 'none' : ''; form.querySelector('.btn').textContent = no ? 'Send my answer' : 'Keep my place'; lay(no ? 0 : heads()); });
    form.onsubmit = e => {
      e.preventDefault(); const name = $('who').value.trim(); if (!name) { $('err').textContent = 'Write your name first, so we know whose place it is.'; $('who').focus(); return; } $('err').textContent = '';
      const no = $('n').checked, c = no ? 1 : heads(), song = $('song').value.trim(), R = C.replies;
      const text = no ? `Hello ${C.one} and ${C.two}, it's ${name}. I can't make it, but I'm sending love.` : `Hello ${C.one} and ${C.two}, it's ${name}. ${c === 1 ? 'I will' : `${c} of us will`} be at your wedding on ${date}.${song ? ` Play "${song}".` : ''}`;
      form.hidden = true; done.hidden = false; lay(no ? 0 : c, !no);
      const h = make('h2', no ? `We’ll miss you, ${name}` : c === 1 ? `Your place is kept, ${name}` : `${c} places are kept, ${name}`), p = make('p', text), a = make('a', 'Send it on WhatsApp'), r = make('button', 'Change my answer'), note = make('p'); a.target = '_blank'; a.rel = 'noopener'; a.href = `https://wa.me/${C.whatsapp}?text=` + encodeURIComponent(text); a.className = 'btn'; note.className = 'note'; note.setAttribute('role', 'status');
      if (R.form) { // straight to the hosts' list. Google's answer can't be read from here, only whether it was reached
        const q = new URLSearchParams({ [R.name]: name, [R.coming]: no ? R.no : R.yes, [R.count]: no ? 0 : c }); if (!no && song) q.set(R.song, song); a.className = 'also'; a.textContent = 'Send a WhatsApp message too'; note.textContent = 'Sending your answer to the hosts…';
        fetch(R.form + '/formResponse', { method: 'POST', mode: 'no-cors', credentials: 'omit', body: q }).then(() => { note.textContent = 'Your answer has gone to the hosts. Other guests can’t see it.'; }, () => { // no connection, or blocked: the form itself, already filled in
          const f = make('a', 'Send my answer'); f.className = 'btn'; f.target = '_blank'; f.rel = 'noopener'; f.href = `${R.form}/viewform?usp=pp_url&${q}`; note.textContent = 'Your answer hasn’t gone yet. Tap below, then press Submit on the page that opens.'; note.after(f); }); }
      r.type = 'button'; r.onclick = () => { done.hidden = true; form.hidden = false; lay(no ? 0 : c); }; done.replaceChildren(h, p, ...(R.form ? [note] : []), a, r); done.focus({ preventScroll: true }); $('lay').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    }; }

  /* ---- the music box ---- */
  { const box = $('box'), btn = $('wind'); let B, asked = false; btn.hidden = true;
    const load = () => { const s = make('script'); s.src = 'musicbox.min.js'; s.onload = async () => { try {
      const M = window.DANCERS ? Uint8Array.from(atob(DANCERS), c => c.charCodeAt(0)).buffer : 'art/dancers.bin';
      B = box3d = window.__box = await MusicBox(box, { model: M, satin: 'art/satin-champagne.webp', font: 'Doulaise', names: `${C.one} & ${C.two}`, still, onPlay() { hold(true); btn.textContent = 'Turn it again'; } }); box.classList.add('on'); btn.hidden = false;
      new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; B.show(v && !document.hidden); }).observe(box); once(box, () => B.open(), { threshold: .55 }); document.addEventListener('visibilitychange', () => B.show(!document.hidden && box.getBoundingClientRect().top < innerHeight && box.getBoundingClientRect().bottom > 0));
    } catch (e) { console.warn(e); box.querySelectorAll('canvas').forEach(c => c.remove()); $('how').textContent = 'May I have this dance?'; } }; s.onerror = () => { $('how').textContent = 'May I have this dance?'; }; document.body.append(s); };
    new IntersectionObserver(e => { const x = e[e.length - 1]; if (x.intersectionRatio >= .5) hold(true); else if (!x.isIntersecting) hold(false); }, { threshold: [0, .5] }).observe(box);
    once(box, load, { rootMargin: '1400px' }); btn.onclick = () => B && B.wind(); }
})();

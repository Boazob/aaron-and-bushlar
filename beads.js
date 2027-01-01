/* Beads: a small shaded-bead renderer, plus the part that turns words into rows of beads. */
const Beads = (() => {
  const INK = { ivory: [251, 246, 230], mint: [150, 212, 182], rust: [222, 86, 36], gold: [232, 168, 44], navy: [36, 52, 92], wine: [122, 34, 30] };
  const rgb = Object.fromEntries(Object.entries(INK).map(([k, v]) => [k, v.map(x => x / 255)]));
  const TILE = 1000; let gl, cv, loc, buf, tried = false, sprites = {};
  function start() {
    tried = true; cv = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec3 a;attribute vec3 c;uniform vec3 v;uniform vec2 o;uniform float s;varying vec3 k;varying float z;void main(){vec2 q=a.xy-o+s*a.z*vec2(.5,.8);gl_Position=vec4(q.x/v.x*2.-1.,1.-q.y/v.y*2.,0.,1.);z=a.z*2.*v.z*(1.+s*.45);gl_PointSize=z;k=c;}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform float s;varying vec3 k;varying float z;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;if(s>.5){gl_FragColor=vec4(0.,0.,0.,.42*(1.-d));return;}vec3 n=vec3(p.x,-p.y,sqrt(1.-d)),l=vec3(-.46,.62,.635);float f=max(dot(n,l),0.),g=pow(max(2.*f*n.z-l.z,0.),26.);vec3 c=k*(.4+.74*f)+k*k*.1*n.z+vec3(.72*g);float e=1.-smoothstep(1.-3.2/max(z,4.),1.,d);gl_FragColor=vec4(min(c,1.)*e,e);}'));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return; } gl.useProgram(p); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    loc = { v: gl.getUniformLocation(p, 'v'), o: gl.getUniformLocation(p, 'o'), s: gl.getUniformLocation(p, 's') };
    for (const [n, off] of [['a', 0], ['c', 12]]) { const q = gl.getAttribLocation(p, n); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 3, gl.FLOAT, false, 24, off); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); cv.addEventListener('webglcontextlost', () => { gl = null; });
  }
  // a: x, y, radius, r, g, b for each bead, in CSS pixels. ctx must be at identity transform
  function draw(ctx, W, H, k, a, n) {
    if (!tried) start(); if (!n) return;
    if (gl) {
      const pw = Math.ceil(W * k); gl.bufferData(gl.ARRAY_BUFFER, a.subarray(0, n * 6), gl.DYNAMIC_DRAW);
      for (let y = 0; y < H; y += TILE) { const h = Math.min(TILE, H - y), ph = Math.ceil(h * k); if (cv.width < pw) cv.width = pw; if (cv.height < ph) cv.height = ph;
        gl.viewport(0, cv.height - ph, pw, ph); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(loc.v, W, h, k); gl.uniform2f(loc.o, 0, y);
        gl.uniform1f(loc.s, 1); gl.drawArrays(gl.POINTS, 0, n); gl.uniform1f(loc.s, 0); gl.drawArrays(gl.POINTS, 0, n); ctx.drawImage(cv, 0, 0, pw, ph, 0, Math.round(y * k), pw, ph); }
      return;
    }
    for (let i = 0; i < n * 6; i += 6) { const key = a[i + 3].toFixed(2) + a[i + 4].toFixed(2) + a[i + 5].toFixed(2), s = sprites[key] || (sprites[key] = sprite(a[i + 3], a[i + 4], a[i + 5])), d = a[i + 2] * k * 4; ctx.drawImage(s, a[i] * k - d / 2, a[i + 1] * k - d / 2, d, d); }
  }
  function sprite(r, g, b) { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), f = m => `rgb(${[r, g, b].map(v => Math.min(255, v * 255 * m) | 0)})`; let s = q.createRadialGradient(40, 45, 4, 40, 45, 22); s.addColorStop(0, 'rgba(0,0,0,.45)'); s.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = s; q.fillRect(0, 0, 64, 64); s = q.createRadialGradient(26, 24, 1, 32, 32, 17); s.addColorStop(0, '#fff'); s.addColorStop(.22, f(1.1)); s.addColorStop(1, f(.5)); q.fillStyle = s; q.beginPath(); q.arc(32, 32, 16, 0, 7); q.fill(); return c; }

  /* exact distance from every pixel inside the letters to their edge */
  function edge(m, w, h) {
    const INF = 1e9, f = new Float32Array(w * h), n = Math.max(w, h), v = new Int32Array(n), z = new Float32Array(n + 1), t = new Float32Array(n);
    for (let i = 0; i < f.length; i++) f[i] = m[i] ? INF : 0;
    const pass = (o, step, len) => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (f[o + q * step] + q * q - f[o + r * step] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; t[q] = (q - r) * (q - r) + f[o + r * step]; } for (let q = 0; q < len; q++) f[o + q * step] = t[q]; };
    for (let x = 0; x < w; x++) pass(x, w, h); for (let y = 0; y < h; y++) pass(y * w, 1, w); return f;
  }
  const FONT = '"Sansita Swashed",Georgia,serif', probe = document.createElement('canvas').getContext('2d');
  const measure = s => { probe.font = `900 100px ${FONT}`; const m = probe.measureText(s); return { l: m.actualBoundingBoxLeft / 100, w: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 100, up: m.actualBoundingBoxAscent / 100, dn: m.actualBoundingBoxDescent / 100 }; };
  // words to beads. Returns [x, y, row] with 0,0 at the left end of the baseline; row 0 hugs the outline
  function word(text, size, step, tilt = 0) {
    const m = measure(text), q = Math.max(1, 8.5 / step), st = step * q, a = -tilt * Math.PI / 180, wid = m.w * size, up = m.up * size, dn = m.dn * size, rise = Math.abs(Math.sin(a)) * wid, P = 3;
    const ox = P + (a < 0 ? 0 : Math.sin(a) * up) + up * Math.abs(Math.sin(a)) * .2, oy = P + up + (a < 0 ? rise : 0), w = Math.ceil((wid + 2 * P + up * .25) * q), h = Math.ceil((up + dn + rise + 2 * P) * q);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(q, q); g.translate(ox, oy); g.rotate(a); g.font = `900 ${size}px ${FONT}`; g.fillText(text, m.l * size, 0);
    const im = g.getImageData(0, 0, w, h).data, mask = new Uint8Array(w * h); for (let i = 0; i < mask.length; i++) mask[i] = im[i * 4 + 3] > 127;
    const D = edge(mask, w, h), row = new Int8Array(w * h).fill(-1), shut = new Uint8Array(w * h), out = [], lists = [];
    for (let i = 0; i < D.length; i++) { if (!D[i]) continue; const u = Math.sqrt(D[i]) / st - .5, k = Math.round(u); if (k >= 0 && Math.abs(u - k) * st < .78) { row[i] = k; (lists[k] || (lists[k] = [])).push(i); } }
    const near = [], ban = [], rr = Math.ceil(st * 1.4); for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) { const d = Math.hypot(x, y) / st; if (d < .93) ban.push([x, y]); else if (d < 1.35) near.push([x, y, d]); } near.sort((a, b) => a[2] - b[2]);
    lists.forEach((L, k) => { if (!L) return; for (const s of L) { let i = s; while (i >= 0 && !shut[i]) { const x = i % w, y = (i / w) | 0; out.push([x / q - ox, y / q - oy, k]); for (const [dx, dy] of ban) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h) shut[Y * w + X] = 1; } i = -1; for (const [dx, dy] of near) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (row[j] === k && !shut[j]) { i = j; break; } } } } });
    return out;
  }
  const size = (cv, cap = 2) => { const W = cv.clientWidth, H = cv.clientHeight, k = Math.min(devicePixelRatio || 1, W * H > 9e5 ? 1.5 : cap); cv.width = Math.round(W * k); cv.height = Math.round(H * k); return { W, H, k, g: cv.getContext('2d') }; };
  // a strip of beads as a picture, for strings and borders
  function strip(cols, rows, d, colour) { const a = new Float32Array(cols * rows * 6); let n = 0; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const c = colour(i, j); if (!c) continue; a.set([(i + .5) * d, (j + .5) * d, d * .485, ...rgb[c]], n++ * 6); } const c = document.createElement('canvas'); c.width = cols * d * 2; c.height = rows * d * 2; draw(c.getContext('2d'), cols * d, rows * d, 2, a, n); return `url(${c.toDataURL()})`; }

  /* A patch of beads that can be thrown about and always finds its place again. */
  class Field {
    constructor(cv) { this.cv = cv; this.on = false; this.n = 0; this.fit(); }
    fit() { Object.assign(this, size(this.cv)); }
    set(pts, r, pal, from) { const n = this.n = pts.length; this.r = r; this.b = new Float32Array(n * 6); this.tx = new Float32Array(n); this.ty = new Float32Array(n); this.vx = new Float32Array(n); this.vy = new Float32Array(n); this.w = new Float32Array(n); // w: seconds still to wait, -1 when loose
      pts.forEach((p, i) => { const s = from ? from(p, i) : [p[0], p[1], 0], c = rgb[pal[p[2] % pal.length]], j = .93 + .1 * Math.random(); this.tx[i] = p[0]; this.ty[i] = p[1]; this.w[i] = s[2]; this.b.set([s[0], s[1], s[2] < 0 ? r * 1.55 : r, c[0] * j, c[1] * j, c[2] * j], i * 6); }); this.paint(); }
    paint() { this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, this.cv.width, this.cv.height); Beads.draw(this.g, this.W, this.H, this.k, this.b, this.n); }
    push(x, y, R, f) { const b = this.b; for (let i = 0; i < this.n; i++) { const dx = b[i * 6] - x, dy = b[i * 6 + 1] - y, d = dx * dx + dy * dy; if (d < R * R) { const e = Math.sqrt(d) + .01, q = f * (1 - e / R) / e; this.vx[i] += dx * q; this.vy[i] += dy * q; } } this.go(); }
    go() { if (this.on) return; this.on = true; let l = performance.now(); const f = t => { const dt = Math.min(.034, (t - l) / 1000); l = t; const busy = this.step(dt); this.paint(); if (busy) requestAnimationFrame(f); else { this.on = false; this.rest && this.rest(); } }; requestAnimationFrame(f); }
    step(dt) { const { b, tx, ty, vx, vy, w } = this; let busy = false; for (let i = 0; i < this.n; i++) { const o = i * 6; if (w[i] < 0) { if (vx[i] || vy[i]) { b[o] += vx[i] * dt; b[o + 1] += vy[i] * dt; vx[i] *= .88; vy[i] *= .88; if (Math.abs(vx[i]) + Math.abs(vy[i]) < 2) vx[i] = vy[i] = 0; else busy = true; } continue; }
      if (w[i] > 0) { w[i] = Math.max(0, w[i] - dt); busy = true; continue; } if (b[o + 2] > this.r) b[o + 2] = Math.max(this.r, b[o + 2] - this.r * dt * 1.1); const dx = tx[i] - b[o], dy = ty[i] - b[o + 1]; if (!dx && !dy && !vx[i] && !vy[i]) continue; const s = 105, c = 15.5; vx[i] += (dx * s - vx[i] * c) * dt; vy[i] += (dy * s - vy[i] * c) * dt; b[o] += vx[i] * dt; b[o + 1] += vy[i] * dt; if (Math.abs(dx) + Math.abs(dy) < .25 && Math.abs(vx[i]) + Math.abs(vy[i]) < 6) { b[o] = tx[i]; b[o + 1] = ty[i]; vx[i] = vy[i] = 0; } else busy = true; } return busy; }
  }
  return { draw, word, measure, strip, size, rgb, Field };
})();

/* Sound: glass ticking on glass, and the harp. Nothing plays until the guest touches the page. */
const Sound = (() => {
  let ac, last = 0; const harp = document.getElementById('harp'), btn = document.getElementById('snd');
  const wake = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } if (ac && ac.state === 'suspended') ac.resume(); };
  const tick = (v = .1, p = 1) => { if (!ac || ac.state !== 'running' || ac.currentTime - last < .026) return; last = ac.currentTime; const t = last, o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = (2300 + Math.random() * 2400) * p; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * (.4 + Math.random() * .6), t + .001); g.gain.exponentialRampToValueAtTime(.0001, t + .05 + Math.random() * .04); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .12); };
  const show = () => { const on = !harp.paused; btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); btn.setAttribute('aria-label', on ? 'Stop the music' : 'Play the music'); };
  harp.volume = .5; harp.addEventListener('play', show); harp.addEventListener('pause', show);
  const play = () => { btn.hidden = false; harp.play().catch(() => {}); }; btn.onclick = () => { wake(); harp.paused ? play() : harp.pause(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && !harp.paused) { harp.pause(); harp.dataset.back = 1; } else if (harp.dataset.back) { delete harp.dataset.back; harp.play().catch(() => {}); } });
  return { wake, tick, play };
})();

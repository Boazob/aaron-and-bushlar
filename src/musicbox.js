/* The music box at the end: a couple who dance when the key is wound.
   Built with: npx esbuild src/musicbox.js --bundle --minify --format=iife --outfile=musicbox.min.js */
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, BufferGeometry, BufferAttribute, InstancedMesh, Shape, Path, ExtrudeGeometry, ShapeGeometry, TubeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, LatheGeometry, CurvePath, LineCurve3, CatmullRomCurve3, Vector2, Vector3, Matrix4, Color, CanvasTexture, TextureLoader, PMREMGenerator, SpotLight, PointLight, HemisphereLight, SRGBColorSpace, RepeatWrapping, ACESFilmicToneMapping, PCFShadowMap, DoubleSide, BackSide, AlwaysDepth, CustomBlending, EqualStencilFunc, AlwaysStencilFunc, ReplaceStencilOp, KeepStencilOp } from 'three';

const R = 1.28, BASE = .6, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t);

/* ---------- sound: a comb of steel teeth, plucked ---------- */
const Comb = (() => {
  let ac, out; const midi = n => 440 * Math.pow(2, (n - 69) / 12);
  const wake = () => { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = .5; const c = ac.createConvolver(), L = ac.sampleRate * 1.6 | 0, b = ac.createBuffer(2, L, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < L; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); } c.buffer = b; const w = ac.createGain(); w.gain.value = .2; out.connect(ac.destination); out.connect(c).connect(w).connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); };
  const pluck = (n, when, v = .2) => { if (!ac) return; const t = Math.max(ac.currentTime, when), f = midi(n); [[1, 1, 1.7], [2.01, .16, .8], [5.4, .20, .16], [8.9, .07, .07]].forEach(([m, a, d]) => { if (f * m > 15000) return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .002); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); }); };
  const click = (when = 0, v = .12) => { if (!ac) return; const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.setValueAtTime(1900, t); o.frequency.exponentialRampToValueAtTime(420, t + .018); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .03); o.connect(g).connect(out); o.start(t); o.stop(t + .04); };
  return { wake, pluck, click, get now() { return ac ? ac.currentTime : 0; }, hush(v) { if (out) out.gain.setTargetAtTime(v ? 0 : .5, ac.currentTime, .1); } };
})();
// a small waltz written for this box: [beat, note], three beats to a bar, sixteen bars
const TUNE = (() => {
  const T = [[[0, 81], [2, 84]], [[0, 79], [2, 76]], [[0, 77], [1, 81], [2, 86]], [[0, 86], [1.5, 84], [2, 82]], [[0, 81], [2, 77]], [[0, 79], [1, 82], [2, 86]], [[0, 84], [1.5, 82], [2, 79]], [[0, 81]], [[0, 84], [2, 89]], [[0, 88], [1.5, 86], [2, 84]], [[0, 86], [1, 81], [2, 77]], [[0, 82], [1, 86], [2, 89]], [[0, 89], [1.5, 88], [2, 86]], [[0, 86], [1, 84], [2, 82]], [[0, 81], [1, 79], [2, 76]], [[0, 77], [1, 81], [2, 89]]];
  const C = [[53, 60, 65, 69], [52, 60, 64, 67], [50, 57, 62, 65], [46, 58, 62, 65], [53, 60, 65, 69], [55, 58, 62, 67], [48, 58, 60, 64], [53, 60, 65, 69], [53, 60, 65, 69], [48, 60, 64, 67], [50, 57, 62, 65], [46, 58, 62, 65], [50, 57, 62, 65], [55, 58, 62, 67], [48, 58, 60, 64], [53, 60, 65, 69]];
  const o = []; T.forEach((b, i) => { b.forEach(([t, n]) => o.push([i * 3 + t, n, .22])); const c = C[i]; [[0, 0, .15], [1, 1, .08], [1, 2, .08], [1.5, 3, .06], [2, 1, .08], [2, 2, .08], [2.5, 3, .05]].forEach(([t, k, v]) => o.push([i * 3 + t, c[k] + (k ? 0 : 12), v])); }); return o.sort((a, b) => a[0] - b[0]);
})(), LOOP = 48;

/* ---------- shapes ---------- */
const plan = (r, back = -R) => { const s = new Shape(), i = R - r; s.moveTo(-r, back + i); s.lineTo(r, back + i); s.lineTo(r, 0); s.absarc(0, 0, r, 0, Math.PI, false); s.lineTo(-r, back + i); return s; };
const rim = (r, y, tube) => { const c = new CurvePath(), i = R - r, a = (x, z) => new Vector3(x, y, z), arc = []; for (let k = 0; k <= 48; k++) { const t = k / 48 * Math.PI; arc.push(a(r * Math.cos(t), r * Math.sin(t))); } const pts = [a(-r, -R + i), a(r, -R + i), ...arc]; for (let k = 0; k < pts.length; k++) c.add(new LineCurve3(pts[k], pts[(k + 1) % pts.length])); return new TubeGeometry(c, 220, tube, 8, true); };
const flat = (shape, depth, bevel) => { const g = new ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 64 }); g.translate(0, 0, bevel); g.rotateX(Math.PI / 2); g.translate(0, depth, 0); return g; }; // shape y becomes +z, extrusion becomes height
const along = (r, y, n) => { const out = [], i = R - r, L = [[-r, -R + i, r, -R + i], [r, -R + i, r, 0]], per = 2 * r + 2 * (R - i) + Math.PI * r; for (let k = 0; k < n; k++) { let d = k / n * per; if (d < 2 * r) out.push([-r + d, y, -R + i]); else if ((d -= 2 * r) < R - i) out.push([r, y, -R + i + d]); else if ((d -= R - i) < Math.PI * r) { const t = d / r; out.push([r * Math.cos(t), y, r * Math.sin(t)]); } else { d -= Math.PI * r; out.push([-r, y, -d]); } } return out; };

async function dancers(url) {
  const b = typeof url === 'string' ? await (await fetch(url)).arrayBuffer() : url, n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n; const out = {};
  for (const [name, nv, nf] of H) {
    const d = new DataView(b, o, nv * 10), p = new Float32Array(nv * 3), q = new Float32Array(nv * 3), c = new Float32Array(nv * 3);
    for (let i = 0; i < nv; i++) { const g = k => d.getUint16(i * 10 + k * 2, true) / 65535 * 2, x = g(0) - .6, y = g(1) - .8, z = g(2) - .05; p[i * 3] = x - .15; p[i * 3 + 1] = z; p[i * 3 + 2] = -y; q[i * 3] = d.getInt8(i * 10 + 6) / 127; q[i * 3 + 1] = d.getInt8(i * 10 + 8) / 127; q[i * 3 + 2] = -d.getInt8(i * 10 + 7) / 127; const a = d.getUint8(i * 10 + 9) / 255; c[i * 3] = Math.pow(a, 1.0); c[i * 3 + 1] = Math.pow(a, 1.12); c[i * 3 + 2] = Math.pow(a, 1.25); }
    o += nv * 10; const ix = new Uint16Array(b.slice(o, o + nf * 6)); o += nf * 6;
    const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(p, 3)); G.setAttribute('normal', new BufferAttribute(q, 3)); G.setAttribute('color', new BufferAttribute(c, 3)); G.setIndex(new BufferAttribute(ix, 1)); out[name] = G;
  } return out;
}

window.MusicBox = async function (host, opt) {
  const still = opt.still, cv = document.createElement('canvas'); host.append(cv);
  const gl = new WebGLRenderer({ canvas: cv, antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' }); gl.toneMapping = ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = true; gl.shadowMap.type = PCFShadowMap;
  const parts = await dancers(opt.model), tex = await new TextureLoader().loadAsync(opt.satin); tex.colorSpace = SRGBColorSpace; tex.wrapS = tex.wrapT = RepeatWrapping; await document.fonts.load(`40px "${opt.font}"`);
  const S = new Scene(), cam = new PerspectiveCamera(26, 1, .1, 40), std = (c, r, m = 0, k = {}) => new MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...k });
  { // the light in the room: a few warm candles' worth of panels, for the gold and satin to reflect
    const E = new Scene(), box = (w, h, p, c, i) => { const m = new Mesh(new SphereGeometry(1, 12, 8), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i) })); m.scale.set(w, h, .3); m.position.set(...p); m.lookAt(0, 0, 0); E.add(m); };
    E.add(new Mesh(new SphereGeometry(20), new MeshBasicMaterial({ color: new Color('#3a2114').multiplyScalar(.9), side: BackSide }))); box(4, 2.4, [-6, 6, 5], '#ffdcae', 9); box(1, 5, [8, 2, 2], '#ffc27d', 7); box(6, 1, [0, 9, -3], '#fff0d8', 5); box(1.2, 3, [-8, 1, -4], '#ffb469', 6); box(5, 1, [0, -6, 6], '#6b3d22', 2);
    const P = new PMREMGenerator(gl); S.environment = P.fromScene(E, .03).texture; S.environmentIntensity = .62; P.dispose();
  }
  S.add(new HemisphereLight('#ffe3bd', '#3b1f12', .5));
  const key = new SpotLight('#ffe0b4', 95, 14, .42, .7, 2); key.position.set(-2.6, 5.4, 4.6); key.target.position.set(0, 1.2, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 5; S.add(key, key.target);
  const back = new PointLight('#ffb76a', 9, 6, 2); back.position.set(1.7, 3.1, -.5); S.add(back);

  const gold = std('#d9a557', .22, 1), goldD = std('#b9853c', .34, 1), wood = new MeshPhysicalMaterial({ color: '#4a2416', roughness: .34, clearcoat: .8, clearcoatRoughness: .16 }), lining = new MeshPhysicalMaterial({ map: tex, color: '#fff3df', roughness: .55, sheen: .5, sheenColor: new Color('#ffe3bd'), sheenRoughness: .4 });
  const all = new Group(); S.add(all); const add = (g, m, p = all, s = true) => { const x = new Mesh(g, m); x.castShadow = x.receiveShadow = s; p.add(x); return x; };

  /* the box */
  const wall = plan(R); wall.holes.push(new Path(plan(R - .13).getPoints(64))); const base = add(flat(wall, BASE, .022), wood);
  const floor = new ShapeGeometry(plan(R - .12), 48); floor.rotateX(Math.PI / 2); { const p = floor.attributes.position, u = floor.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .36 + .5, p.getZ(i) * .48 + .5); } const fl = add(floor, lining); fl.position.y = BASE - .17; fl.material.side = DoubleSide;
  add(flat(plan(R - .05), .05, .01), wood).position.y = .0; add(rim(R + .012, .05, .034), gold); add(rim(R + .004, BASE - .035, .016), gold); add(rim(R - .065, BASE + .004, .018), gold);
  { const P = along(R + .012, BASE - .085, 168), I = new InstancedMesh(new SphereGeometry(.0165, 10, 8), gold, P.length), m = new Matrix4(); P.forEach((p, i) => I.setMatrixAt(i, m.makeTranslation(...p))); all.add(I); }
  [[-.98, .62], [.98, .62], [-1.08, -1.08], [1.08, -1.08]].forEach(([x, z]) => { const f = add(new SphereGeometry(.12, 24, 16), goldD); f.scale.y = .72; f.position.set(x, -.06, z); });
  { // names in gilt on the front
    const c = document.createElement('canvas'); c.width = 1400; c.height = 420; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; let z = 250; g.font = `${z}px "${opt.font}"`; z *= Math.min(1, 1180 / g.measureText(opt.names).width); g.font = `${z}px "${opt.font}"`; g.lineWidth = 3; g.strokeStyle = '#fff'; g.strokeText(opt.names, 700, 225); g.fillText(opt.names, 700, 225);
    const t = new CanvasTexture(c); t.anisotropy = 8; const w = 1.36, a = w / (R + .004), G = new CylinderGeometry(R + .004, R + .004, w * .3, 48, 1, true, -a / 2, a); add(G, new MeshBasicMaterial({ color: '#dba65a', alphaMap: t, transparent: true }), all, false).position.y = .29;
  }
  /* turntable and couple */
  const spin = new Group(); spin.position.y = BASE - .10; all.add(spin);
  add(new LatheGeometry([[0, .04], [.93, .04], [.955, .034], [.975, .05], [1, .05], [1.02, .03], [1.02, -.06], [.96, -.07]].map(p => new Vector2(...p)).reverse(), 96), gold, spin); add(new CylinderGeometry(.935, .935, .012, 96), new MeshPhysicalMaterial({ color: '#3b1d12', roughness: .16, clearcoat: 1, clearcoatRoughness: .05 }), spin).position.y = .040;
  [.60, .88].forEach(r => { const t = add(new TorusGeometry(r, .006, 6, 96), gold, spin); t.rotation.x = Math.PI / 2; t.position.y = .046; });
  const C = { skin_g: ['#5a3320', .42], skin_b: ['#754526', .40], hair_g: ['#150c09', .62], hair_b: ['#170d0a', .36], suit: ['#4b281a', .60], trousers: ['#4b281a', .60], shirt: ['#fbf1e0', .55], satin: ['#e6c48f', .28], shoes: ['#1a0e0a', .18], bodice: ['#f4e2c8', .36], skirt: ['#f4e2c8', .40], sash: ['#cf9c4c', .24, 1], pearls: ['#fff6e6', .18] }, pair = new Group(); pair.position.y = .046; spin.add(pair); const ghost = new Group(), ghostSpin = new Group(), ghostPair = new Group(); ghost.matrixAutoUpdate = false; ghostSpin.add(ghostPair); ghost.add(ghostSpin);
  for (const k in C) { const [c, r, m = 0] = C[k], cloth = k === 'skirt' || k === 'bodice', mt = cloth ? new MeshPhysicalMaterial({ color: c, roughness: r, vertexColors: true, sheen: .6, sheenColor: new Color('#fff0d6'), sheenRoughness: .35, side: DoubleSide }) : std(c, r, m, { vertexColors: true }); add(parts[k], mt, pair);
    const g = new Mesh(parts[k], std(new Color(c).multiplyScalar(.62), r + .15, m, { vertexColors: true, side: DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: EqualStencilFunc })); g.renderOrder = -8; ghostPair.add(g); }
  { const v = new Mesh(parts.veil, new MeshStandardMaterial({ color: '#fff4e0', roughness: .6, transparent: true, opacity: .30, side: DoubleSide, depthWrite: false })); v.renderOrder = 5; pair.add(v); }

  /* the lid: satin inside, and a mirror that reflects the couple */
  const lid = new Group(); lid.position.set(0, BASE + .012, -R); all.add(lid); const inner = new Group(); inner.position.set(0, 0, R); lid.add(inner); const order = (m, o) => { m.renderOrder = o; return m; };
  order(add(flat(plan(R), .15, .022), wood, inner), -12); const pad = new ShapeGeometry(plan(R - .05), 48); pad.rotateX(Math.PI / 2); { const p = pad.attributes.position, u = pad.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .36 + .5, p.getZ(i) * .36 + .55); } order(add(pad, lining, inner), -11).position.y = -.002; order(add(rim(R - .03, -.004, .016), gold, inner), -11);
  const MR = R - .27, mg = new ShapeGeometry(plan(MR), 48); mg.rotateX(Math.PI / 2); order(add(rim(MR + .012, -.012, .026), gold, inner), -6);
  { const P = along(MR + .062, -.006, 128), I = new InstancedMesh(new SphereGeometry(.015, 10, 8), gold, P.length), m = new Matrix4(); P.forEach((p, i) => I.setMatrixAt(i, m.makeTranslation(...p))); I.renderOrder = -6; inner.add(I); }
  const gc = document.createElement('canvas'); gc.width = 8; gc.height = 256; { const g = gc.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#7d5638'); q.addColorStop(.35, '#c69a6a'); q.addColorStop(.62, '#a87a50'); q.addColorStop(1, '#4b2a1b'); g.fillStyle = q; g.fillRect(0, 0, 8, 256); } const gt = new CanvasTexture(gc); gt.colorSpace = SRGBColorSpace; { const p = mg.attributes.position, u = mg.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5, (p.getZ(i) + R) / (2 * R)); }
  const far = new MeshBasicMaterial({ map: gt, side: DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: AlwaysStencilFunc, stencilZPass: ReplaceStencilOp, toneMapped: false }); far.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n gl_Position.z = gl_Position.w * .99995;'); }; far.depthFunc = AlwaysDepth; // the glass: first a window cut through the lid…
  const mir = order(new Mesh(mg, far), -10); mir.position.y = -.008; inner.add(mir);
  const glass = new MeshBasicMaterial({ color: '#d9b184', opacity: .2, side: DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: EqualStencilFunc, stencilZPass: KeepStencilOp, depthFunc: AlwaysDepth, toneMapped: false, blending: CustomBlending }); const g2 = order(new Mesh(mg, glass), -7); g2.position.y = -.008; inner.add(g2); S.add(ghost); // …then the reflection, then a skin of glass over it

  /* the key */
  const wind = new Group(); wind.position.set(R + .02, .31, .0 - .35); all.add(wind); { const st = add(new CylinderGeometry(.032, .032, .26, 20), gold, wind); st.rotation.z = Math.PI / 2; st.position.x = .11; const co = add(new CylinderGeometry(.085, .1, .04, 32), goldD, wind); co.rotation.z = Math.PI / 2; const wing = new Group(); wing.position.x = .25; wind.add(wing);[-1, 1].forEach(s => { const w = add(new TorusGeometry(.115, .034, 14, 36), gold, wing); w.rotation.y = Math.PI / 2; w.position.y = s * .135; w.scale.set(1, 1.05, 1); }); const h = add(new SphereGeometry(.055, 20, 14), gold, wing); h.scale.x = .8; }

  /* ---------- running it ---------- */
  let W, H, open = 0, want = 0, rise = 0, rv = 0, yaw = -.26, tyaw = yaw, spring = 0, rate = 0, beat = 0, keyA = .5, keyT = .5, angle = .6, live = false, raf = 0, last = 0;
  const refl = new Matrix4(), toWorld = new Matrix4(), nrm = new Vector3(), pt = new Vector3();
  const size = () => { W = host.clientWidth; H = host.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.75)); gl.setSize(W, H, false); cam.aspect = W / H; const need = Math.max(3.75, 3.1 / cam.aspect), d = need / (2 * Math.tan(cam.fov / 2 * Math.PI / 180)) + .9; cam.position.set(0, 1.5 + d * .16, d); cam.lookAt(0, 1.42, 0); cam.updateProjectionMatrix(); };
  function pose() {
    const o = ease(open); lid.rotation.x = -o * (Math.PI / 2 + .05); all.rotation.y = yaw; pair.scale.setScalar(Math.max(.001, rise)); pair.scale.y = Math.max(.001, rise * (1 + rv * .012)); pair.position.y = .046 - (1 - clamp(rise)) * .05; spin.rotation.y = angle; wind.rotation.x = keyA;
    all.updateMatrixWorld(true); mir.getWorldPosition(pt); nrm.set(0, 1, 0).transformDirection(mir.matrixWorld); const d = -nrm.dot(pt), { x, y, z } = nrm; refl.set(1 - 2 * x * x, -2 * x * y, -2 * x * z, -2 * x * d, -2 * x * y, 1 - 2 * y * y, -2 * y * z, -2 * y * d, -2 * x * z, -2 * y * z, 1 - 2 * z * z, -2 * z * d, 0, 0, 0, 1); ghost.matrix.copy(refl).multiply(toWorld.copy(all.matrixWorld)); ghostSpin.position.copy(spin.position); ghostSpin.rotation.copy(spin.rotation); ghostPair.position.copy(pair.position); ghostPair.scale.copy(pair.scale); ghost.visible = mir.visible = g2.visible = open > .3; ghost.matrixWorldNeedsUpdate = true;
  }
  const draw = () => { pose(); gl.render(S, cam); };
  function music(dt) { // tempo falls as the spring runs down, and the couple slow with it
    const goal = spring > 0 && open > .9 ? clamp(.28 + spring / 9, 0, 1) : 0; rate += (goal - rate) * Math.min(1, dt * (goal ? 2.5 : 1.6)); if (rate < .01) rate = 0; if (!rate) return; spring = Math.max(0, spring - dt); const was = beat; beat += dt * 2.15 * rate; if (!still) angle -= dt * .62 * rate; keyT -= dt * .55 * rate; keyA = keyT; 
    const a = was % LOOP, b = a + beat - was, now = Comb.now; for (const [t, n, v] of TUNE) for (const q of [t, t + LOOP]) if (q >= a && q < b) Comb.pluck(n, now + .03 + (q - a) / (2.15 * rate), v * (.9 + Math.random() * .2)); if (!spring && opt.onRest && rate < .05) opt.onRest();
  }
  const frame = t => { raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; open += clamp(want - open, -dt / 1.5, dt / 1.5); const up = open > .62 ? 1 : 0; rv += ((up - rise) * 60 - rv * 7.5) * dt; rise = clamp(rise + rv * dt, 0, 1.2); yaw += (tyaw - yaw) * Math.min(1, dt * 7); if (Math.abs(keyT - keyA) > .001 && !rate) keyA += (keyT - keyA) * Math.min(1, dt * 6); music(dt); draw(); const busy = Math.abs(want - open) > .001 || Math.abs(up - rise) + Math.abs(rv) > .004 || Math.abs(tyaw - yaw) > .0008 || rate || spring > 0 || Math.abs(keyT - keyA) > .002; if (live && busy) go(); };
  const go = () => { if (!raf) { raf = requestAnimationFrame(frame); } };
  size(); new ResizeObserver(() => { if (host.clientWidth && (host.clientWidth !== W || host.clientHeight !== H)) { size(); draw(); } }).observe(host);
  if (still) { open = want = 1; rise = 1; angle = .5; } draw();

  let px = null, moved = 0; cv.style.touchAction = 'pan-y'; cv.addEventListener('pointerdown', e => { px = e.clientX; moved = 0; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (px === null) return; const d = e.clientX - px; px = e.clientX; moved += Math.abs(d); tyaw = clamp(tyaw + d * .007, -1.05, 1.05); if (still) yaw = tyaw; go(); }); const up = e => { if (px !== null && moved < 6 && e.type === 'pointerup') api.wind(); px = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const api = {
    show(v) { live = v; Comb.hush(!v); if (v) { last = performance.now(); go(); } }, open() { want = 1; go(); },
    wind() { Comb.wake(); want = 1; for (let i = 0; i < 9; i++) Comb.click(i * .055, .05); keyT = keyA + 2.4; spring = Math.min(75, spring + 26); opt.onPlay && opt.onPlay(); go(); return spring; },
    stop() { spring = 0; },
    get playing() { return rate > 0 || spring > 0; }, pose(o) { if ('open' in o) open = want = o.open; if ('rise' in o) { rise = o.rise; rv = 0; } if ('yaw' in o) yaw = tyaw = o.yaw; if ('angle' in o) angle = o.angle; draw(); }, state: () => ({ open, rise, spring, rate, beat, angle })
  }; return api;
};

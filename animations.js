// ─── ID анимаций для отмены ───
let visAnimId = null;
let reactAnimId = null;
let actAnimId = null;
let threeCleanup = null;

function killAllAnims() {
  if (visAnimId)   { cancelAnimationFrame(visAnimId);   visAnimId = null; }
  if (reactAnimId) { cancelAnimationFrame(reactAnimId); reactAnimId = null; }
  if (actAnimId)   { cancelAnimationFrame(actAnimId);   actAnimId = null; }
}

// ═══════════════════════════════════════════
// АНИМАЦИИ РЕАКЦИИ (после выбора)
// surge | geometry | calm | shimmer
// ═══════════════════════════════════════════
function startReactAnim(type) {
  killAllAnims();
  const c = document.getElementById('react-c');
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cx = W / 2, cy = H / 2;
  let t = 0;

  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, W, H);

  if (type === 'surge') {
    const ps = Array.from({ length: 130 }, () => {
      const a = Math.random() * Math.PI * 2;
      const spd = Math.random() * 5 + 1;
      return { x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, s: Math.random() * 2.5 + 0.5, a: 1, gold: Math.random() > 0.3 };
    });
    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.1)'; ctx.fillRect(0, 0, W, H);
      ps.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy *= 0.97; p.a *= 0.985;
        ctx.globalAlpha = p.a * 0.85;
        ctx.fillStyle = p.gold ? '#c9a84c' : '#7a6030';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
      });
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 100 + t * 1.5);
      g.addColorStop(0, `rgba(201,168,76,${Math.max(0.25 - t * 0.003, 0)})`);
      g.addColorStop(1, 'transparent');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(cx - 200, cy - 200, 400, 400);
      t++; reactAnimId = requestAnimationFrame(frame);
    }
    frame();

  } else if (type === 'geometry') {
    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.05)'; ctx.fillRect(0, 0, W, H);
      for (let s = 0; s < 3; s++) {
        const r = 55 + s * 30;
        const rot = t * 0.008 * (s % 2 ? 1 : -1) + s * Math.PI / 6;
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = rot + i / 6 * Math.PI * 2;
          ctx.lineTo(cx + Math.cos(a) * r * (1 - s * 0.18), cy + Math.sin(a) * r * (1 - s * 0.18));
        }
        ctx.strokeStyle = `rgba(201,168,76,${0.4 - s * 0.1})`; ctx.lineWidth = 0.9 - s * 0.2; ctx.stroke();
      }
      for (let i = 0; i < 16; i++) {
        const a = t * 0.008 + i / 16 * Math.PI * 2;
        ctx.globalAlpha = 0.07; ctx.strokeStyle = '#c9a84c'; ctx.lineWidth = 0.4;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 140, cy + Math.sin(a) * 140); ctx.stroke();
      }
      ctx.globalAlpha = 1; t++; reactAnimId = requestAnimationFrame(frame);
    }
    frame();

  } else if (type === 'calm') {
    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.07)'; ctx.fillRect(0, 0, W, H);
      for (let w = 0; w < 4; w++) {
        ctx.beginPath();
        const amp = 14 - w * 3, freq = 0.012 + w * 0.004, yo = cy - 20 + w * 18;
        for (let x = 0; x <= W; x += 3) {
          const y = yo + Math.sin(x * freq + t * 0.017 + w) * amp;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(201,168,76,${0.22 - w * 0.04})`; ctx.lineWidth = 1.1 - w * 0.2; ctx.stroke();
      }
      ctx.globalAlpha = 1; t++; reactAnimId = requestAnimationFrame(frame);
    }
    frame();

  } else { // shimmer
    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.08)'; ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 110 + Math.sin(t * 0.04) * 25);
      g.addColorStop(0, `rgba(201,168,76,${0.07 + Math.sin(t * 0.04) * 0.03})`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1; t++; reactAnimId = requestAnimationFrame(frame);
    }
    frame();
  }
}

// ═══════════════════════════════════════════
// АНИМАЦИИ ВИЗУАЛЬНОЙ ФАЗЫ
// ═══════════════════════════════════════════
function startVisAnim(type, hint) {
  killAllAnims();
  const c = document.getElementById('vis-c');
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  const cx = W / 2, cy = H / 2;
  let t = 0;

  const hintEl = document.getElementById('vis-hint');
  hintEl.textContent = hint;
  hintEl.style.display = hint ? 'block' : 'none';

  const skipEl = document.getElementById('vis-skip');
  skipEl.classList.remove('show');
  setTimeout(() => skipEl.classList.add('show'), 4500);

  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, W, H);

  // ── breathe: дыхательный круг ──
  if (type === 'breathe' || type === 'breathe_deep') {
    const deep = type === 'breathe_deep';
    let scale = 1, growing = true;
    c.addEventListener('click', () => { growing = true; });
    c.addEventListener('touchstart', () => { growing = true; }, { passive: true });

    function frame() {
      ctx.clearRect(0, 0, W, H);
      growing ? scale += 0.004 : scale -= 0.003;
      if (scale > (deep ? 1.28 : 1.2)) growing = false;
      if (scale < (deep ? 0.68 : 0.82)) growing = true;

      const rings = deep ? 4 : 3;
      for (let r = 0; r < rings; r++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (72 + r * 38) * scale, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(201,168,76,${0.07 - r * 0.015})`;
        ctx.lineWidth = 0.5; ctx.stroke();
      }
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 72 * scale);
      g.addColorStop(0, `rgba(201,168,76,${0.1 + Math.sin(t * 0.04) * 0.04})`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, 72 * scale, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, 72 * scale, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(201,168,76,${0.48 + Math.sin(t * 0.04) * 0.18})`; ctx.lineWidth = 1.1; ctx.stroke();

      ctx.font = '9px Montserrat';
      ctx.fillStyle = `rgba(122,96,48,${0.4 + Math.sin(t * 0.04) * 0.15})`;
      ctx.textAlign = 'center';
      ctx.fillText(growing ? 'вдох' : 'выдох', cx, cy + 120);
      t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── ripple: круги на воде ──
  } else if (type === 'ripple') {
    const rips = [];
    c.addEventListener('click', e => {
      const r = c.getBoundingClientRect();
      rips.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 0, a: 1 });
    });
    c.addEventListener('touchstart', e => {
      const r = c.getBoundingClientRect();
      rips.push({ x: e.touches[0].clientX - r.left, y: e.touches[0].clientY - r.top, r: 0, a: 1 });
    }, { passive: true });
    setInterval(() => rips.push({ x: cx + (Math.random() - 0.5) * 120, y: cy + (Math.random() - 0.5) * 80, r: 0, a: 1 }), 1500);

    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.09)'; ctx.fillRect(0, 0, W, H);
      rips.forEach(r => {
        r.r += 2.8; r.a *= 0.97;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(201,168,76,${r.a * 0.6})`; ctx.lineWidth = 1; ctx.stroke();
      });
      for (let i = rips.length - 1; i >= 0; i--) { if (rips[i].a < 0.025) rips.splice(i, 1); }
      t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── morph: морфинг форм ──
  } else if (type === 'morph') {
    let mX = cx, mY = cy;
    c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(); mX = e.clientX - r.left; mY = e.clientY - r.top; });
    c.addEventListener('touchmove', e => { const r = c.getBoundingClientRect(); mX = e.touches[0].clientX - r.left; mY = e.touches[0].clientY - r.top; }, { passive: true });

    function frame() {
      ctx.clearRect(0, 0, W, H);
      const sides = 6, base = 88;
      const dist = Math.sqrt((mX - cx) ** 2 + (mY - cy) ** 2);
      ctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const a = i / sides * Math.PI * 2 - Math.PI / 6;
        const r = base + Math.sin(a * 3 + t * 0.03) * 14 + Math.sin(a + t * 0.02) * 8 * (1 - Math.min(dist / 280, 1));
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.strokeStyle = 'rgba(201,168,76,.5)'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = 'rgba(201,168,76,.035)'; ctx.fill();

      ctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const a = i / sides * Math.PI * 2 + Math.PI / 6 + t * 0.012;
        const r = base * 0.52 + Math.sin(a * 2 + t * 0.04) * 7;
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.strokeStyle = 'rgba(201,168,76,.18)'; ctx.lineWidth = 0.7; ctx.stroke();
      t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── waves: живые волны ──
  } else if (type === 'waves') {
    let mY2 = cy;
    c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(); mY2 = e.clientY - r.top; });
    c.addEventListener('touchmove', e => { const r = c.getBoundingClientRect(); mY2 = e.touches[0].clientY - r.top; }, { passive: true });

    function frame() {
      ctx.clearRect(0, 0, W, H);
      const inf = (mY2 - cy) / H;
      for (let w = 0; w < 5; w++) {
        ctx.beginPath();
        const yB = cy - 35 + w * 18, amp = 10 + Math.abs(inf) * 32 + w * 3;
        for (let x = 0; x <= W; x += 3) {
          const y = yB + Math.sin(x * 0.014 + t * 0.02 + w * 0.6) * amp;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(201,168,76,${0.2 - w * 0.03})`; ctx.lineWidth = 1.2 - w * 0.18; ctx.stroke();
      }
      t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── vortex: воронка ──
  } else if (type === 'vortex') {
    const vps = Array.from({ length: 100 }, () => ({
      a: Math.random() * Math.PI * 2,
      r: Math.random() * 220 + 40,
      dir: Math.random() > 0.5 ? 1 : -1,
    }));
    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.07)'; ctx.fillRect(0, 0, W, H);
      vps.forEach(p => {
        p.a += (0.012 + t * 0.0001) * p.dir;
        p.r = Math.max(p.r - 0.12, 8);
        const x = cx + Math.cos(p.a) * p.r, y = cy + Math.sin(p.a) * p.r;
        ctx.globalAlpha = 0.6; ctx.fillStyle = '#c9a84c';
        ctx.beginPath(); ctx.arc(x, y, p.r / 120 + 0.4, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1; t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── pulse: ЭКГ пульс ──
  } else if (type === 'pulse') {
    const beats = []; let bT = 0;
    c.addEventListener('click', () => beats.push({ x: 0, a: 1 }));
    c.addEventListener('touchstart', () => beats.push({ x: 0, a: 1 }), { passive: true });

    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.1)'; ctx.fillRect(0, 0, W, H);
      bT += 3;
      if (bT > W + 60) { bT = 0; beats.push({ x: 0, a: 0.9 }); }
      beats.forEach(b => b.x += 3);

      ctx.beginPath(); ctx.moveTo(0, cy);
      let px = -1;
      beats.forEach(b => {
        if (b.x > px + 5 && b.x < W) {
          ctx.lineTo(b.x - 14, cy);
          ctx.lineTo(b.x - 4, cy - 52 * b.a);
          ctx.lineTo(b.x, cy + 18 * b.a);
          ctx.lineTo(b.x + 5, cy);
        }
        px = b.x + 8;
      });
      ctx.lineTo(W, cy);
      ctx.strokeStyle = 'rgba(201,168,76,.7)'; ctx.lineWidth = 1.4; ctx.stroke();
      for (let i = beats.length - 1; i >= 0; i--) { if (beats[i].x > W + 60) beats.splice(i, 1); }
      t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── chaos: хаос частиц ──
  } else if (type === 'chaos') {
    let mXc = cx, mYc = cy;
    c.addEventListener('mousemove', e => { const r = c.getBoundingClientRect(); mXc = e.clientX - r.left; mYc = e.clientY - r.top; });
    c.addEventListener('touchmove', e => { const r = c.getBoundingClientRect(); mXc = e.touches[0].clientX - r.left; mYc = e.touches[0].clientY - r.top; }, { passive: true });
    const cps = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3 }));

    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.08)'; ctx.fillRect(0, 0, W, H);
      cps.forEach(p => {
        const dx = mXc - p.x, dy = mYc - p.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 160) { p.vx += dx / d * 1.1; p.vy += dy / d * 1.1; }
        p.vx += (Math.random() - 0.5) * 0.35;
        p.vy += (Math.random() - 0.5) * 0.35;
        p.vx *= 0.94; p.vy *= 0.94;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.globalAlpha = 0.65; ctx.fillStyle = '#c9a84c';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.1, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1; t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── crystal_seed: зарождение кристалла ──
  } else if (type === 'crystal_seed') {
    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.05)'; ctx.fillRect(0, 0, W, H);
      const rot = t * 0.01, r = 28 + Math.sin(t * 0.04) * 6;
      for (let i = 0; i < 6; i++) {
        const a = rot + i / 6 * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.strokeStyle = `rgba(201,168,76,${0.28 + Math.sin(t * 0.03 + i) * 0.12})`; ctx.lineWidth = 0.8; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(201,168,76,${0.2 + Math.sin(t * 0.04) * 0.08})`; ctx.lineWidth = 0.6; ctx.stroke();
      t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── burst: взрыв частиц ──
  } else if (type === 'burst') {
    let bp = [], burstDone = false;
    function doBurst() {
      for (let i = 0; i < 160; i++) {
        const a = Math.random() * Math.PI * 2, spd = Math.random() * 7 + 1;
        bp.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, s: Math.random() * 2.8 + 0.5, a: 1 });
      }
      burstDone = true;
    }
    c.addEventListener('click', () => { if (!burstDone) doBurst(); });
    c.addEventListener('touchstart', () => { if (!burstDone) doBurst(); }, { passive: true });
    setTimeout(() => { if (!burstDone) doBurst(); }, 2200);

    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.09)'; ctx.fillRect(0, 0, W, H);
      if (!burstDone) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 38 + Math.sin(t * 0.06) * 10);
        g.addColorStop(0, 'rgba(201,168,76,.18)'); g.addColorStop(1, 'transparent');
        ctx.fillStyle = g; ctx.fillRect(cx - 80, cy - 80, 160, 160);
      }
      bp.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy *= 0.97; p.a *= 0.975;
        ctx.globalAlpha = p.a * 0.9; ctx.fillStyle = '#c9a84c';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1; t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── crystal_form: кристалл собирается ──
  } else if (type === 'crystal_form') {
    const lines = [];
    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.05)'; ctx.fillRect(0, 0, W, H);
      if (t % 8 === 0 && lines.length < 36) {
        const a = Math.random() * Math.PI * 2, r = 10 + Math.random() * 65;
        lines.push({ x1: cx, y1: cy, x2: cx + Math.cos(a) * r, y2: cy + Math.sin(a) * r, alpha: 0, max: 0.55 + Math.random() * 0.3 });
      }
      lines.forEach(l => {
        l.alpha = Math.min(l.alpha + 0.015, l.max);
        ctx.globalAlpha = l.alpha;
        ctx.strokeStyle = '#c9a84c'; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke();
      });
      ctx.globalAlpha = 1; t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();

  // ── crystallize: финальная кристаллизация ──
  } else {
    c.addEventListener('click', () => {});
    c.addEventListener('touchstart', () => {}, { passive: true });
    function frame() {
      ctx.fillStyle = 'rgba(8,8,8,.06)'; ctx.fillRect(0, 0, W, H);
      const sides = 6, r = 70 + Math.sin(t * 0.03) * 5;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.8);
      g.addColorStop(0, `rgba(201,168,76,${0.1 + Math.sin(t * 0.04) * 0.04})`);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(cx - 200, cy - 200, 400, 400);
      for (let s = 0; s < 3; s++) {
        const rs = r * (1 - s * 0.2);
        const rot = t * 0.003 * (s % 2 === 0 ? 1 : -1) + s * Math.PI / sides;
        ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const a = rot + i / sides * Math.PI * 2;
          ctx.lineTo(cx + Math.cos(a) * rs, cy + Math.sin(a) * rs);
        }
        ctx.strokeStyle = `rgba(201,168,76,${0.5 - s * 0.1})`; ctx.lineWidth = 1 - s * 0.25; ctx.stroke();
        ctx.fillStyle = 'rgba(201,168,76,.02)'; ctx.fill();
      }
      t++; visAnimId = requestAnimationFrame(frame);
    }
    frame();
  }
}

// ═══════════════════════════════════════════
// АНИМАЦИЯ ПЕРЕХОДА АКТА
// ═══════════════════════════════════════════
function startActCanvas(actNum) {
  const c = document.getElementById('act-canvas');
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height, cx = W / 2, cy = H / 2;
  let t = 0;

  killAllAnims();

  const count = actNum === 2 ? 80 : 50;
  const ps = Array.from({ length: count }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * (actNum === 2 ? 4 : 2),
    vy: (Math.random() - 0.5) * (actNum === 2 ? 4 : 2),
    s: Math.random() * 1.5 + 0.3,
    a: Math.random() * 0.6 + 0.2,
  }));

  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, W, H);

  function frame() {
    ctx.fillStyle = 'rgba(8,8,8,.15)'; ctx.fillRect(0, 0, W, H);
    ps.forEach(p => {
      // Акт III — частицы стягиваются к центру (рождение кристалла)
      if (actNum === 3) {
        p.vx += (cx - p.x) * 0.003;
        p.vy += (cy - p.y) * 0.003;
      }
      p.vx *= 0.98; p.vy *= 0.98;
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.globalAlpha = p.a; ctx.fillStyle = '#c9a84c';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1; t++;
    actAnimId = requestAnimationFrame(frame);
  }
  frame();
}

// ═══════════════════════════════════════════
// 3D КРИСТАЛЛ (Three.js)
// ═══════════════════════════════════════════
function initThree(R, key) {
  if (threeCleanup) { threeCleanup(); threeCleanup = null; }

  const canvas = document.getElementById('three-c');
  const W = canvas.offsetWidth, H = canvas.offsetHeight;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x080808, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 100);
  camera.position.z = 3.8;

  const colorMap = { прорыв: 0x0a1020, ясность: 0x0a200a, путь: 0x1a0c04 };

  let geo;
  if (R.geo === 'sphere')       geo = new THREE.IcosahedronGeometry(1, 2);
  else if (R.geo === 'icosahedron') geo = new THREE.IcosahedronGeometry(1, 0);
  else                          geo = new THREE.OctahedronGeometry(1.1, 0);

  const mat = new THREE.MeshStandardMaterial({ color: colorMap[key] || 0x111111, metalness: 1, roughness: 0.1 });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  const wMat = new THREE.MeshBasicMaterial({ color: 0xc9a84c, wireframe: true, opacity: 0.18, transparent: true });
  const wMesh = new THREE.Mesh(geo, wMat);
  wMesh.scale.setScalar(1.01);
  scene.add(wMesh);

  // кольца
  [1.8, 2.3].forEach((r, i) => {
    const rg = new THREE.TorusGeometry(r, 0.005, 8, 80);
    const rm = new THREE.MeshBasicMaterial({ color: 0x7a6030, opacity: 0.35 - i * 0.1, transparent: true });
    const ring = new THREE.Mesh(rg, rm);
    ring.rotation.x = Math.PI / 3 + i * 0.4;
    ring.userData.speed = i % 2 === 0 ? 0.004 : -0.003;
    scene.add(ring);
  });

  scene.add(new THREE.AmbientLight(0x111111, 1));
  const gl = new THREE.PointLight(0xc9a84c, 2.5, 8); gl.position.set(2, 2, 3); scene.add(gl);
  const bl = new THREE.PointLight(0x1a1a2a, 1.5, 6); bl.position.set(-3, -2, 2); scene.add(bl);

  let mX = 0, mY = 0, t3 = 0, animId3;
  canvas.addEventListener('mousemove', e => { const r = canvas.getBoundingClientRect(); mX = (e.clientX - r.left) / W - 0.5; mY = -((e.clientY - r.top) / H - 0.5); });
  canvas.addEventListener('touchmove', e => { const r = canvas.getBoundingClientRect(); mX = (e.touches[0].clientX - r.left) / W - 0.5; mY = -((e.touches[0].clientY - r.top) / H - 0.5); }, { passive: true });

  function anim3() {
    animId3 = requestAnimationFrame(anim3);
    t3 += 0.005;
    mesh.rotation.x += (mY * 0.7 - mesh.rotation.x) * 0.04;
    mesh.rotation.y += (mX * 0.7 + t3 * 0.25 - mesh.rotation.y) * 0.04;
    wMesh.rotation.copy(mesh.rotation);
    scene.children.filter(c => c.userData.speed).forEach(c => c.rotation.z += c.userData.speed);
    gl.position.x = Math.sin(t3) * 2.5;
    gl.position.z = Math.cos(t3) * 2.5;
    renderer.render(scene, camera);
  }
  anim3();
  threeCleanup = () => { cancelAnimationFrame(animId3); renderer.dispose(); };
}

// ═══════════════════════════════════════════
// GENERATIVE ART ФОН (финал)
// ═══════════════════════════════════════════
function initGenBg(key) {
  const c = document.getElementById('gen-c');
  const wrap = c.parentElement;
  c.width = wrap.offsetWidth || window.innerWidth;
  c.height = wrap.offsetHeight || 280;
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;

  ctx.fillStyle = '#080808';
  ctx.fillRect(0, 0, W, H);

  if (key === 'прорыв') {
    // flow field — плавные потоки
    const seed = Math.random() * 100;
    for (let i = 0; i < 500; i++) {
      let x = Math.random() * W, y = Math.random() * H;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let s = 0; s < 45; s++) {
        const nx = x / W * 3 + seed, ny = y / H * 3;
        const a = (Math.sin(nx) * Math.cos(ny) + Math.sin(nx * 1.5) * 0.5) * Math.PI * 3;
        x += Math.cos(a) * 2; y += Math.sin(a) * 2; ctx.lineTo(x, y);
        if (x < 0 || x > W || y < 0 || y > H) break;
      }
      ctx.strokeStyle = Math.random() > 0.5
        ? `rgba(201,168,76,${0.1 + Math.random() * 0.2})`
        : `rgba(20,15,8,${0.3 + Math.random() * 0.3})`;
      ctx.lineWidth = 0.6; ctx.stroke();
    }

  } else if (key === 'ясность') {
    // sacred geometry — сакральная геометрия
    const cx = W / 2, cy = H / 2;
    for (let l = 0; l < 14; l++) {
      const r = 12 + l * 16;
      const sides = l % 2 === 0 ? 6 : 3;
      const rot = l * 0.25;
      ctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const a = rot + i / sides * Math.PI * 2;
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.strokeStyle = `rgba(201,168,76,${0.06 + Math.random() * 0.18})`; ctx.lineWidth = 0.6; ctx.stroke();
    }
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, r1 = 8 + Math.random() * 15, r2 = 50 + Math.random() * 70;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.strokeStyle = `rgba(201,168,76,${0.04 + Math.random() * 0.08})`; ctx.lineWidth = 0.4; ctx.stroke();
    }

  } else {
    // landscape — горизонт
    for (let x = 0; x < W; x += 2) {
      const s = x * 0.01 + Math.random() * 0.3;
      const h = H * 0.55 + Math.sin(s) * 35 + Math.sin(s * 2.1) * 15 + Math.sin(s * 5) * 8;
      ctx.fillStyle = `rgba(201,168,76,${0.025 + Math.random() * 0.03})`;
      ctx.fillRect(x, h, 1.5, H - h);
    }
    for (let i = 0; i < 4; i++) {
      const sd = Math.random() * 40;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const y = H * 0.2 + i * H * 0.08 + Math.sin(x * 0.018 + sd) * 20;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(201,168,76,${0.1 - i * 0.02})`; ctx.lineWidth = 0.7; ctx.stroke();
    }
  }
}

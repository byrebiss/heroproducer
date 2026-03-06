// ─── ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ВОЛНЫ ───
window.waveProgress = 0;
window.waveTension = 0;

// ─── КУРСОР ───
const curEl = document.getElementById('cur');
const ringEl = document.getElementById('cur-ring');
let mx = window.innerWidth / 2, my = window.innerHeight / 2;
let rx = mx, ry = my;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  curEl.style.left = mx + 'px';
  curEl.style.top = my + 'px';
});

document.addEventListener('touchstart', e => {
  const t = e.touches[0];
  const r = document.createElement('div');
  r.className = 'ripple-el';
  r.style.left = t.clientX + 'px';
  r.style.top = t.clientY + 'px';
  document.body.appendChild(r);
  setTimeout(() => r.remove(), 600);
}, { passive: true });

(function cursorLoop() {
  rx += (mx - rx) * 0.1;
  ry += (my - ry) * 0.1;
  ringEl.style.left = rx + 'px';
  ringEl.style.top = ry + 'px';
  requestAnimationFrame(cursorLoop);
})();

// ─── ЗВЁЗДНЫЙ ФОН ───
(function initParticles() {
  const c = document.getElementById('bg-c');
  const ctx = c.getContext('2d');
  let W, H;

  function resize() {
    W = c.width = window.innerWidth;
    H = c.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  class Particle {
    reset(init) {
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : -10;
      this.bx = this.x;
      this.by = this.y;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.size = Math.random() * 1.6 + 0.3;
      this.alpha = Math.random() * 0.75 + 0.2;
      this.gold = Math.random() > 0.5;
    }
    constructor() { this.reset(true); }

    update() {
      const dx = mx - this.x;
      const dy = my - this.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 110) {
        const f = (110 - d) / 110;
        this.vx -= dx / d * f * 0.8;
        this.vy -= dy / d * f * 0.8;
      }
      this.x += this.vx;
      this.y += this.vy;
      this.vx *= 0.965;
      this.vy *= 0.965;
      this.vx += (this.bx - this.x) * 0.007;
      this.vy += (this.by - this.y) * 0.007;
      if (this.x < -20 || this.x > W + 20 || this.y < -20 || this.y > H + 20) {
        this.reset(false);
      }
    }

    draw() {
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.gold ? '#c9a84c' : '#2e2e2e';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const particles = Array.from({ length: 190 }, () => new Particle());

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 80) {
          ctx.globalAlpha = (80 - d) / 80 * 0.12;
          ctx.strokeStyle = '#c9a84c';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  frame();
})();

// ─── ВОЛНА ПРОГРЕССА ───
(function initWave() {
  const c = document.getElementById('wave-c');
  const ctx = c.getContext('2d');
  let waveT = 0;

  function resize() {
    c.width = window.innerWidth;
    c.height = 100;
  }
  resize();
  window.addEventListener('resize', resize);

  function drawWave(yOffset, amp, freq, thickness, alpha, t) {
    const W = c.width;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const y = 80 + yOffset
        + Math.sin(x * freq + t) * amp
        + Math.sin(x * freq * 2.2 + t * 1.4) * amp * 0.3;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(201,168,76,${alpha})`;
    ctx.lineWidth = thickness;
    ctx.stroke();
  }

  function frame() {
    ctx.clearRect(0, 0, c.width, 100);
    const p = window.waveProgress;
    const ten = window.waveTension;
    const amp = 6 + ten * 28 + p * 12;

    // Волна 1 — всегда, утолщается с прогрессом
    drawWave(0, amp, 0.013, 1 + p * 4, 0.12 + ten * 0.28, waveT);

    // Волна 2 — появляется после главы 4
    if (p > 0.28) {
      const opacity = Math.min((p - 0.28) * 3.5, 1);
      drawWave(5, amp * 0.5, 0.02, 0.3 + p * 1.8, (0.06 + ten * 0.12) * opacity, waveT * 1.1);
    }

    // Волна 3 — появляется после главы 8
    if (p > 0.62) {
      const opacity = Math.min((p - 0.62) * 2.6, 1);
      drawWave(-5, amp * 0.3, 0.028, 0.15 + p, (0.04 + ten * 0.07) * opacity, waveT * 1.25);
    }

    waveT += 0.018 + ten * 0.025;
    requestAnimationFrame(frame);
  }
  frame();
})();

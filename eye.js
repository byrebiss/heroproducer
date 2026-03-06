// ─── ГЛАЗ-ЗАГРУЗЧИК ───
function initEye() {
  const c = document.getElementById('eye-c');
  const ctx = c.getContext('2d');
  const W = 280, H = 120;
  const cx = 140, cy = 60;
  const eW = 210, eH = 48;

  let openness = 0;
  let phase = 'opening';
  let phaseT = 0;
  let alpha = 1;
  let done = false;
  let prev = performance.now();

  function drawEye() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = alpha;

    const h = eH * openness;

    // клип по форме глаза
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - eW / 2, cy - h, eW, h * 2);
    ctx.clip();

    // радужка
    if (openness > 0.15) {
      const irisR = eH * 0.68 * Math.min(openness / 0.4, 1);
      ctx.beginPath();
      ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(201,168,76,${openness * 0.5})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // зрачок
    if (openness > 0.3) {
      const pupilR = eH * 0.28 * Math.min(openness / 0.5, 1);
      ctx.beginPath();
      ctx.arc(cx, cy, pupilR, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,168,76,${openness * 0.9})`;
      ctx.fill();
    }

    // верхнее веко
    ctx.beginPath();
    ctx.moveTo(cx - eW / 2, cy);
    ctx.quadraticCurveTo(cx, cy - eH * 1.08, cx + eW / 2, cy);
    ctx.strokeStyle = `rgba(201,168,76,${0.55 + openness * 0.4})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // нижнее веко
    ctx.beginPath();
    ctx.moveTo(cx - eW / 2, cy);
    ctx.quadraticCurveTo(cx, cy + eH, cx + eW / 2, cy);
    ctx.strokeStyle = `rgba(201,168,76,${0.55 + openness * 0.4})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.restore();

    // щель — всегда видна
    ctx.beginPath();
    ctx.moveTo(cx - eW / 2, cy);
    ctx.quadraticCurveTo(cx, cy + eH * 0.06, cx + eW / 2, cy);
    ctx.strokeStyle = `rgba(55,40,15,${0.45 + openness * 0.2})`;
    ctx.lineWidth = 0.6;
    ctx.stroke();

    ctx.globalAlpha = 1;
  }

  function anim(now) {
    const dt = (now - prev) / 1000;
    prev = now;
    phaseT += dt;

    if (phase === 'opening') {
      // медленно открывается из щели
      openness = Math.min(phaseT / 1.8, 1);
      if (phaseT > 2.2) { phase = 'blink_close'; phaseT = 0; }

    } else if (phase === 'blink_close') {
      // моргание — закрывается быстро
      openness = Math.max(1 - phaseT / 0.12, 0);
      if (phaseT > 0.13) { phase = 'blink_open'; phaseT = 0; }

    } else if (phase === 'blink_open') {
      // моргание — открывается
      openness = Math.min(phaseT / 0.18, 1);
      if (phaseT > 0.22) { phase = 'hold'; phaseT = 0; }

    } else if (phase === 'hold') {
      // держится открытым 3–4 секунды
      openness = 1;
      if (phaseT > 3.2) { phase = 'fadeout'; phaseT = 0; }

    } else if (phase === 'fadeout') {
      alpha = Math.max(1 - phaseT / 0.7, 0);
      if (phaseT > 0.8 && !done) {
        done = true;
        showScreen('s-intro');
      }
    }

    drawEye();
    if (!done || phase === 'fadeout') requestAnimationFrame(anim);
  }

  requestAnimationFrame(anim);
}

// запускаем после загрузки
window.addEventListener('load', () => {
  setTimeout(initEye, 200);
});

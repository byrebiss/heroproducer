// ─── СОСТОЯНИЕ ───
let scores = { сила: 0, видение: 0, доверие: 0 };
let cur = 0; // индекс текущей сцены
let timerInt = null;
let timerSec = 15;

// ─── УТИЛИТЫ ───
function showScreen(id, delay = 0) {
  setTimeout(() => {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
  }, delay);
}

function glitch(cb, delay = 0) {
  setTimeout(() => {
    const g = document.getElementById('glitch');
    g.classList.add('go');
    setTimeout(() => { g.classList.remove('go'); if (cb) cb(); }, 700);
  }, delay);
}

function typewrite(el, text, speed, cb) {
  el.innerHTML = '';
  let i = 0;
  function next() {
    if (i >= text.length) { if (cb) cb(); return; }
    el.textContent += text[i]; i++;
    const ch = text[i - 1];
    const delay = ch === '.' || ch === '!' || ch === '?' ? speed * 5
                : ch === ',' ? speed * 2.5
                : speed;
    setTimeout(next, delay);
  }
  next();
}

// ─── ТАЙМЕР ───
function startTimer() {
  clearTimer();
  timerSec = 15;
  const arc = document.getElementById('t-arc');
  const num = document.getElementById('t-num');
  const ov  = document.getElementById('timer-ov');
  const ge  = document.getElementById('s-game');
  arc.style.strokeDashoffset = '0';
  num.textContent = '15';
  ov.classList.add('show');

  timerInt = setInterval(() => {
    timerSec--;
    arc.style.strokeDashoffset = 298 * (1 - timerSec / 15);
    num.textContent = timerSec;
    if (timerSec <= 4) ge.classList.add('shaking');
    if (timerSec <= 0) {
      clearTimer();
      ge.classList.remove('shaking');
      // выбор первого варианта по истечению — равноценные ответы
      const btns = document.querySelectorAll('.ch');
      if (btns.length) btns[0].click();
    }
  }, 1000);
}

function clearTimer() {
  if (timerInt) { clearInterval(timerInt); timerInt = null; }
  document.getElementById('timer-ov').classList.remove('show');
  document.getElementById('s-game').classList.remove('shaking');
}

// ─── ФЛОУ ───
function goHook() {
  showScreen('s-hook');
  const q = document.getElementById('hq');
  const s = document.getElementById('hs');
  typewrite(q, 'Ты готова узнать\nкто ты на самом деле?', 25, () => {
    setTimeout(() => s.classList.add('show'), 400);
  });
}

function showAct(num, cb) {
  const A = ACTS[num];
  document.getElementById('abn').textContent = A.num;
  document.getElementById('al').textContent  = A.label;
  document.getElementById('an').textContent  = A.name;
  document.getElementById('as').textContent  = A.sub;
  startActCanvas(num);
  showScreen('s-act');
  setTimeout(() => {
    killAllAnims();
    cb();
  }, 2400);
}

function startGame() {
  scores = { сила: 0, видение: 0, доверие: 0 };
  cur = 0;
  window.waveProgress = 0;
  window.waveTension  = 0;
  glitch(() => showAct(1, () => glitch(() => { showScreen('s-game'); renderScene(); })));
}

// ─── СЦЕНА ───
function renderScene() {
  const sc = SCENES[cur];
  if (!sc) { showResult(); return; }

  // обновляем волну
  window.waveProgress = cur / 12;
  window.waveTension  = sc.act === 2 ? (sc.id <= 7 ? 0.45 : 0.65) : sc.act === 3 ? 0.25 : 0.08;

  // прогресс-бар
  document.getElementById('gpf').style.width = (cur / 12 * 100) + '%';

  // заголовок
  document.getElementById('gch').textContent    = sc.chapter;
  document.getElementById('gtitle').textContent = sc.title;

  // очищаем
  const stEl  = document.getElementById('gstory');
  const qEl   = document.getElementById('gq');
  const chEl  = document.getElementById('gchoices');
  stEl.textContent = '';
  qEl.textContent  = '';
  chEl.innerHTML   = '';

  // сначала история
  setTimeout(() => {
    typewrite(stEl, sc.story, 15, () => {
      // потом вопрос
      setTimeout(() => {
        typewrite(qEl, sc.question, 22, () => {
          // только после вопроса — варианты
          const letters = ['А', 'Б', 'В', 'Г'];
          sc.choices.forEach((ch, i) => {
            const btn = document.createElement('button');
            btn.className = 'ch';
            btn.innerHTML = `<span class="chl">${letters[i]}</span>${ch.t}`;
            btn.onclick = () => choose(i);
            chEl.appendChild(btn);
            setTimeout(() => btn.classList.add('vis'), 100 + i * 120);
          });
          if (sc.isTimer) setTimeout(startTimer, 600);
        });
      }, 200);
    });
  }, 100);
}

// ─── ВЫБОР ───
function choose(idx) {
  clearTimer();
  const sc = SCENES[cur];
  const ch = sc.choices[idx];

  // начисляем очки
  if (ch.s) {
    Object.entries(ch.s).forEach(([k, v]) => { scores[k] = (scores[k] || 0) + v; });
  }

  // анимируем кнопки
  const btns = document.querySelectorAll('.ch');
  btns[idx].classList.add('picked');
  btns.forEach((b, i) => { if (i !== idx) setTimeout(() => b.classList.add('gone'), 80); });

  cur++;

  // через 500мс — реакция
  setTimeout(() => showReaction(ch, sc), 500);
}

// ─── РЕАКЦИЯ (после выбора) ───
function showReaction(ch, sc) {
  startReactAnim(ch.rt || 'shimmer');
  showScreen('s-react');

  const txt  = document.getElementById('react-txt');
  const cont = document.getElementById('react-cont');
  txt.textContent = '';
  cont.classList.remove('show');

  setTimeout(() => {
    typewrite(txt, ch.n || '', 28, () => {
      setTimeout(() => cont.classList.add('show'), 600);
    });
  }, 800);
}

function advanceFromReact() {
  killAllAnims();
  const nextSc   = SCENES[cur];
  const prevAct  = SCENES[cur - 1]?.act || 1;
  const nextAct  = nextSc?.act || prevAct;

  if (!nextSc) {
    window.waveTension = 0;
    glitch(() => showResult());
    return;
  }

  if (nextAct !== prevAct) {
    // смена акта — большой переход
    glitch(() => showAct(nextAct, () => glitch(() => { showScreen('s-game'); renderScene(); })));
  } else {
    // тот же акт — визуальная фаза
    glitch(() => {
      showScreen('s-vis');
      startVisAnim(nextSc.visual, nextSc.hint || '');
    });
  }
}

function advanceFromVis() {
  killAllAnims();
  showScreen('s-game');
  renderScene();
}

// ─── РЕЗУЛЬТАТ ───
function getResultKey() {
  const max = Math.max(scores.сила, scores.видение, scores.доверие);
  if (scores.доверие === max) return 'прорыв';
  if (scores.видение === max) return 'ясность';
  return 'путь';
}

function showResult() {
  window.waveTension  = 0;
  window.waveProgress = 1;

  const key = getResultKey();
  const R   = RESULTS[key];

  document.getElementById('rname').textContent = R.name;
  document.getElementById('rnsub').textContent = R.sub;
  document.getElementById('rdesc').textContent = R.desc;
  document.getElementById('rcta').textContent  = R.cta;

  // шкалы
  const maxS = Math.max(scores.сила, scores.видение, scores.доверие, 1);
  const bars = document.getElementById('rbars');
  bars.innerHTML = '';
  [['Сила', scores.сила], ['Видение', scores.видение], ['Доверие', scores.доверие]].forEach(([label, val]) => {
    const row = document.createElement('div');
    row.className = 'srow';
    row.innerHTML = `
      <div class="slab">${label}</div>
      <div class="strk"><div class="sfil" data-w="${Math.round(val / maxS * 100)}%"></div></div>
    `;
    bars.appendChild(row);
  });

  showScreen('s-result');

  setTimeout(() => {
    document.querySelectorAll('.sfil').forEach(el => { el.style.width = el.dataset.w; });
    initThree(R, key);
    initGenBg(key);
  }, 400);
}

// ─── CTA ───
function openTG() {
  const key = getResultKey();
  const R   = RESULTS[key];
  const msg = encodeURIComponent(`Привет! Я прошла игру @byrebiss. Мой результат: ${R.name}`);
  window.open(`https://t.me/maxtroid?text=${msg}`, '_blank');
}

function shareResult() {
  const key = getResultKey();
  const R   = RESULTS[key];
  const txt = `Прошла игру @byrebiss\nМой результат: ${R.name}\n«${R.cta}»`;
  if (navigator.share) {
    navigator.share({ title: 'byrebiss', text: txt });
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(txt).then(() => alert('Скопировано!'));
  }
}

function restart() {
  if (threeCleanup) { threeCleanup(); threeCleanup = null; }
  killAllAnims();
  scores = { сила: 0, видение: 0, доверие: 0 };
  cur = 0;
  window.waveProgress = 0;
  window.waveTension  = 0;
  showScreen('s-intro');
}

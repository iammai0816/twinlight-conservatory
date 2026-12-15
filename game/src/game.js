// Twinlight Conservatory: a spot-the-difference hunt across six twin pictures.
// Click a difference in either panel (or steer the keyboard reticle and press Enter).
// Finds ring both panels and climb a streak multiplier; wrong taps burn time;
// hints pulse a shrinking ring around one unfound difference; the lens magnifies.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import {
  unlockAudio, startMusic, setMuted, isMuted,
  playFind, playWrong, playHint, playTick, playClear, playFail, playClick,
} from './audio.js';

const DIFFICULTIES = {
  gentle: { label: 'Gentle', diffs: 5, secondsPerDiff: 34, hints: 4, wrongPenalty: 4, scoreMul: 1 },
  classic: { label: 'Classic', diffs: 7, secondsPerDiff: 27, hints: 3, wrongPenalty: 6, scoreMul: 1.6 },
  sharp: { label: 'Sharp Eye', diffs: 10, secondsPerDiff: 21, hints: 2, wrongPenalty: 9, scoreMul: 2.4 },
};

const el = (id) => document.getElementById(id);
const canvasL = el('canvas-left');
const canvasR = el('canvas-right');
const overL = el('overlay-left');
const overR = el('overlay-right');
const ctxL = canvasL.getContext('2d');
const ctxR = canvasR.getContext('2d');
const octxL = overL.getContext('2d');
const octxR = overR.getContext('2d');

const state = {
  mode: 'title', // title | playing | paused | scene-clear | scene-failed | campaign-clear
  difficulty: 'classic',
  sceneIndex: 0,
  activeDiffs: [],
  found: new Set(),
  foundOrder: [],
  markers: [], // {diff, born}
  ripples: [], // wrong taps {x, y, born, side}
  particles: [],
  hintPulse: null, // {diff, born}
  timeLeft: 0,
  timeTotal: 0,
  score: 0,
  sceneScore: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  reticle: { x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  lensOn: false,
  lensPos: null,
  results: [], // per scene {name, found, total, score, cleared}
  lastTickSecond: -1,
  startedAt: 0,
};

function diffConfig() {
  return DIFFICULTIES[state.difficulty];
}

function scene() {
  return SCENES[state.sceneIndex];
}

function remaining() {
  return state.activeDiffs.length - state.found.size;
}

function setMessage(text, kind = '') {
  const m = el('message');
  m.textContent = text;
  m.className = kind;
  el('status').textContent = text;
}

// Pick which differences are live this run: the campaign grows harder, so later
// scenes draw from the subtler end of each scene's list.
function chooseDiffs(scn, count) {
  const pool = scn.diffs.slice();
  const shift = Math.min(state.sceneIndex, pool.length - count);
  const rotated = pool.slice(shift).concat(pool.slice(0, shift));
  return rotated.slice(0, count);
}

function paintScene() {
  const scn = scene();
  const alt = new Set(state.activeDiffs.map((d) => d.id));
  scn.paint(ctxL, new Set());
  scn.paint(ctxR, alt);
  el('name-left').textContent = scn.name;
  el('name-right').textContent = `${scn.name} — ${scn.sub}`;
  el('scene-line').textContent = `Scene ${state.sceneIndex + 1} of ${SCENES.length} · ${scn.name} · ${scn.sub}`;
}

function buildProgress() {
  const wrap = el('progress');
  wrap.innerHTML = '';
  SCENES.forEach((scn, i) => {
    const pip = document.createElement('div');
    pip.className = 'pip';
    const result = state.results[i];
    if (result) pip.className += result.cleared ? ' done' : ' failed';
    else if (i === state.sceneIndex && state.mode !== 'title') pip.className += ' current';
    pip.textContent = result
      ? `${result.cleared ? '✓' : '✗'} ${scn.name} ${result.found}/${result.total}`
      : `${i + 1}. ${scn.name}`;
    wrap.appendChild(pip);
  });
}

function updateHud() {
  el('stat-left').textContent = state.mode === 'title' ? '–' : String(remaining());
  el('stat-found').textContent = `${state.found.size}/${state.activeDiffs.length || '–'}`;
  const t = Math.max(0, Math.ceil(state.timeLeft));
  el('stat-time').textContent = state.mode === 'title' ? '–' : `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  el('stat-time').parentElement.classList.toggle('urgent', state.mode === 'playing' && state.timeLeft <= 15);
  el('stat-score').textContent = String(state.score);
  el('stat-streak').textContent = `×${1 + Math.min(state.streak, 8) * 0.5}`;
  el('hint-count').textContent = state.mode === 'playing' ? `(${state.hintsLeft})` : '';
  el('btn-hint').disabled = state.mode !== 'playing' || state.hintsLeft <= 0 || remaining() === 0;
  const pct = state.timeTotal > 0 ? Math.max(0, (state.timeLeft / state.timeTotal) * 100) : 100;
  const fill = el('timerfill');
  fill.style.width = `${pct}%`;
  fill.classList.toggle('low', state.timeLeft <= 15 && state.mode === 'playing');
}

function startScene(index) {
  state.sceneIndex = index;
  const cfg = diffConfig();
  state.activeDiffs = chooseDiffs(scene(), cfg.diffs);
  state.found = new Set();
  state.foundOrder = [];
  state.markers = [];
  state.ripples = [];
  state.particles = [];
  state.hintPulse = null;
  state.timeTotal = cfg.diffs * cfg.secondsPerDiff;
  state.timeLeft = state.timeTotal;
  state.sceneScore = 0;
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = cfg.hints;
  state.hintsUsed = 0;
  state.lastTickSecond = -1;
  state.mode = 'playing';
  hideScreen();
  paintScene();
  buildProgress();
  updateHud();
  setMessage(`${scene().name}: ${cfg.diffs} differences hide in the twin. Click either picture to mark one.`);
}

function startCampaign() {
  state.score = 0;
  state.bestStreak = 0;
  state.results = [];
  state.startedAt = performance.now();
  unlockAudio();
  startMusic();
  startScene(0);
}

function burst(x, y, side) {
  const colors = ['#e8c85a', '#2ec4b6', '#f4ecd9', '#e85a7a'];
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 40 + Math.random() * 130;
    state.particles.push({
      x, y, side,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 50,
      born: performance.now(),
      life: 650 + Math.random() * 450,
      color: colors[i % colors.length],
      size: 2 + Math.random() * 3.4,
    });
  }
}

function markAt(x, y, side) {
  if (state.mode !== 'playing') return;
  unlockAudio();
  const hit = state.activeDiffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= Math.max(d.r, 26),
  );
  if (hit) {
    state.found.add(hit.id);
    state.foundOrder.push(hit);
    state.markers.push({ diff: hit, born: performance.now(), n: state.found.size });
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = Math.round((120 + state.timeLeft * 1.2) * (1 + Math.min(state.streak - 1, 8) * 0.5) * diffConfig().scoreMul);
    state.score += gained;
    state.sceneScore += gained;
    burst(hit.x, hit.y, 'left');
    burst(hit.x, hit.y, 'right');
    playFind(state.streak);
    if (remaining() === 0) {
      updateHud();
      finishScene(true);
      return;
    }
    setMessage(`Found — ${hit.label}. +${gained} · ${remaining()} left.`, 'good');
  } else {
    const already = state.activeDiffs.some(
      (d) => state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= Math.max(d.r, 26),
    );
    if (already) {
      setMessage('That one is already ringed. Keep hunting.', '');
      return;
    }
    state.mistakes += 1;
    state.streak = 0;
    const penalty = diffConfig().wrongPenalty;
    state.timeLeft = Math.max(0, state.timeLeft - penalty);
    state.ripples.push({ x, y, side, born: performance.now() });
    const panel = el(side === 'left' ? 'panel-left' : 'panel-right');
    panel.classList.remove('shake');
    void panel.offsetWidth;
    panel.classList.add('shake');
    playWrong();
    const nearest = Math.min(...state.activeDiffs
      .filter((d) => !state.found.has(d.id))
      .map((d) => Math.hypot(x - d.x, y - d.y)));
    const warmth = nearest < 95 ? ' But you are warm — one hides nearby.' : '';
    setMessage(`Nothing there — minus ${penalty} seconds.${warmth}`, 'bad');
    if (state.timeLeft <= 0) finishScene(false);
  }
  updateHud();
}

function useHint() {
  if (state.mode !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = state.activeDiffs.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  unlockAudio();
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintPulse = { diff, born: performance.now() };
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 60);
  state.sceneScore -= 60;
  playHint();
  setMessage('A ring is closing on one difference — watch both pictures. (−60)');
  updateHud();
}

function finishScene(cleared) {
  state.mode = cleared ? 'scene-clear' : 'scene-failed';
  let bonus = 0;
  if (cleared) {
    bonus = Math.round(state.timeLeft * 6 * diffConfig().scoreMul) + (state.mistakes === 0 ? 300 : 0);
    state.score += bonus;
    state.sceneScore += bonus;
    playClear();
    for (const d of state.activeDiffs) burst(d.x, d.y, 'right');
  } else {
    playFail();
  }
  state.results[state.sceneIndex] = {
    name: scene().name,
    found: state.found.size,
    total: state.activeDiffs.length,
    score: state.sceneScore,
    cleared,
  };
  buildProgress();
  updateHud();
  const isLast = state.sceneIndex === SCENES.length - 1;
  const missed = state.activeDiffs.filter((d) => !state.found.has(d.id));
  // Reveal the missed ones with pale rings so the player learns the scene.
  for (const d of missed) state.markers.push({ diff: d, born: performance.now(), n: '·', missed: true });
  const foundList = state.foundOrder.map((d) => `<li><b>✓</b> ${d.label}</li>`).join('');
  const missedList = missed.map((d) => `<li>✗ ${d.label}</li>`).join('');
  showCard(`
    <h2>${cleared ? 'Scene complete' : 'Time slipped away'}</h2>
    <p class="lede">${scene().name} — ${state.found.size} of ${state.activeDiffs.length} found${cleared ? ` with ${Math.ceil(state.timeLeft)}s to spare` : ''}.</p>
    <table class="score-table">
      <tr><td>Scene score</td><td>${state.sceneScore}</td></tr>
      ${cleared ? `<tr><td>Time${state.mistakes === 0 ? ' + flawless' : ''} bonus</td><td>+${bonus}</td></tr>` : ''}
      <tr><td>Mistakes</td><td>${state.mistakes}</td></tr>
      <tr><td>Hints used</td><td>${state.hintsUsed}</td></tr>
      <tr><td>Total score</td><td>${state.score}</td></tr>
    </table>
    ${foundList || missedList ? `<ul class="found-list">${foundList}${missedList}</ul>` : ''}
    <div class="row">
      ${isLast
        ? '<button class="primary" id="card-next" type="button">See your grade</button>'
        : `<button class="primary" id="card-next" type="button">Next: ${SCENES[state.sceneIndex + 1].name}</button>`}
      <button id="card-retry" type="button">Replay scene</button>
    </div>
  `);
  el('card-next').addEventListener('click', () => {
    playClick();
    if (isLast) showCampaignEnd();
    else startScene(state.sceneIndex + 1);
  });
  el('card-retry').addEventListener('click', () => {
    playClick();
    state.score -= state.sceneScore;
    delete state.results[state.sceneIndex];
    startScene(state.sceneIndex);
  });
  setMessage(cleared ? `${scene().name} solved. Every lie ringed.` : `Out of time on ${scene().name} — the pale rings show what hid.`, cleared ? 'good' : 'bad');
}

function showCampaignEnd() {
  state.mode = 'campaign-clear';
  const totalFound = state.results.reduce((s, r) => s + (r ? r.found : 0), 0);
  const totalDiffs = state.results.reduce((s, r) => s + (r ? r.total : 0), 0);
  const clearedCount = state.results.filter((r) => r && r.cleared).length;
  const ratio = totalDiffs ? totalFound / totalDiffs : 0;
  const grade = ratio >= 0.98 && clearedCount === SCENES.length ? 'S'
    : ratio >= 0.9 ? 'A' : ratio >= 0.75 ? 'B' : ratio >= 0.55 ? 'C' : ratio >= 0.35 ? 'D' : 'E';
  const titles = {
    S: 'Grand Keeper of the Twinlight',
    A: 'Master of Small Lies',
    B: 'Sharp-Eyed Conservator',
    C: 'Apprentice of the Twin Pictures',
    D: 'Casual Glancer',
    E: 'The twins fooled you kindly',
  };
  let best = 0;
  try {
    best = Number(localStorage.getItem('twinlight-best') || 0);
    if (state.score > best) {
      best = state.score;
      localStorage.setItem('twinlight-best', String(best));
    }
  } catch { /* private mode: no saved best */ }
  const rows = state.results.map((r) => r
    ? `<tr><td>${r.cleared ? '✓' : '✗'} ${r.name}</td><td>${r.found}/${r.total}</td><td>${r.score}</td></tr>`
    : '').join('');
  showCard(`
    <h2>The conservatory rests</h2>
    <div class="grade">${grade}</div>
    <p class="lede">${titles[grade]}</p>
    <table class="score-table">
      ${rows}
      <tr><td><b>Total</b></td><td><b>${totalFound}/${totalDiffs}</b></td><td><b>${state.score}</b></td></tr>
      <tr><td>Best streak</td><td colspan="2">×${1 + Math.min(state.bestStreak, 8) * 0.5} (${state.bestStreak} finds)</td></tr>
      <tr><td>Best score saved</td><td colspan="2">${best}</td></tr>
    </table>
    <div class="row">
      <button class="primary" id="card-again" type="button">Hunt again</button>
      <button id="card-title" type="button">Title screen</button>
    </div>
  `);
  el('card-again').addEventListener('click', () => { playClick(); startCampaign(); });
  el('card-title').addEventListener('click', () => { playClick(); showTitle(); });
  buildProgress();
  updateHud();
}

function showCard(html) {
  el('card').innerHTML = html;
  el('screen').hidden = false;
}

function hideScreen() {
  el('screen').hidden = true;
}

function showTitle() {
  state.mode = 'title';
  state.sceneIndex = 0;
  state.activeDiffs = chooseDiffs(SCENES[0], diffConfig().diffs);
  state.found = new Set();
  state.markers = [];
  paintScene();
  buildProgress();
  updateHud();
  const picker = Object.entries(DIFFICULTIES).map(([key, cfg]) => `
    <button type="button" data-diff="${key}" class="${state.difficulty === key ? 'selected' : ''}">
      ${cfg.label}
      <small>${cfg.diffs} differences · ${cfg.hints} hints</small>
    </button>`).join('');
  showCard(`
    <h2>Twinlight Conservatory</h2>
    <p class="lede">Six pairs of twin pictures hang in the conservatory.<br>Each twin hides quiet lies. Ring them all.</p>
    <ul class="rules">
      <li>Click a difference in <b>either</b> picture — both panels get ringed.</li>
      <li>Wrong taps burn seconds and break your streak multiplier.</li>
      <li>Hints close a ring on one unfound lie. The lens magnifies.</li>
      <li>Keyboard: arrows or WASD steer the reticle, Enter marks.</li>
    </ul>
    <h3>Choose your eye</h3>
    <div class="diff-picker">${picker}</div>
    <div class="row"><button class="primary" id="card-start" type="button">Begin the hunt</button></div>
    <p>Harbor Dawn → Alpine Cabin → Market Street → Observatory Garden → The Library Cat → Desert Express</p>
  `);
  el('card').querySelectorAll('[data-diff]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.difficulty = btn.dataset.diff;
      playClick();
      showTitle();
    });
  });
  el('card-start').addEventListener('click', () => { playClick(); startCampaign(); });
  setMessage('Two pictures, nearly twins. The differences are the game.');
}

function togglePause() {
  if (state.mode === 'playing') {
    state.mode = 'paused';
    el('btn-pause').textContent = 'Resume';
    showCard(`
      <h2>Paused</h2>
      <p class="lede">${scene().name} waits, ${remaining()} differences still hiding.</p>
      <div class="row">
        <button class="primary" id="card-resume" type="button">Resume</button>
        <button id="card-restart" type="button">Restart scene</button>
        <button id="card-quit" type="button">Title screen</button>
      </div>
    `);
    el('card-resume').addEventListener('click', togglePause);
    el('card-restart').addEventListener('click', () => {
      state.score -= state.sceneScore;
      el('btn-pause').textContent = 'Pause';
      startScene(state.sceneIndex);
    });
    el('card-quit').addEventListener('click', () => {
      el('btn-pause').textContent = 'Pause';
      showTitle();
    });
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
    el('btn-pause').textContent = 'Pause';
    hideScreen();
  }
  updateHud();
}

// ------------------------------------------------------------------ overlays
function drawOverlay(ctx, side, now) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  // hint pulse: shrinking ring on both panels
  if (state.hintPulse) {
    const age = now - state.hintPulse.born;
    if (age > 2600) state.hintPulse = null;
    else {
      const d = state.hintPulse.diff;
      const t = age / 2600;
      const radius = 150 - 105 * Math.min(1, t * 1.6);
      const alpha = age > 2100 ? 1 - (age - 2100) / 500 : 1;
      ctx.strokeStyle = `rgba(46,196,182,${0.9 * alpha})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -age / 28;
      ctx.beginPath();
      ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // found markers: animated ring + number badge on both panels
  for (const marker of state.markers) {
    const d = marker.diff;
    const age = now - marker.born;
    const grow = Math.min(1, age / 320);
    const ease = 1 - (1 - grow) * (1 - grow);
    const radius = (Math.max(d.r, 26) + 8) * (0.4 + 0.6 * ease) + Math.sin(Math.min(age, 600) / 90) * (age < 600 ? 2.5 : 0);
    ctx.strokeStyle = marker.missed ? 'rgba(244,236,217,0.75)' : '#e8c85a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(d.x, d.y, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ease);
    ctx.stroke();
    ctx.strokeStyle = marker.missed ? 'rgba(244,236,217,0.35)' : 'rgba(46,196,182,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(d.x, d.y, radius + 5, 0, Math.PI * 2);
    ctx.stroke();
    if (grow >= 1) {
      const bx = d.x + radius * 0.72;
      const by = d.y - radius * 0.72;
      ctx.fillStyle = marker.missed ? '#8a8fa8' : '#e8c85a';
      ctx.beginPath();
      ctx.arc(bx, by, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b2110';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(marker.n), bx, by + 0.5);
    }
  }
  // wrong-tap ripples (only on the tapped panel)
  state.ripples = state.ripples.filter((r) => now - r.born < 650);
  for (const r of state.ripples) {
    if (r.side !== side) continue;
    const age = (now - r.born) / 650;
    ctx.strokeStyle = `rgba(232,90,122,${1 - age})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(r.x, r.y, 8 + age * 30, 0, Math.PI * 2);
    ctx.stroke();
    const s = 9;
    ctx.beginPath();
    ctx.moveTo(r.x - s, r.y - s);
    ctx.lineTo(r.x + s, r.y + s);
    ctx.moveTo(r.x + s, r.y - s);
    ctx.lineTo(r.x - s, r.y + s);
    ctx.stroke();
  }
  // particles
  state.particles = state.particles.filter((p) => now - p.born < p.life);
  for (const p of state.particles) {
    if (p.side !== side) continue;
    const age = (now - p.born) / 1000;
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 190 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - (now - p.born) / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // keyboard reticle, mirrored on both panels
  if (state.reticle.visible && (state.mode === 'playing' || state.mode === 'paused')) {
    const { x, y } = state.reticle;
    ctx.strokeStyle = '#f4ecd9';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e8c85a';
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 10, y);
    ctx.moveTo(x + 10, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 10);
    ctx.moveTo(x, y + 10); ctx.lineTo(x, y + 26);
    ctx.stroke();
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.mode === 'playing') {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) playTick();
      updateHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHud();
      finishScene(false);
    }
  }
  drawOverlay(octxL, 'left', now);
  drawOverlay(octxR, 'right', now);
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ input
function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL_W,
    y: ((event.clientY - rect.top) / rect.height) * PANEL_H,
  };
}

function bindPanel(panelId, canvas, side) {
  const panel = el(panelId);
  panel.addEventListener('pointerdown', (event) => {
    const p = panelPoint(event, canvas);
    state.reticle.x = p.x;
    state.reticle.y = p.y;
    markAt(p.x, p.y, side);
  });
  panel.addEventListener('pointermove', (event) => {
    if (!state.lensOn) return;
    const p = panelPoint(event, canvas);
    moveLens(event.clientX, event.clientY, canvas, p);
  });
  panel.addEventListener('pointerleave', () => {
    el('lens').hidden = true;
  });
}

function moveLens(clientX, clientY, canvas, p) {
  const lens = el('lens');
  const lctx = el('lens-canvas').getContext('2d');
  const zoom = 2.1;
  const view = 220 / zoom;
  lctx.clearRect(0, 0, 220, 220);
  lctx.drawImage(canvas, p.x - view / 2, p.y - view / 2, view, view, 0, 0, 220, 220);
  lctx.strokeStyle = 'rgba(232,200,90,0.8)';
  lctx.lineWidth = 2;
  lctx.beginPath();
  lctx.moveTo(110, 92); lctx.lineTo(110, 128);
  lctx.moveTo(92, 110); lctx.lineTo(128, 110);
  lctx.stroke();
  lens.style.left = `${clientX - 110}px`;
  lens.style.top = `${clientY - 110}px`;
  lens.hidden = false;
}

bindPanel('panel-left', canvasL, 'left');
bindPanel('panel-right', canvasR, 'right');

el('btn-hint').addEventListener('click', useHint);
el('btn-pause').addEventListener('click', () => { unlockAudio(); togglePause(); });
el('btn-lens').addEventListener('click', () => {
  state.lensOn = !state.lensOn;
  el('btn-lens').setAttribute('aria-pressed', String(state.lensOn));
  if (!state.lensOn) el('lens').hidden = true;
  setMessage(state.lensOn ? 'Lens on — hover either picture to magnify it.' : 'Lens off.');
});
el('btn-sound').addEventListener('click', () => {
  unlockAudio();
  setMuted(!isMuted());
  el('btn-sound').setAttribute('aria-pressed', String(!isMuted()));
  el('btn-sound').textContent = isMuted() ? 'Muted' : 'Sound';
  if (!isMuted()) startMusic();
});

const KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

document.addEventListener('keydown', (event) => {
  const key = event.key;
  if (KEYS[key] && state.mode === 'playing') {
    event.preventDefault();
    const step = event.shiftKey ? 42 : 14;
    state.reticle.visible = true;
    state.reticle.x = Math.min(PANEL_W - 8, Math.max(8, state.reticle.x + KEYS[key][0] * step));
    state.reticle.y = Math.min(PANEL_H - 8, Math.max(8, state.reticle.y + KEYS[key][1] * step));
    return;
  }
  if ((key === 'Enter' || key === ' ') && state.mode === 'playing' && state.reticle.visible) {
    event.preventDefault();
    markAt(state.reticle.x, state.reticle.y, 'left');
  } else if (key === 'h' || key === 'H') useHint();
  else if (key === 'l' || key === 'L') el('btn-lens').click();
  else if (key === 'p' || key === 'P' || key === 'Escape') togglePause();
  else if ((key === 'r' || key === 'R') && (state.mode === 'playing' || state.mode === 'paused')) {
    state.score -= state.sceneScore;
    el('btn-pause').textContent = 'Pause';
    startScene(state.sceneIndex);
  }
});

// ------------------------------------------------------------------ screenshots
// ?shot=play|market|hint|clear stages a real mid-hunt state for the dossier:
// the same markAt() a player triggers, with the clock held for the frame.
function stageShot(name) {
  state.difficulty = 'sharp';
  state.score = 0;
  state.results = [];
  const sceneFor = { play: 0, cabin: 1, market: 2, hint: 3, clear: 4, desert: 5 };
  const index = sceneFor[name] ?? 0;
  for (let i = 0; i < index; i++) {
    state.results[i] = { name: SCENES[i].name, found: 10, total: 10, score: 2400, cleared: true };
  }
  state.score = index * 2400;
  startScene(index);
  const finds = { play: 3, market: 6, hint: 4, clear: 9 }[name] ?? 3;
  state.activeDiffs.slice(0, finds).forEach((d, i) => {
    state.markers.push({ diff: d, born: performance.now() - 900 - i * 60, n: i + 1 });
    state.found.add(d.id);
    state.foundOrder.push(d);
  });
  state.streak = finds;
  state.score += finds * 210;
  state.sceneScore = finds * 210;
  state.timeLeft = name === 'clear' ? 41 : 96;
  if (name === 'hint') {
    state.hintPulse = { diff: state.activeDiffs[finds], born: performance.now() - 900 };
    state.reticle = { x: 430, y: 300, visible: true };
    state.lensOn = true;
    el('btn-lens').setAttribute('aria-pressed', 'true');
  }
  if (name === 'clear') {
    setMessage('Found — the cat changed colour. +312 · 1 left.', 'good');
  } else {
    setMessage(`${state.foundOrder[state.foundOrder.length - 1].label} — ringed on both pictures. ${remaining()} left.`, 'good');
  }
  buildProgress();
  updateHud();
  // Hold the staged frame still for the camera.
  state.mode = 'paused';
  el('btn-pause').textContent = 'Resume';
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) stageShot(params.get('shot'));
else showTitle();
requestAnimationFrame(frame);

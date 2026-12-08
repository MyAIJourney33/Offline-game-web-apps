// Shared survivor-style engine. Each game folder passes a config with its
// own names, colors and drawings; the rules below are the same for all.
window.Survivor = function (cfg) {
  const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  let W = 0, H = 0;
  function resize() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  addEventListener('resize', resize); resize();

  let best = 0;
  try { best = +localStorage.getItem(cfg.key) || 0 } catch (e) {}

  // ---------- weapon and perk tables (index = level - 1) ----------
  const WD = {
    shot:   { count: [1, 1, 2, 2, 3], dmg: [12, 17, 17, 22, 28], cd: [.6, .55, .5, .45, .4], pierce: [1, 1, 2, 2, 3] },
    orbit:  { n: [2, 3, 3, 4, 5], dmg: [8, 9, 12, 14, 18], rad: [60, 65, 75, 82, 92] },
    pulse:  { dmg: [18, 24, 30, 38, 50], rad: [80, 90, 100, 115, 135], cd: [3, 2.8, 2.5, 2.2, 1.8] },
    strike: { k: [1, 2, 2, 3, 4], dmg: [25, 30, 40, 50, 65], cd: [1.6, 1.5, 1.3, 1.2, 1] }
  };
  const WDESC = {
    shot: ['Fires at the nearest enemy', '+40% damage', '+1 projectile, pierces 2', '+30% damage, faster', '+1 projectile, pierces 3'],
    orbit: ['2 blades circle you', '+1 blade', 'Bigger orbit, +damage', '+1 blade', '+1 blade, max damage'],
    pulse: ['Blast pushes nearby enemies back', 'Bigger, stronger blast', 'Bigger, faster blast', 'Bigger, faster blast', 'Huge blast every 1.8s'],
    strike: ['Zaps a random enemy', '+1 target', '+damage, faster', '+1 target', '+1 target, max damage']
  };
  const PD = {
    hp:    { name: 'Max health', desc: '+20 max health and heal 20' },
    spd:   { name: 'Move speed', desc: '+10% move speed' },
    dmg:   { name: 'Power', desc: '+15% damage to all weapons' },
    cd:    { name: 'Haste', desc: 'Weapons fire 8% faster' },
    mag:   { name: 'Magnet', desc: 'Pick up XP from 40% farther' },
    regen: { name: 'Regen', desc: 'Heal +1 health per second' }
  };
  const MAXW = 4, MAXL = 5, WIN = 600;

  let G;
  function newGame() {
    G = {
      t: 0, kills: 0, lvl: 1, xp: 0, paused: false, over: false,
      p: { x: 0, y: 0, r: 14, hp: 100, max: 100, face: 1 },
      w: { shot: 1 }, pk: {}, cd: { shot: 0, pulse: 0, strike: 0 },
      en: [], pr: [], gems: [], fx: [], spawn: 0, nextElite: 60, bosses: [300, 570], orbA: 0
    };
    $('over').classList.remove('show'); $('lvlup').classList.remove('show');
    hud();
  }
  const pl = k => G.pk[k] || 0;
  const dmgMul = () => 1 + .15 * pl('dmg');
  const cdMul = () => Math.pow(.92, pl('cd'));
  const need = l => Math.floor(3 + l * 3 + l * l * .4);

  // ---------- input: drag anywhere to steer, or arrow keys / WASD ----------
  const joy = { on: false, ox: 0, oy: 0, x: 0, y: 0 };
  const keys = {};
  cv.addEventListener('pointerdown', e => { joy.on = true; joy.ox = joy.x = e.clientX; joy.oy = joy.y = e.clientY; cv.setPointerCapture(e.pointerId) });
  cv.addEventListener('pointermove', e => { if (joy.on) { joy.x = e.clientX; joy.y = e.clientY } });
  const up = () => { joy.on = false };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', e => { keys[e.key.toLowerCase()] = 1 });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0 });
  function moveVec() {
    if (window.__svBot) return window.__svBot(G);
    let dx = 0, dy = 0;
    if (joy.on) { dx = joy.x - joy.ox; dy = joy.y - joy.oy; const m = Math.hypot(dx, dy); if (m < 6) return [0, 0]; const c = Math.min(m, 50) / 50; return [dx / m * c, dy / m * c] }
    if (keys.a || keys.arrowleft) dx--; if (keys.d || keys.arrowright) dx++;
    if (keys.w || keys.arrowup) dy--; if (keys.s || keys.arrowdown) dy++;
    const m = Math.hypot(dx, dy); return m ? [dx / m, dy / m] : [0, 0];
  }

  // ---------- spawning ----------
  function spawnEnemy(kind) {
    const [mx, my] = moveVec();
    let a = Math.random() * Math.PI * 2;
    if ((mx || my) && Math.random() < .5) a = Math.atan2(my, mx) + (Math.random() - .5) * 1.6; // spawn ahead of a running player
    const d = Math.max(W, H) / 2 + 60;
    const scale = 1 + G.t / 120;
    let base;
    if (kind === 'boss') base = cfg.boss;
    else { const pool = cfg.enemies.filter(e => G.t >= e.from); base = pool[Math.random() < .5 ? pool.length - 1 : Math.floor(Math.random() * pool.length)] }
    const e = { ...base, x: G.p.x + Math.cos(a) * d, y: G.p.y + Math.sin(a) * d, vx: 0, vy: 0, flash: 0, oh: 0 };
    e.hp = e.max = base.hp * scale; e.spd = base.spd * (1 + G.t / 1200);
    if (kind === 'elite') { e.r *= 1.8; e.hp = e.max = base.hp * scale * 15; e.elite = true; e.spd *= .8; e.xp *= 10 }
    if (kind === 'boss') { e.hp = e.max = base.hp * scale * (G.t > 400 ? 3 : 1); e.boss = true }
    G.en.push(e);
  }

  // ---------- level up ----------
  function choices() {
    const opts = [];
    for (const k in WD) {
      const l = G.w[k] || 0;
      if (l && l < MAXL) opts.push({ kind: 'w', k, l: l + 1 });
      if (!l && Object.keys(G.w).length < MAXW) opts.push({ kind: 'w', k, l: 1 });
    }
    for (const k in PD) if (pl(k) < MAXL) opts.push({ kind: 'p', k, l: pl(k) + 1 });
    for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]] }
    return opts.slice(0, 3);
  }
  function levelUp() {
    const ops = choices();
    if (!ops.length) { G.p.hp = G.p.max; return }
    G.paused = true;
    $('opts').innerHTML = ops.map((o, i) => {
      const nm = o.kind === 'w' ? cfg.weapons[o.k].name : PD[o.k].name;
      const ds = o.kind === 'w' ? WDESC[o.k][o.l - 1] : PD[o.k].desc;
      const tag = o.l === 1 && o.kind === 'w' ? 'New' : 'Level ' + o.l;
      return `<button data-i="${i}"><i style="background:${o.kind === 'w' ? cfg.weapons[o.k].col : '#8a94a6'}"></i><span><b>${nm}</b> <small>${tag}</small><br>${ds}</span></button>`;
    }).join('');
    $('opts').onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return;
      const o = ops[+b.dataset.i];
      if (o.kind === 'w') G.w[o.k] = o.l; else { G.pk[o.k] = o.l; if (o.k === 'hp') { G.p.max += 20; G.p.hp = Math.min(G.p.max, G.p.hp + 20) } }
      $('lvlup').classList.remove('show'); G.paused = false; joy.on = false; hud();
    };
    $('lvlup').classList.add('show');
  }

  // ---------- simulation ----------
  const hash = new Map(), CS = 48;
  const hk = (x, y) => (Math.floor(x / CS) * 73856093) ^ (Math.floor(y / CS) * 19349663);
  function near(x, y) { const out = []; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = hash.get(hk(x + i * CS, y + j * CS)); if (c) out.push(...c) } return out }
  function hit(e, d, kb, fromX, fromY) {
    e.hp -= d; e.flash = .1;
    if (kb) { const a = Math.atan2(e.y - fromY, e.x - fromX); e.vx += Math.cos(a) * kb; e.vy += Math.sin(a) * kb }
  }
  function kill(e) {
    G.kills++;
    G.gems.push({ x: e.x, y: e.y, v: e.xp, type: 'xp' });
    if (e.elite || e.boss) G.gems.push({ x: e.x + 12, y: e.y, type: 'chest' });
    else if (Math.random() < .012) G.gems.push({ x: e.x, y: e.y + 10, type: 'heal' });
    else if (Math.random() < .004) G.gems.push({ x: e.x, y: e.y + 10, type: 'mag' });
  }
  function step(dt) {
    if (G.paused || G.over) return;
    G.t += dt;
    const P = G.p;
    // move
    const [mx, my] = moveVec(), sp = 150 * (1 + .1 * pl('spd'));
    P.x += mx * sp * dt; P.y += my * sp * dt; if (mx) P.face = Math.sign(mx);
    P.hp = Math.min(P.max, P.hp + pl('regen') * dt);
    // spawn
    if (G.en.length < 250) { G.spawn += dt * (.5 + G.t / 40); while (G.spawn >= 1) { G.spawn--; spawnEnemy() } }
    if (G.t >= G.nextElite) { G.nextElite += 60; if (!G.bosses.some(b => Math.abs(b - G.t) < 30)) spawnEnemy('elite') }
    if (G.bosses.length && G.t >= G.bosses[0]) { G.bosses.shift(); spawnEnemy('boss'); flashMsg(cfg.boss.name + ' incoming!') }
    // enemies
    hash.clear();
    for (const e of G.en) { const k = hk(e.x, e.y); let c = hash.get(k); if (!c) hash.set(k, c = []); c.push(e) }
    for (const e of G.en) {
      const a = Math.atan2(P.y - e.y, P.x - e.x);
      let sx = 0, sy = 0;
      for (const o of near(e.x, e.y)) { if (o === e) continue; const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy), m = e.r + o.r; if (d > 0 && d < m) { sx += dx / d * (m - d); sy += dy / d * (m - d) } }
      e.x += (Math.cos(a) * e.spd + e.vx) * dt + sx * .3; e.y += (Math.sin(a) * e.spd + e.vy) * dt + sy * .3;
      e.vx *= .9; e.vy *= .9; e.flash -= dt;
      if (Math.hypot(P.x - e.x, P.y - e.y) < P.r + e.r) P.hp -= e.dmg * dt;
    }
    const dm = dmgMul(), cm = cdMul();
    // shot
    if (G.w.shot) {
      const l = G.w.shot - 1, S = WD.shot;
      G.cd.shot -= dt;
      if (G.cd.shot <= 0 && G.en.length) {
        G.cd.shot = S.cd[l] * cm;
        let tgt = null, bd = 1e9; for (const e of G.en) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d < bd) { bd = d; tgt = e } }
        if (bd < 500) {
          const a = Math.atan2(tgt.y - P.y, tgt.x - P.x), n = S.count[l];
          for (let i = 0; i < n; i++) { const aa = a + (i - (n - 1) / 2) * .15; G.pr.push({ x: P.x, y: P.y, vx: Math.cos(aa) * 420, vy: Math.sin(aa) * 420, d: S.dmg[l] * dm, pierce: S.pierce[l], life: 1.4, hitSet: new Set() }) }
        }
      }
    }
    for (const b of G.pr) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
      for (const e of near(b.x, b.y)) { if (b.pierce <= 0 || b.hitSet.has(e)) continue; if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + 5) { hit(e, b.d, 120, b.x - b.vx, b.y - b.vy); b.hitSet.add(e); b.pierce-- } }
    }
    G.pr = G.pr.filter(b => b.life > 0 && b.pierce > 0);
    // orbit
    G.orbA += dt * 3.2;
    if (G.w.orbit) {
      const l = G.w.orbit - 1, O = WD.orbit;
      for (let i = 0; i < O.n[l]; i++) {
        const a = G.orbA + i / O.n[l] * Math.PI * 2, bx = P.x + Math.cos(a) * O.rad[l], by = P.y + Math.sin(a) * O.rad[l];
        for (const e of near(bx, by)) if (G.t > e.oh && Math.hypot(e.x - bx, e.y - by) < e.r + 12) { hit(e, O.dmg[l] * dm, 160, P.x, P.y); e.oh = G.t + .4 }
      }
    }
    // pulse
    if (G.w.pulse) {
      const l = G.w.pulse - 1, U = WD.pulse;
      G.cd.pulse -= dt;
      if (G.cd.pulse <= 0) { G.cd.pulse = U.cd[l] * cm; G.fx.push({ type: 'ring', x: P.x, y: P.y, r: U.rad[l], t: 0 }); for (const e of G.en) if (Math.hypot(e.x - P.x, e.y - P.y) < U.rad[l] + e.r) hit(e, U.dmg[l] * dm, e.boss ? 60 : 420, P.x, P.y) }
    }
    // strike
    if (G.w.strike) {
      const l = G.w.strike - 1, K = WD.strike;
      G.cd.strike -= dt;
      if (G.cd.strike <= 0) {
        G.cd.strike = K.cd[l] * cm;
        const vis = G.en.filter(e => Math.abs(e.x - P.x) < W / 2 && Math.abs(e.y - P.y) < H / 2);
        for (let i = 0; i < K.k[l] && vis.length; i++) { const e = vis.splice(Math.floor(Math.random() * vis.length), 1)[0]; hit(e, K.dmg[l] * dm, 0); G.fx.push({ type: 'zap', x: e.x, y: e.y, t: 0 }) }
      }
    }
    // deaths
    const alive = [];
    for (const e of G.en) { if (e.hp <= 0) kill(e); else if (Math.hypot(e.x - P.x, e.y - P.y) < 1600) alive.push(e) }
    G.en = alive;
    // pickups
    const mag = 110 * (1 + .4 * pl('mag'));
    for (const g of G.gems) {
      const d = Math.hypot(P.x - g.x, P.y - g.y);
      if (g.pull || d < mag) { g.pull = true; const a = Math.atan2(P.y - g.y, P.x - g.x), v = Math.max(300, 600 - d); g.x += Math.cos(a) * v * dt; g.y += Math.sin(a) * v * dt }
      if (d < P.r + 8) {
        g.got = true;
        if (g.type === 'xp') G.xp += g.v;
        else if (g.type === 'heal') P.hp = Math.min(P.max, P.hp + 30);
        else if (g.type === 'mag') G.gems.forEach(o => { if (o.type === 'xp') o.pull = true });
        else if (g.type === 'chest') { G.xp += need(G.lvl) }
      }
    }
    G.gems = G.gems.filter(g => !g.got);
    if (G.gems.length > 600) G.gems.splice(0, G.gems.length - 600);
    G.fx.forEach(f => f.t += dt); G.fx = G.fx.filter(f => f.t < .35);
    if (G.xp >= need(G.lvl)) { G.xp -= need(G.lvl); G.lvl++; levelUp() }
    if (P.hp <= 0) end(false);
    else if (G.t >= WIN) end(true);
  }

  function end(won) {
    G.over = true;
    const t = Math.floor(G.t);
    if (t > best) { best = t; try { localStorage.setItem(cfg.key, best) } catch (e) {} }
    $('oTitle').textContent = won ? 'You survived!' : cfg.loseText;
    $('oText').textContent = `Time ${fmt(t)} · Level ${G.lvl} · ${G.kills.toLocaleString()} defeated · Best ${fmt(best)}`;
    $('over').classList.add('show');
  }
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  let msgT = 0;
  function flashMsg(m) { $('msg').textContent = m; $('msg').classList.add('show'); msgT = 2.5 }
  function hud() {
    $('xpf').style.width = Math.min(100, G.xp / need(G.lvl) * 100) + '%';
    $('lv').textContent = 'Lv ' + G.lvl;
    $('time').textContent = fmt(G.t) + ' / ' + fmt(WIN);
    $('kills').textContent = G.kills.toLocaleString() + ' defeated';
  }

  // ---------- drawing ----------
  function draw() {
    const P = G.p, cx = W / 2 - P.x, cy = H / 2 - P.y;
    ctx.fillStyle = cfg.bg; ctx.fillRect(0, 0, W, H);
    cfg.drawGround(ctx, cx, cy, W, H);
    ctx.save(); ctx.translate(cx, cy);
    for (const g of G.gems) cfg.drawGem(ctx, g);
    for (const e of G.en) cfg.drawEnemy(ctx, e, G.t);
    ctx.fillStyle = cfg.weapons.shot.col;
    for (const b of G.pr) { ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, 7); ctx.fill() }
    if (G.w.orbit) { const l = G.w.orbit - 1, O = WD.orbit; for (let i = 0; i < O.n[l]; i++) { const a = G.orbA + i / O.n[l] * Math.PI * 2; cfg.drawOrbit(ctx, P.x + Math.cos(a) * O.rad[l], P.y + Math.sin(a) * O.rad[l], a) } }
    for (const f of G.fx) {
      const k = f.t / .35;
      if (f.type === 'ring') { ctx.strokeStyle = cfg.weapons.pulse.col; ctx.globalAlpha = 1 - k; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (.4 + .6 * k), 0, 7); ctx.stroke() }
      else { ctx.strokeStyle = cfg.weapons.strike.col; ctx.globalAlpha = 1 - k; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.x + 6, f.y - 90); ctx.lineTo(f.x - 8, f.y - 45); ctx.lineTo(f.x + 6, f.y - 35); ctx.lineTo(f.x, f.y); ctx.stroke() }
      ctx.globalAlpha = 1;
    }
    cfg.drawPlayer(ctx, P, G.t);
    // health bar under the player
    ctx.fillStyle = '#0006'; ctx.fillRect(P.x - 20, P.y + P.r + 8, 40, 5);
    ctx.fillStyle = P.hp / P.max > .3 ? '#3ddc84' : '#ff5a5f'; ctx.fillRect(P.x - 20, P.y + P.r + 8, 40 * Math.max(0, P.hp / P.max), 5);
    ctx.restore();
    // boss bar
    const boss = G.en.find(e => e.boss);
    if (boss) { ctx.fillStyle = '#0007'; ctx.fillRect(20, H - 40, W - 40, 10); ctx.fillStyle = '#ff5a5f'; ctx.fillRect(20, H - 40, (W - 40) * boss.hp / boss.max, 10) }
    if (joy.on) { ctx.strokeStyle = '#fff6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 50, 0, 7); ctx.stroke(); const [mx, my] = moveVec(); ctx.fillStyle = '#fff8'; ctx.beginPath(); ctx.arc(joy.ox + mx * 50, joy.oy + my * 50, 20, 0, 7); ctx.fill() }
  }

  // ---------- loop ----------
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    step(dt); draw(); hud();
    if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('msg').classList.remove('show') }
    requestAnimationFrame(loop);
  }
  $('pause').addEventListener('click', () => { if (G.over || $('lvlup').classList.contains('show')) return; G.paused = !G.paused; $('pause').textContent = G.paused ? 'Resume' : 'Pause' });
  $('again').addEventListener('click', newGame);
  document.addEventListener('visibilitychange', () => { if (document.hidden && !G.over && !$('lvlup').classList.contains('show')) { G.paused = true; $('pause').textContent = 'Resume' } });
  newGame();
  requestAnimationFrame(loop);
  window.__sv = { step, get G() { return G }, newGame };
};

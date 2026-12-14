// kukla.js : the puppet cast of the money-story style, painted with Canvas 2D.
// The language (measured in olcumler/README.md): round big head, thick dark outline, dot eyes, thin arms and legs,
// smooth tweened motion (no on-twos). Our own proportions: head = 38 % of the height, an egg torso, line arms with stick fingers,
// identity from three signs (hat, collar, hair/beard). Period costume is a spec, not a new drawing.
//
//   drawKukla(g, spec, pose, x, y, R)   paints one figure, feet centre at (x, y), head radius R px
//   kuklaCard(parent, spec, opts)       a card in the 3D world that repaints itself when the pose changes
//   talk(t, a, b, seed)                 mouth opening 0..1 while a line plays (no lip sync, just life)
//   blink(t, seed)                      0..1 eyelid, a blink every ~3 s
//
// Units below are head radii (R). Figure: feet y = 0, egg torso -1.15 .. -3.55 (trouser band at its bottom fifth), arm roots
// y = -2.45, head centre y = -4.05. Arms and legs are thin black lines, no ears, no nose (v5, after the reference check).


const OUT = '#1b1411';
const OW = .075;                          // outline width in R
const LW = .09;                    // arm / leg line width in R (the reference: about twice its outline)
// tiny stick fingers at the end of an arm line: three short strokes fanned along the arm direction ang
function fingers(g, H, ang, side = 1, { n = 3, len = .2, spread = .5, w = LW * .75 } = {}) {
  g.save(); g.translate(H[0], H[1]); g.rotate(ang); g.lineCap = 'round'; g.strokeStyle = OUT; g.lineWidth = w;
  for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * spread * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * len, Math.sin(a) * len); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- cast presets (period + modern)
const CAST = {
  // 1637, Haarlem: the seller. Tall black capotain hat, white ruff, curled moustache, goatee, sly brows
  satici: { skin: '#f1dfcc', hair: { style: 'long', col: '#3a2618' }, hat: { style: 'capotain', col: '#221c20', band: '#8a6a3a' }, collar: 'ruff',
    coat: '#2c2530', trim: '#b8934a', pants: '#2a2228', shoes: '#18120f', moustache: '#3a2618', beard: 'goatee', brows: 'sly' },
  // 1637: the eager buyer. Wide brim hat with a plume, flat lace collar, round red cheeks, ochre doublet
  alici: { skin: '#f8ebdf', hair: { style: 'curly', col: '#7a4a28' }, hat: { style: 'wide', col: '#4a3428', plume: '#e8d9b8' }, collar: 'flat',
    coat: '#8a5a2a', trim: '#e0c890', pants: '#4a3a30', shoes: '#1d1611', cheeks: .18, brows: 'up' },
  // 1637: tavern keeper / waiter. Bald, apron, no hat
  garson: { skin: '#f0d6bc', hair: { style: 'fringe', col: '#5a4232' }, hat: null, collar: 'shirt', coat: '#e6dcc8', apron: '#cbbd9e',
    pants: '#3a3028', shoes: '#1d1611', moustache: '#5a4232', brows: 'flat' },
  // 1637: the auctioneer. Black, ruff, grey beard, skullcap
  muzayedeci: { skin: '#f8f2ea', hair: { style: 'short', col: '#9a948c' }, hat: { style: 'skullcap', col: '#1c181c' }, collar: 'ruff',
    coat: '#1f1b22', trim: '#6a5a4a', pants: '#1f1b22', shoes: '#141010', beard: 'full', beardCol: '#a49c92', brows: 'flat' },
  // 2026: the investor. Navy suit, open collar, short side-parted hair, round glasses
  yatirimci: { skin: '#f6e8da', hair: { style: 'side', col: '#2a2220' }, hat: null, collar: 'shirt', coat: '#26324a', shirt: '#e8eef4',
    pants: '#222a3c', shoes: '#141218', glasses: true, brows: 'flat' },
};
// crowd extras: vary a preset with a seed (coat, hat, hair colours; collars stay in period)
function extra(seed, period = 1637) {
  let s = seed * 9301 + 49297; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const coats = period === 1637 ? ['#3a2a2e', '#5a3a28', '#2e3a32', '#4a3020', '#30283a', '#6a4a2a', '#283040'] : ['#26324a', '#3a3a40', '#4a3a30', '#2a3a3a'];
  const skins = ['#f7efe6', '#f9e8d8', '#f3dcc6', '#ead0b4', '#d4a984', '#a9785a'];   // mostly cream / near white like the reference, a few warmer
  const hairs = ['#3a2618', '#7a4a28', '#1e1612', '#9a948c', '#5a3a22', '#b07a40'];
  const hats = period === 1637 ? [{ style: 'capotain', col: '#221c20', band: '#6a5a3a' }, { style: 'wide', col: '#3a2a22', plume: null }, null, { style: 'wide', col: '#2a2228', plume: '#c84a3a' }] : [null];
  const pick = a => a[Math.floor(r() * a.length)];
  return { skin: pick(skins), hair: { style: pick(['long', 'curly', 'short', 'fringe']), col: pick(hairs) }, hat: pick(hats),
    collar: period === 1637 ? pick(['ruff', 'flat', 'flat']) : 'shirt', coat: pick(coats), trim: '#b8934a', pants: '#2a2228', shoes: '#18120f',
    moustache: r() < .4 ? pick(hairs) : null, beard: r() < .25 ? 'goatee' : null, brows: 'flat', cheeks: r() * .12 };
}

// ---------------------------------------------------------------- life helpers
function talk(t, a, b, seed = 1) {
  if (t < a || t > b) return 0;
  const k = Math.min(1, (t - a) / .06, (b - t) / .08);
  const v = .55 + .45 * Math.sin(t * 17.3 + seed) * Math.sin(t * 7.1 + seed * 2.3);
  return Math.max(0, Math.min(1, Math.abs(v))) * k;
}
function blink(t, seed = 1) {
  const per = 2.6 + (seed % 5) * .37, ph = ((t + seed * .71) % per);
  return ph < .12 ? Math.sin(ph / .12 * Math.PI) : 0;
}
// two-bone arm: shoulder S, hand target T (both in R units), lengths a, b; bend +1 elbow out/down, -1 the other way
function armTo(S, T, a = .85, b = .8, bend = 1) {
  let dx = T[0] - S[0], dy = T[1] - S[1], d = Math.hypot(dx, dy);
  const maxd = a + b - .001; if (d > maxd) { dx *= maxd / d; dy *= maxd / d; d = maxd; }
  const ca = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)));
  const base = Math.atan2(dy, dx), ang = base + bend * Math.acos(ca);
  const E = [S[0] + Math.cos(ang) * a, S[1] + Math.sin(ang) * a];
  return { E, H: [S[0] + dx, S[1] + dy] };
}

// ---------------------------------------------------------------- painting
const shade = (c, k) => { const n = parseInt(c.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function outlined(g, fill, R, w = OW) { g.fillStyle = fill; g.fill(); g.lineWidth = w * R; g.strokeStyle = OUT; g.stroke(); }
function limb(g, pts, col, R, w = .17) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p);
  g.strokeStyle = OUT; g.lineWidth = (w + OW * 2) * R; g.stroke();
  g.strokeStyle = col; g.lineWidth = w * R; g.stroke();
}
// the skin under a coloured light: multiply toward the light colour by light.k * light.wash (default .55)
function washSkin(hex, light) {
  if (!light || !light.k || !light.col) return hex;
  const k = Math.min(1, light.k) * (light.wash ?? .55), c = light.col.split(',').map(Number), n = parseInt(hex.slice(1), 16);
  const v = [n >> 16, (n >> 8) & 255, n & 255].map((x, i) => Math.round(x * (1 - k) + x * c[i] / 255 * k));
  return '#' + v.map(x => x.toString(16).padStart(2, '0')).join('');
}
function humanHand(g,H,ang,side,skin){
  g.save(); g.translate(H[0],H[1]); g.rotate(ang);
  const f=(x,y,a,l,w)=>{g.save();g.translate(x,y);g.rotate(a);g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(l,0);g.strokeStyle=OUT;g.lineWidth=w+.09;g.stroke();g.strokeStyle=skin;g.lineWidth=w;g.stroke();g.restore();};
  f(-.02,-side*.14,-side*.95,.2,.1);
  [-.15,-.05,.05,.15].forEach((y,i)=>f(.08,y,y*.8,[.19,.23,.22,.17][i],.085));
  g.beginPath(); g.ellipse(.02,0,.2,.19,0,0,7); g.fillStyle=skin; g.fill();
  g.restore();
}
function disc(g, x, y, r, fill, R) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); outlined(g, fill, R); }

// light: { side: -1 left / +1 right / 0 top, col: 'r,g,b', k: 0..1 }  a coloured rim on the lit side (candle, screen, chip)
function rim(g, light, cx, cy, r, R) {
  if (!light || !light.k) return;
  const lx = cx + (light.side ?? 0) * r * 1.3, ly = cy - (light.side ? .2 : 1.2) * r + (light.low ? r * 1.6 : 0);
  const gr = g.createRadialGradient(lx, ly, r * .2, lx, ly, r * 1.9);
  gr.addColorStop(0, `rgba(${light.col},${.32 * light.k})`); gr.addColorStop(.55, `rgba(${light.col},${.1 * light.k})`); gr.addColorStop(1, `rgba(${light.col},0)`);
  g.save(); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6); g.restore();
}

function drawKukla(g, spec, pose = {}, x = 0, y = 0, R = 100) {
  const P = pose, S = spec;
  g.save(); g.translate(x, y); g.scale(R, R); R = 1;      // from here on, units = R
  const lean = P.lean ?? 0; g.rotate(lean);
  const sit = !!P.sit, hipY = sit ? -1.05 : -1.3, top = -2.95 + (sit ? .25 : 0), dy = sit ? .25 : 0;
  const bob = P.bob ?? 0; g.translate(0, bob);
  const lightCol = P.light;
  const skin = washSkin(S.skin, lightCol);   // pale faces take the colour of the scene light (candle-lit faces read warm, like the reference)

  // Body language of the reference (checked on Paper Billions frames, 2026-12-04): the torso is an upright EGG (narrow top
  // hidden under the head, round wide bottom), the lower band of the egg is the trousers, and arms and legs are single thin
  // black lines (no sleeves, no shoes) that end in tiny stick fingers. The head sits on the egg with no neck.
  const bw = (S.bodyW ?? 1);
  const eT = -3.55 + dy, eB = -1.15 + dy, eH = eB - eT, ew = .92 * bw;   // egg top (under the head), bottom, height, half width
  const hipY2 = eB - .2 * eH;                                             // top of the trouser band
  // legs: two black lines from under the egg to the ground
  if (!P.noLegs) {
    const ph = P.walk;            // walk phase (radians) or undefined
    g.lineCap = 'round'; g.strokeStyle = OUT; g.lineWidth = LW;
    for (const s of [-1, 1]) {
      const sw = ph != null ? Math.sin(ph + (s > 0 ? Math.PI : 0)) * .28 : 0;
      const root = [s * .34 * bw, eB - .12];
      const foot = sit ? [s * .4, -.06] : [s * .34 + sw, -.06];
      const knee = sit ? [s * .44, (root[1] + foot[1]) / 2] : [s * .33 + sw * .5, (root[1] + foot[1]) / 2];
      const hipW=[root[0]*.9,root[1]-.15], ft=[foot[0]*1.08,-.2];
      limb(g,[hipW,knee,ft],S.pants??'#2a2228',1,.34);
      g.beginPath(); g.ellipse(ft[0]+s*.13,-.1,.34,.17,0,0,7); outlined(g,S.shoes??'#18120f',1);
    }
  }
  // the egg
  const coatPath = () => {
    g.beginPath(); g.moveTo(0, eT);
    g.bezierCurveTo(.58 * ew, eT, ew, eT + .24 * eH, ew, eT + .6 * eH);
    g.bezierCurveTo(ew, eT + .9 * eH, .62 * ew, eB, 0, eB);
    g.bezierCurveTo(-.62 * ew, eB, -ew, eT + .9 * eH, -ew, eT + .6 * eH);
    g.bezierCurveTo(-ew, eT + .24 * eH, -.58 * ew, eT, 0, eT);
    g.closePath();
  };
  coatPath();
  const cg = g.createLinearGradient(-1, eT, .8, eB); cg.addColorStop(0, shade(S.coat, 1.18)); cg.addColorStop(.6, S.coat); cg.addColorStop(1, shade(S.coat, .78));
  g.fillStyle = cg; g.fill();
  // trouser band (clipped to the egg), apron, rim light, then the outline on top
  g.save(); coatPath(); g.clip();
  if (S.pants) { g.fillStyle = shade(S.pants, 1); g.fillRect(-1.2, hipY2, 2.4, eH); g.strokeStyle = OUT; g.lineWidth = .045; g.beginPath(); g.moveTo(-1.2, hipY2); g.lineTo(1.2, hipY2); g.stroke(); }
  if (S.apron) { g.beginPath(); g.moveTo(-.55, top + .85); g.lineTo(.55, top + .85); g.lineTo(.72, eB + .05); g.lineTo(-.72, eB + .05); g.closePath(); g.fillStyle = S.apron; g.fill(); g.lineWidth = .05; g.strokeStyle = OUT; g.stroke(); }
  g.restore();
  coatPath(); rim(g, lightCol, 0, (eT + eB) / 2, 1.1, 1);
  coatPath(); g.lineWidth = OW; g.strokeStyle = OUT; g.stroke();
  // shirt V / buttons / trim
  if (S.collar === 'shirt' && S.shirt) {
    g.beginPath(); g.moveTo(-.3, top + .02); g.lineTo(0, top + .75); g.lineTo(.3, top + .02); g.closePath(); outlined(g, S.shirt, 1, .05);
  }
  if (S.trim && S.collar !== 'shirt') {
    g.strokeStyle = S.trim; g.lineWidth = .07; g.beginPath(); g.moveTo(0, top + .35); g.lineTo(0, hipY2 - .08); g.stroke();
    g.fillStyle = S.trim; for (let i = 0; i < 4; i++) { const by = top + .55 + i * .32; if (by < hipY2 - .1) { g.beginPath(); g.arc(.11, by, .045, 0, 7); g.fill(); } }
  }

  // arms: one thin black line each, from the side of the egg to the hand, bent softly toward the elbow the pose asks for.
  // Hand targets keep the old two-bone reach (shoulder at +-.68, top + .2) so every authored pose and prop lands where it did.
  const shL = [-.68 * bw, top + .2], shR = [.68 * bw, top + .2];
  const hL = P.handL ?? [-.95 * bw, hipY + .1], hR = P.handR ?? [.95 * bw, hipY + .1];
  const drawArm = (sh, hand, side, prop) => {
    const { E, H } = armTo(sh, hand, .85, .8, side * (P.bend ?? 1) * (hand[1] < sh[1] ? -1 : 1));
    const root = [side * .74 * bw, top + .5];
    const mid = [(root[0] + H[0]) / 2, (root[1] + H[1]) / 2];
    const C = [mid[0] + (E[0] - mid[0]) * 1.15, mid[1] + (E[1] - mid[1]) * 1.15];
    const ang=Math.atan2(H[1]-C[1],H[0]-C[0]);
    const W=[H[0]-Math.cos(ang)*.16,H[1]-Math.sin(ang)*.16];
    g.lineCap='round'; g.lineJoin='round';
    const arm=()=>{g.beginPath(); g.moveTo(...root); g.quadraticCurveTo(...C,...W);};
    arm(); g.strokeStyle=OUT; g.lineWidth=.36+OW*1.6; g.stroke();
    arm(); g.strokeStyle=shade(S.coat,1.08); g.lineWidth=.36; g.stroke();
    humanHand(g,H,ang,side,washSkin(S.skin,lightCol));
    if (prop) prop(g, H[0], H[1]);
  };
  const upL = P.frontL ?? (hL[1] < top - .3), upR = P.frontR ?? (hR[1] < top - .3);
  if (!upL) drawArm(shL, hL, -1, P.holdL); if (!upR) drawArm(shR, hR, 1, P.holdR);

  // head group (tilt around the neck)
  g.save(); g.translate(0, top - .1); g.rotate(P.tilt ?? 0); g.translate(0, -(top - .1));
  const hx = 0, hy = -4.05 + dy;
  const H = S.hair || {};
  // hair behind the head (long / curly)
  if (H.style === 'long' || H.style === 'curly') {
    g.beginPath();
    if (H.style === 'long') { g.moveTo(-1.02, hy - .2); g.quadraticCurveTo(-1.25, hy + .9, -.85, hy + 1.15); g.lineTo(.85, hy + 1.15); g.quadraticCurveTo(1.25, hy + .9, 1.02, hy - .2); }
    else for (let i = 0; i <= 14; i++) { const a = Math.PI * (1.05 - i / 14 * 1.1), rr = 1.12 + (i % 2) * .12; g.lineTo(Math.cos(a) * rr, hy + .25 + Math.sin(a) * -1 * rr * .95 + (i % 2) * .05); }
    g.closePath(); outlined(g, H.col, 1);
  }
  // collar under the chin
  if (S.collar === 'ruff') {
    const n = 22;
    g.beginPath();
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = (i % 2 ? .78 : .9); g.lineTo(Math.cos(a) * .95 * rr / .9, top - .08 + Math.sin(a) * .3 * rr / .9); }
    g.closePath(); outlined(g, '#f6f2ea', 1, .055);
    g.strokeStyle = 'rgba(27,20,17,.35)'; g.lineWidth = .03;
    for (let i = 0; i < n; i += 2) { const a = i / n * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * .3, top - .08 + Math.sin(a) * .1); g.lineTo(Math.cos(a) * .8, top - .08 + Math.sin(a) * .26); g.stroke(); }
  } else if (S.collar === 'flat') {
    g.beginPath(); g.moveTo(-.85, top - .05); g.quadraticCurveTo(0, top - .25, .85, top - .05); g.quadraticCurveTo(.7, top + .45, 0, top + .5); g.quadraticCurveTo(-.7, top + .45, -.85, top - .05);
    outlined(g, '#f2ede2', 1, .05);
    g.strokeStyle = 'rgba(27,20,17,.25)'; g.lineWidth = .025; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * .2, top + .05); g.lineTo(i * .17, top + .38); g.stroke(); }
  }
  // head (no ears: the reference draws none)
  g.beginPath(); g.arc(hx, hy, 1, 0, Math.PI * 2);
  const sg = g.createRadialGradient(hx - .35, hy - .45, .1, hx, hy, 1.05); sg.addColorStop(0, shade(skin, 1.03)); sg.addColorStop(.7, skin); sg.addColorStop(1, shade(skin, .84));
  outlined(g, sg, 1);
  g.beginPath(); g.arc(hx, hy, 1, 0, Math.PI * 2); rim(g, lightCol, hx, hy, 1, 1);
  // cheeks
  if (S.cheeks) { g.fillStyle = `rgba(230,110,90,${S.cheeks})`; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(hx + s * .55, hy + .3, .2, .13, 0, 0, 7); g.fill(); } }
  // eyes
  const lk = P.look ?? [0, 0], bl = Math.max(P.blink ?? 0, P.closed ?? 0);
  for (const s of [-1, 1]) {
    const ex = hx + s * .34 + lk[0] * .1, ey = hy - .05 + lk[1] * .08;
    if (P.eyes === 'happy') { g.strokeStyle = OUT; g.lineWidth = .075; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - .11, ey + .04); g.quadraticCurveTo(ex, ey - .1, ex + .11, ey + .04); g.stroke(); }
    else if (bl > .6) { g.strokeStyle = OUT; g.lineWidth = .07; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - .1, ey + .02); g.quadraticCurveTo(ex, ey + .06, ex + .1, ey + .02); g.stroke(); }
    else {
      g.fillStyle = OUT; g.beginPath(); g.ellipse(ex, ey, .085, .125 * (1 - bl * .8) * (P.wide ? 1.25 : 1), 0, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex - .025, ey - .045, .028, 0, 7); g.fill();
    }
  }
  // two short lines beside each eye, on both sides (the reference draws them on every face), a darker skin tone
  g.strokeStyle = shade(skin, .74); g.lineWidth = .03; g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const cx = hx + s * .53, cy = hy - .05;
    g.beginPath(); g.moveTo(cx, cy - .035); g.lineTo(cx + s * .13, cy - .085); g.moveTo(cx, cy + .045); g.lineTo(cx + s * .13, cy + .08); g.stroke();
  }
  // brows: ONE shape for everybody (the reference: a thin arc above each eye, only the colour changes with the hair).
  // P.brow -1 (cross: inner ends drop) .. +1 (raised) moves them; no per-character brow styles.
  const br = P.brow ?? 0;
  g.strokeStyle = H.col && H.style !== 'bald' ? shade(H.col, .7) : OUT; g.lineWidth = .065; g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const bx = hx + s * .34, by = hy - .36 - br * .08, inn = Math.max(0, -br) * .09, out = Math.max(0, br) * .03;
    g.beginPath(); g.moveTo(bx - s * .15, by + .03 + inn); g.quadraticCurveTo(bx, by - .07 - out, bx + s * .15, by + .03); g.stroke();
  }
  // nose
  if (S.nose) { g.strokeStyle = shade(S.skin, .7); g.lineWidth = .06; g.beginPath(); g.arc(hx + .02, hy + .14, .09, -.3, Math.PI * .75); g.stroke(); }   // the reference draws no nose
  // mouth: P.mouth 0..1 open, P.smile -1..1
  const mo = P.mouth ?? 0, sm = P.smile ?? .35, my = hy + .46;
  if (mo < .08) {
    g.strokeStyle = OUT; g.lineWidth = .07; g.lineCap = 'round';
    g.beginPath(); g.moveTo(hx - .22, my - sm * .06); g.quadraticCurveTo(hx, my + sm * .14, hx + .22, my - sm * .06); g.stroke();
  } else {
    const mw = .2 + mo * .08 + Math.max(0, sm) * .06, mh = .07 + mo * .2;
    g.beginPath(); g.moveTo(hx - mw, my - sm * .05); g.quadraticCurveTo(hx, my - mh * .25, hx + mw, my - sm * .05);
    g.quadraticCurveTo(hx + mw * .7, my + mh * 1.2, hx, my + mh * 1.25); g.quadraticCurveTo(hx - mw * .7, my + mh * 1.2, hx - mw, my - sm * .05);
    g.closePath(); g.fillStyle = '#5a1e1c'; g.fill();
    g.save(); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(hx - mw, my - mh * .4, mw * 2, mh * .38); g.fillStyle = '#d0605a'; g.beginPath(); g.ellipse(hx, my + mh * 1.1, mw * .55, mh * .5, 0, 0, 7); g.fill(); g.restore();
    g.strokeStyle = OUT; g.lineWidth = .06; g.stroke();
  }
  // moustache + beard
  if (S.moustache) {
    g.beginPath(); g.moveTo(hx, my - .1);
    g.bezierCurveTo(hx - .15, my - .2, hx - .32, my - .1, hx - .42, my - .2 + .02); g.bezierCurveTo(hx - .3, my + .02, hx - .12, my - .02, hx, my - .06);
    g.bezierCurveTo(hx + .12, my - .02, hx + .3, my + .02, hx + .42, my - .18); g.bezierCurveTo(hx + .32, my - .1, hx + .15, my - .2, hx, my - .1);
    outlined(g, S.moustache, 1, .04);
  }
  if (S.beard === 'goatee') { g.beginPath(); g.moveTo(hx - .1, my + .22); g.quadraticCurveTo(hx, my + .62, hx + .1, my + .22); g.closePath(); outlined(g, S.moustache ?? H.col, 1, .04); }
  if (S.beard === 'full') {
    g.beginPath(); g.moveTo(hx - .92, hy + .15); g.quadraticCurveTo(hx - .8, hy + 1.25, hx, hy + 1.3); g.quadraticCurveTo(hx + .8, hy + 1.25, hx + .92, hy + .15);
    g.quadraticCurveTo(hx + .5, hy + .7, hx + .25, my + .08); g.quadraticCurveTo(hx, my + .25, hx - .25, my + .08); g.quadraticCurveTo(hx - .5, hy + .7, hx - .92, hy + .15);
    outlined(g, S.beardCol ?? H.col, 1, .05);
  }
  // glasses
  if (S.glasses) {
    g.strokeStyle = OUT; g.lineWidth = .06; for (const s of [-1, 1]) { g.beginPath(); g.arc(hx + s * .34, hy - .04, .2, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(hx - .14, hy - .06); g.lineTo(hx + .14, hy - .06); g.stroke();
  }
  // hair on top
  if (H.style === 'short' || H.style === 'side' || H.style === 'fringe') {
    g.beginPath();
    if (H.style === 'side') { g.moveTo(-1.0, hy - .05); g.quadraticCurveTo(-1.05, hy - 1.05, -.1, hy - 1.1); g.quadraticCurveTo(.9, hy - 1.1, 1.02, hy - .1); g.quadraticCurveTo(.7, hy - .62, .15, hy - .68); g.quadraticCurveTo(-.5, hy - .62, -1.0, hy - .05); }
    else if (H.style === 'fringe') { g.moveTo(-1.0, hy + .05); g.quadraticCurveTo(-1.08, hy - .55, -.75, hy - .55); g.lineTo(-.7, hy - .25); g.quadraticCurveTo(-.95, hy - .1, -1.0, hy + .05); g.moveTo(1.0, hy + .05); g.quadraticCurveTo(1.08, hy - .55, .75, hy - .55); g.lineTo(.7, hy - .25); g.quadraticCurveTo(.95, hy - .1, 1.0, hy + .05); }
    else { g.moveTo(-.98, hy - .15); g.quadraticCurveTo(-.9, hy - 1.08, 0, hy - 1.08); g.quadraticCurveTo(.9, hy - 1.08, .98, hy - .15); g.quadraticCurveTo(.6, hy - .7, 0, hy - .72); g.quadraticCurveTo(-.6, hy - .7, -.98, hy - .15); }
    outlined(g, H.col, 1, .06);
  }
  if ((H.style === 'long' || H.style === 'curly') && !S.hat) {
    g.beginPath(); g.moveTo(-1.0, hy - .05); g.quadraticCurveTo(-.95, hy - 1.12, 0, hy - 1.12); g.quadraticCurveTo(.95, hy - 1.12, 1.0, hy - .05); g.quadraticCurveTo(.5, hy - .6, 0, hy - .55); g.quadraticCurveTo(-.5, hy - .6, -1.0, hy - .05);
    outlined(g, H.col, 1, .06);
  }
  // hats
  const T = S.hat;
  if (T) {
    if (T.style === 'capotain') {
      g.beginPath(); g.moveTo(-.62, hy - .78); g.lineTo(-.48, hy - 2.0); g.quadraticCurveTo(0, hy - 2.12, .48, hy - 2.0); g.lineTo(.62, hy - .78); g.closePath(); outlined(g, T.col, 1);
      g.fillStyle = T.band; g.beginPath(); g.moveTo(-.61, hy - .82); g.lineTo(-.585, hy - 1.05); g.lineTo(.585, hy - 1.05); g.lineTo(.61, hy - .82); g.closePath(); g.fill();
      g.fillStyle = '#d8c070'; g.fillRect(-.1, hy - 1.02, .2, .18);
      g.beginPath(); g.ellipse(0, hy - .78, 1.42, .3, 0, 0, Math.PI * 2); outlined(g, T.col, 1);
    } else if (T.style === 'wide') {
      g.beginPath(); g.ellipse(0, hy - .8, 1.7, .36, -.06, 0, Math.PI * 2); outlined(g, T.col, 1);
      g.beginPath(); g.moveTo(-.72, hy - .86); g.quadraticCurveTo(-.7, hy - 1.75, 0, hy - 1.72); g.quadraticCurveTo(.7, hy - 1.75, .72, hy - .86); g.closePath(); outlined(g, shade(T.col, 1.1), 1);
      if (T.plume) { g.beginPath(); g.moveTo(.4, hy - 1.2); g.bezierCurveTo(1.0, hy - 2.1, 1.7, hy - 1.8, 1.85, hy - 1.15); g.bezierCurveTo(1.4, hy - 1.5, .9, hy - 1.45, .5, hy - 1.0); g.closePath(); outlined(g, T.plume, 1, .05); }
    } else if (T.style === 'skullcap') {
      g.beginPath(); g.arc(0, hy - .3, .78, Math.PI * 1.08, Math.PI * 1.92); g.closePath(); outlined(g, T.col, 1, .06);
    }
  }
  g.restore();   // head group
  if (upL) drawArm(shL, hL, -1, P.holdL); if (upR) drawArm(shR, hR, 1, P.holdR);
  g.restore();
}

// a figure as a card in the 3D world. pos = feet position. h = card height in world units (head radius = h / 7.2)
//   const k = kuklaCard(group, CAST.satici, { h: 1.8, pos: [0, 0, 0], order: 20 }); k.setPose({ mouth: .5 }, t)
function kuklaCard(parent, spec, opts = {}) {
  const h = opts.h ?? 1.8, w = h * (opts.wide ?? .95), px = opts.px ?? 300;   // .95: a prop held out at arm's length must not hit the card edge (v4 clipped the contract at 24 s)
  const R = h * px / 7.2;
  let last = '';
  const paint = (g, W, H, pose) => drawKukla(g, spec, pose || {}, W / 2, H - R * .35, R);
  const m = card(parent, w, h, paint, { px, order: opts.order ?? 20, alphaTest: .5, pos: [0, 0, 0] });
  m.position.set(opts.pos?.[0] ?? 0, (opts.pos?.[1] ?? 0) + h / 2 - .35 * h / 7.2, opts.pos?.[2] ?? 0);
  if (opts.rot) m.rotation.set(...opts.rot);
  m.userData.setPose = (pose) => {
    const key = JSON.stringify(pose, (k, v) => typeof v === 'function' ? (v.key || 'f') : typeof v === 'number' ? Math.round(v * 200) / 200 : v);
    if (key === last) return; last = key; m.userData.paint.redraw(pose);
  };
  m.setPose = m.userData.setPose;
  return m;
}

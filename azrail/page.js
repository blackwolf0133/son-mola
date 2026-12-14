()=>{// kukla.js : the puppet cast of the money-story style, painted with Canvas 2D.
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

window.c=document.createElement('canvas');c.width=1080;c.height=1920;window.g=c.getContext('2d');
let s=7;const r=()=>((s=(s*9301+49297)%233280)/233280);
const poly=(p,f,w=5)=>{g.beginPath();g.moveTo(...p[0]);p.slice(1).forEach(q=>g.lineTo(...q));g.closePath();g.fillStyle=f;g.fill();if(w){g.lineWidth=w;g.strokeStyle=OUT;g.lineJoin='round';g.stroke()}};
const ell=(x,y,a,b,f,w=5,rot=0)=>{g.beginPath();g.ellipse(x,y,a,b,rot,0,7);g.fillStyle=f;g.fill();if(w){g.lineWidth=w;g.strokeStyle=OUT;g.stroke()}};
const glow=(x,y,R,rgb,a)=>{const q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2)};
let q=g.createLinearGradient(0,0,0,820);q.addColorStop(0,'#1d2a38');q.addColorStop(1,'#8b9c9f');g.fillStyle=q;g.fillRect(0,0,1080,820);
q=g.createLinearGradient(0,780,0,1920);q.addColorStop(0,'#6f7562');q.addColorStop(1,'#2b2c24');g.fillStyle=q;g.fillRect(0,780,1080,1140);
glow(800,700,520,'255,215,150',.35);
function stone(x,y,h){const w=h*.68;g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x-w/2,y-h*.65);g.arc(x,y-h*.65,w/2,Math.PI,0);g.lineTo(x+w/2,y);g.closePath();g.fillStyle=h<50?'#6d7a80':'#59656b';g.fill();g.lineWidth=Math.max(1.5,h*.035);g.strokeStyle=OUT;g.stroke();g.fillStyle='rgba(255,230,190,.14)';g.fillRect(x+w*.22,y-h*.65,w*.2,h*.62)}
for(const [y,h,step] of [[800,30,46],[835,42,66],[885,60,100],[955,86,150],[1050,120,235]])for(let x=r()*step;x<1100;x+=step)stone(x+r()*14-7,y+r()*8,h*(.9+r()*.2));
const bg=document.createElement('canvas');bg.width=1080;bg.height=1920;bg.getContext('2d').drawImage(c,0,0);const seed=s;const CUES=__CUES__,MM=__MM__,RM=__RM__;const W=2*Math.PI/__DUR__;window.draw=t=>{s=seed;const n=Math.min(Math.round(t*30),MM.length-1),mm=MM[n],rm=RM[n];const sm=(A)=>{let v=0;for(let j=-12;j<=12;j++){const q=A[n+j]>.05||A[n+j-6]>.05||A[n+j+6]>.05?1:0;v+=q}return v/25};const ma=sm(MM),ra=sm(RM);const ci=CUES.filter(q=>t>=q[0]-.25).length-1;const beat=Math.sin(t*7.5),beat2=Math.sin(t*4.3);const L=(a,b,k)=>a+(b-a)*k;const z=1+.09*Math.max(ma,ra),fx=(385*ma+790*ra+540*.001)/(ma+ra+.001),fy=(1300*ma+950*ra+1100*.001)/(ma+ra+.001);g.save();g.translate(fx,fy);g.scale(z,z);g.translate(-fx,-fy);g.drawImage(bg,0,0,1080,1920);// queue
const N=16;for(let i=N-1;i>=0;i--){const k=i/(N-1),R=64*(1-k)+15*k,x=330-250*Math.sin(k*2.2)+420*k*k+(i%2?14:-14)*(1-k),y=1460-610*Math.pow(k,.65);
 ell(x,y,R*1.2,R*.22,'rgba(0,0,0,.28)',0);
 drawKukla(g,extra(i+3,2026),{blink:blink(t,i),bob:Math.sin(W*(5+i%3)*t+i)*.05,smile:-.5,brow:.9,look:[1,0],tilt:(r()-.5)*.25+Math.sin(W*(3+i%4)*t+i*2)*.05,handL:i%3==1?[-.7,-4.3]:undefined,handR:i%3==1?[.7,-4.3]:undefined,light:{side:1,col:'255,220,170',k:.7}},x,y,R);}
// grave
poly([[590,1360],[990,1360],[1060,1520],[560,1520]],'#8a6a48',7);
poly([[630,1385],[950,1385],[1000,1495],[615,1495]],'#15100d',6);
poly([[560,1520],[1060,1520],[1060,1575],[560,1575]],'#5c432c',7);
// scythe
g.lineCap='round';g.beginPath();g.moveTo(925,1450);g.quadraticCurveTo(905,1050,935,650);g.strokeStyle=OUT;g.lineWidth=28;g.stroke();g.strokeStyle='#7a5434';g.lineWidth=17;g.stroke();
g.beginPath();g.moveTo(945,655);g.bezierCurveTo(820,545,620,560,500,700);g.bezierCurveTo(650,630,800,640,935,715);g.closePath();g.fillStyle='#c3ccd2';g.fill();g.lineWidth=7;g.strokeStyle=OUT;g.stroke();
// reaper
g.save();g.translate(790,1450);g.rotate(-ra*.075+Math.sin(t*1.3)*.012);g.translate(-790,-1450);g.translate(-ra*12,Math.sin(t*2)*7);
poly([[735,880],[855,880],[900,1100],[935,1455],[890,1430],[850,1465],[800,1432],[750,1468],[705,1432],[660,1455],[700,1090]],'#141116',8);
g.save();g.translate(745,980);g.rotate(ra*(.1+beat*.16+beat2*.08)-(1-ra)*.04+Math.sin(t*1.7)*.025);g.translate(-745,-980);
poly([[740,960],[560,1070],[575,1115],[690,1085],[760,1070]],'#1d1920',7);
const bone=(x,y,a,l,w=11)=>{g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.strokeStyle=OUT;g.lineWidth=w+9;g.stroke();g.strokeStyle='#e9e2cf';g.lineWidth=w;g.stroke()};
bone(540,1090,3.18,70,13);bone(538,1103,2.75,32);bone(534,1108,2.45,30);bone(540,1112,2.15,26);bone(552,1074,4.0,30);ell(548,1090,24,22,'#e9e2cf',5);
g.restore();
poly([[825,970],[935,1020],[930,1070],[815,1070]],'#1d1920',7);ell(918,1045,30,30,'#e9e2cf',5);for(const y of [1024,1043,1062])bone(935,y,3.14,36,12);
g.save();g.translate(790,930);g.rotate(Math.sin(W*3*t)*.05);g.translate(-790,-930);g.beginPath();g.moveTo(795,700);g.bezierCurveTo(690,720,660,850,695,940);g.quadraticCurveTo(790,985,890,930);g.bezierCurveTo(925,830,890,720,795,700);g.fillStyle='#141116';g.fill();g.lineWidth=8;g.strokeStyle=OUT;g.stroke();g.restore();
g.save();g.translate(780,900);g.rotate(-ra*(.12+beat2*.08)+Math.sin(t*1.1)*.04+ma*.06);g.translate(-780,-900);
ell(778,838,82,102,'#050405',0);ell(772,832,62,66,'#e9e2cf',5);poly([[742,880],[803,880],[798,900+rm*34],[747,900+rm*34]],'#050405',4);poly([[737,868],[808,868],[803,890],[742,890]],'#e9e2cf',5);poly([[744,896+rm*34],[801,896+rm*34],[792,922+rm*34],[753,922+rm*34]],'#e9e2cf',5);
ell(747,832,17,22,OUT,0,.3);ell(797,832,17,22,OUT,0,-.3);poly([[772,852],[763,870],[781,870]],OUT,0);g.lineWidth=4;for(const x of [758,772,786]){g.beginPath();g.moveTo(x,870);g.lineTo(x,888);g.stroke()}g.restore();
g.restore();
// businessman
const man={skin:'#f3dcc6',hair:null,hat:null,collar:'shirt',coat:'#26345a',shirt:'#e8eef4',pants:'#232a40',brows:'flat'};
const bill=(x,y,a,k=1)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);g.fillStyle='#9fbf8a';g.fillRect(-36,-18,72,36);g.lineWidth=4;g.strokeStyle=OUT;g.strokeRect(-36,-18,72,36);ell(0,0,10,10,'#6f9465',2);g.restore()};
const caseP=(g2,x,y)=>{g.save();g.translate(x,y);g.lineWidth=.09;g.strokeStyle=OUT;g.beginPath();g.arc(0,.3,.3,Math.PI,0);g.stroke();for(const [bx,a] of [[-.5,-.5],[0,.2],[.45,.5]]){g.save();g.translate(bx,.28);g.rotate(a);g.fillStyle='#9fbf8a';g.fillRect(-.3,-.2,.6,.4);g.lineWidth=.05;g.strokeRect(-.3,-.2,.6,.4);g.restore()}g.beginPath();g.roundRect(-.85,.3,1.7,1.15,.14);g.fillStyle='#b3302a';g.fill();g.lineWidth=.08;g.stroke();g.fillStyle='#e0b85a';g.fillRect(-.12,.42,.24,.16);g.restore()};
ell(385,1640,150,28,'rgba(0,0,0,.35)',0);
const offer=ci===0?ma:0,plead=(ci===2||ci===4)?ma:0,sad=Math.max(0,Math.min(1,(t-CUES[CUES.length-1][0])/1.2));
drawKukla(g,man,{mouth:mm,blink:blink(t,2),bob:-ma*Math.abs(beat)*.09+sad*.12,lean:ma*(.07+beat2*.035)-ra*.06+sad*.03,tilt:ma*beat*.07-ra*.09+sad*.2,
handL:[L(-1.55,-2.0,ma)+beat2*.12*ma,L(-1.75,-2.45,offer)-beat*.3*ma-plead*.45+sad*.55],handR:[L(1.55,2.05,ma)+beat*.12*ma,L(-1.75,-2.9,offer)+beat*.35*ma-plead*.6+sad*.55],
holdL:caseP,holdR:caseP,smile:-.35-sad*.5,brow:ra>.3?.9:(ci===0?.6:.2)+sad*.7,wide:ra>.5&&sad<.5,closed:sad>.9?1:0,look:[1-sad*.8,-.35+sad*1.2],light:{side:1,col:'255,215,160',k:.9}},385+offer*22+Math.sin(t*38)*ra*(ci===3?3:0),1640,98);
// money
for(let i=0;i<34;i++)bill(40+r()*620,1650+r()*240,r()*3,.6+r()*.6);
function bag(x,y,k,t){g.save();g.translate(x,y);g.scale(k,k);g.beginPath();g.moveTo(-35,-150);g.bezierCurveTo(-170,-70,-150,40,0,40);g.bezierCurveTo(150,40,170,-70,35,-150);g.lineTo(60,-200);g.lineTo(0,-180);g.lineTo(-60,-200);g.closePath();g.fillStyle='#77805a';g.fill();g.lineWidth=7;g.strokeStyle=OUT;g.stroke();g.beginPath();g.moveTo(-40,-150);g.lineTo(40,-150);g.lineWidth=16;g.stroke();g.fillStyle='#e8ddb0';g.font='bold 96px serif';g.textAlign='center';g.fillText(t,0,-20);g.restore()}
bag(95,1810,1.05,'$');bag(300,1885,.95,'€');bag(30,1920,1,'₺');
q=g.createRadialGradient(540,1050,500,540,1050,1250);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=q;g.fillRect(0,0,1080,1920);
g.restore();
g.textAlign='center';g.textBaseline='middle';
g.font='bold 76px Georgia, serif';let w=g.measureText(__TITLE__).width;g.fillStyle='rgba(12,12,14,.82)';g.fillRect(540-w/2-24,215,w+48,112);g.fillStyle='#f4efe4';g.fillText(__TITLE__,540,273);
const cue=CUES.find(q=>t>=q[0]-.05&&t<q[1]);
if(cue){g.font='bold 52px "DejaVu Sans", sans-serif';const lines=[''];for(const word of cue[2].split(' ')){const n=(lines[lines.length-1]+' '+word).trim();if(g.measureText(n).width>900)lines.push(word);else lines[lines.length-1]=n}
lines.forEach((l,i)=>{const y=420+i*76;g.lineJoin='round';g.lineWidth=12;g.strokeStyle='#14100e';g.strokeText(l,540,y);g.fillStyle=cue[3]==='r'?'#ff8a75':'#ffe27a';g.fillText(l,540,y)})}
return c.toDataURL('image/jpeg',.92)}}
'use strict';
// ============================================================================
// world3.js — dunia "bukit" (story 004): dataran kecil di lereng, lembah berkampung di bawahnya, perbukitan berlapis.
// buildBukit(gx, hijau): hijau=false -> gersang (tunggul hangus, pohon mati, rumput kering, tanah retak);
//                        hijau=true  -> hijau (beringin rindang, rumput, bunga, sawah berundak, kali kecil di lembah).
// Tanah/rumah/bukit identik di keduanya, jadi pindah dunia terbaca sebagai "bertahun-tahun kemudian".
// Juga: BanyanProp (beringin yang bisa tumbuh), MataAirProp, SponsProp, KambingProp, BibitProp.
// ============================================================================
const BK = { LEV: 0.10, EDGE: -2.2, VAL: -3.5, SPX: -1.55, SPZ: -1.15 };
const bkSm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bkH = (x, z) => {
  const n = Math.sin(x * .21 + 1.3) * .35 + Math.sin(x * .09 + z * .13) * .5;
  if (z > 7.5) { const k = clamp((z - 7.5) / 30); return BK.LEV + k * k * 7 + k * 1.5 + n * k * 1.2; }          // lereng di belakang kamera
  if (z > BK.EDGE) return BK.LEV;                                                                                // dataran datar (tempat tokoh berdiri)
  const e = bkSm(0, 7.2, BK.EDGE - z), far = clamp((-z - 46) / 60);                                              // tebing landai ke lembah, lalu bukit jauh
  return BK.LEV + (BK.VAL - BK.LEV) * e + n * .22 * e + far * far * 16;
};
const BK_HOUSES = [[-17, -26, .3], [-8, -33, -.2], [7, -24, .1], [15, -31, -.3], [-2, -40, .15], [22, -42, .4], [-24, -44, -.1], [11, -50, .2], [-12, -54, .1]];

// ---- beringin: batang + akar tunjang + tajuk datar + akar gantung. Ditulis ke Batch B di titik (ox,oy,oz); h = tinggi batang, rad = jari-jari tajuk
function banyanTo(B, ox, oy, oz, h, rad, R, tint) {
  const rr = (a, b) => a + (b - a) * R(), bark = [.40, .29, .21], bark2 = [.32, .23, .17], g1 = tint || [.16, .36, .16], g2 = [.30, .52, .20];
  const tr = rad * .16;
  B.tube('trunk', [ox, oy - .15, oz], [ox + rr(-.1, .1), oy + h, oz + rr(-.1, .1)], tr * 1.5, tr, bark, 9);
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + rr(-.3, .3), ex = ox + Math.cos(a) * rad * .38, ez = oz + Math.sin(a) * rad * .38;
    B.tube('trunk', [ex, oy - .1, ez], [ox + Math.cos(a) * tr * .5, oy + h * .55, oz + Math.sin(a) * tr * .5], tr * .38, tr * .2, bark2, 6); }
  for (let k = 0; k < 3; k++) { const a = k / 3 * 6.28 + rr(0, 1), ex = ox + Math.cos(a) * rad * .5, ez = oz + Math.sin(a) * rad * .5;     // dahan utama
    B.tube('trunk', [ox, oy + h * .85, oz], [ex, oy + h + rad * .18, ez], tr * .55, tr * .25, bark, 6); }
  const nb = 7; for (let k = 0; k < nb; k++) { const a = k / nb * 6.28 + rr(-.4, .4), d = k ? rad * rr(.45, .85) : 0, y = oy + h + rr(0, rad * .38);
    B.prim('foliage', sphere(rad * rr(.55, .8), 9, 7), M.mul(M.T(ox + Math.cos(a) * d, y, oz + Math.sin(a) * d), M.S(1.22, .72, 1.22)), mixc(g1, g2, R() * .75), 0, 0); }
  for (let k = 0; k < 9; k++) { const a = rr(0, 6.28), d = rad * rr(.5, .95), x = ox + Math.cos(a) * d, z = oz + Math.sin(a) * d, top = oy + h + rad * .05; // akar gantung
    B.tube('trunk', [x, top, z], [x + rr(-.05, .05), oy + rr(0, .6), z + rr(-.05, .05)], .028, .018, bark, 4); }
}
// ---- pohon mati / tunggul hangus (versi gersang)
function deadTree(B, x, y, z, h, R) {
  const rr = (a, b) => a + (b - a) * R(), c = [.20, .16, .13], c2 = [.30, .24, .19];
  const top = [x + rr(-.15, .15), y + h, z + rr(-.15, .15)]; B.tube('trunk', [x, y - .1, z], top, .13, .06, c, 6);
  for (let k = 0; k < 5; k++) { const f = rr(.4, .95), bx = x + (top[0] - x) * f, by = y + h * f, bz = z + (top[2] - z) * f, a = rr(0, 6.28), L = rr(.5, 1.3) * (1.1 - f * .5);
    const m = [bx + Math.cos(a) * L, by + L * rr(.3, .9), bz + Math.sin(a) * L]; B.tube('trunk', [bx, by, bz], m, .04, .02, c2, 4);
    B.tube('trunk', m, [m[0] + Math.cos(a + 1) * L * .5, m[1] + L * .35, m[2] + Math.sin(a + 1) * L * .5], .02, .008, c2, 3); }
}
function stump(B, x, y, z, R) { const rr = (a, b) => a + (b - a) * R(), h = rr(.12, .38), r0 = rr(.07, .13); B.tube('trunk', [x, y - .05, z], [x, y + h, z], r0 * 1.15, r0, [.46, .35, .25], 7);
  B.prim('trunk', cylinder(1, 1, .02, 7), M.mul(M.T(x, y + h + .005, z), M.S(r0, 1, r0)), [.30, .22, .16]); }

function buildBukit(gx, hijau) {
  const B = new Batch(gx), R = rng(hijau ? 20261211 : 20261210), rr = (a, b) => a + (b - a) * R();
  const base = { zen: [.20, .26, .50], mid: [.56, .52, .62], hor: [1, .80, .56], sunCol: [1, .88, .62], sunDir: V.norm([.2, .22, -.95]), keyDir: V.norm([-.5, .62, .6]), keyCol: [1.15, 1.0, .82], amb: [.56, .56, .78],
    ground: [.46, .38, .34], rimDir: V.norm([.2, .22, -.95]), rimCol: [1, .78, .5], fogCol: [.86, .70, .58], fogD: .0150, waterDeep: [.08, .22, .26], rayCol: [1, .80, .55], ink: [.12, .08, .12], stars: 0 };
  const kering = Object.assign({}, base, { zen: [.34, .36, .52], mid: [.74, .62, .56], hor: [1, .80, .52], sunCol: [1, .90, .66], keyCol: [1.28, 1.04, .78], amb: [.62, .56, .66], ground: [.56, .42, .32],
    fogCol: [.92, .74, .54], fogD: .0215, rayCol: [1, .84, .56], rimCol: [1, .80, .48] });
  const senja = Object.assign({}, base, { zen: [.12, .11, .34], mid: [.46, .32, .56], hor: [1, .62, .38], sunCol: [1, .80, .52], keyCol: [1.2, .94, .72], amb: [.52, .52, .78], fogCol: [.84, .58, .54], fogD: .0165, rimCol: [1, .70, .40] });
  const pagi = Object.assign({}, base, { zen: [.24, .46, .82], mid: [.58, .74, .92], hor: [1, .90, .70], sunCol: [1, .94, .78], keyDir: V.norm([-.45, .66, .58]), keyCol: [1.22, 1.12, .92], amb: [.66, .72, .92], ground: [.46, .50, .38],
    fogCol: [.86, .88, .86], fogD: .0125, rayCol: [1, .94, .74], rimCol: [1, .90, .64], ink: [.09, .09, .13] });
  const cerah = Object.assign({}, pagi, { zen: [.20, .44, .84], hor: [.96, .92, .80], keyCol: [1.3, 1.2, 1.0], fogD: .0105 });
  const subuh = Object.assign({}, base, { zen: [.22, .26, .52], mid: [.66, .56, .72], hor: [1, .72, .58], keyCol: [1.0, .88, .86], amb: [.58, .60, .86], fogCol: [.88, .76, .76], fogD: .0185 });

  // ------------------------------------------------------------ tanah
  const col = (x, z, h) => { const n = Math.sin(x * .6) * Math.cos(z * .5) * .5 + .5, m = Math.sin(x * 1.9 + z * 1.3) * .5 + .5;
    if (z < BK.EDGE - 4.5 && z > -48) {   // dasar lembah: sawah berundak (hijau) / ladang pecah-pecah (gersang)
      const st = (Math.floor(z * .55 + Math.sin(x * .12) * 2.2) & 1);
      return hijau ? mixc(st ? [.30, .54, .20] : [.46, .60, .22], [.62, .66, .26], n * .35) : mixc(st ? [.52, .40, .26] : [.60, .46, .30], [.66, .52, .34], n * .4);
    }
    if (hijau) return mixc(mixc([.28, .48, .20], [.40, .56, .24], n), [.40, .32, .22], m * .22);
    return mixc(mixc([.58, .44, .28], [.68, .52, .34], n), [.46, .34, .24], m * .45); };
  const quad = (x0, z0, x1, z1) => { const P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], g = B.geo('solid', (x0 + x1) / 2, (z0 + z1) / 2), ids = P.map(([x, z]) => {
      const h = bkH(x, z), dx = bkH(x + .5, z) - bkH(x - .5, z), dz = bkH(x, z + .5) - bkH(x, z - .5), n = V.norm([-dx, 1, -dz]); return g.vert([x, h, z], n, col(x, z, h), 0, 0); });
    g.tri(ids[0], ids[2], ids[1]); g.tri(ids[0], ids[3], ids[2]); };
  for (let x = -70; x < 70; x += 1.4) for (let z = -90; z < 70; z += (z < -3 ? 1.5 : z < 30 ? 1.2 : 2.4)) quad(x, z, x + 1.4, z + (z < -3 ? 1.5 : z < 30 ? 1.2 : 2.4));
  // jalan setapak di dataran
  B.prim('solid', box(80, .012, 1.6), M.T(-4, BK.LEV + .012, 1.6), hijau ? [.54, .44, .32] : [.64, .50, .36]);
  // batu-batu + singkapan batu tempat mata air
  for (let i = 0; i < 60; i++) { const x = rr(-30, 30), z = rr(-1.8, 7), s = rr(.08, .3); if (Math.hypot(x - BK.SPX, z - BK.SPZ) < 1) continue;
    B.prim('solid', sphere(1, 8, 5), M.mul(M.T(x, BK.LEV + s * .15, z), M.S(s * 1.3, s * .6, s)), mixc([.50, .44, .38], [.70, .64, .56], R())); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, s = rr(.14, .26); if (Math.sin(a) > .3) continue; B.prim('solid', sphere(1, 9, 6), M.mul(M.T(BK.SPX + Math.cos(a) * .72 + rr(-.08, .08), BK.LEV + s * .3, BK.SPZ + Math.sin(a) * .62 - .05), M.mul(M.RY(rr(0, 6)), M.S(s * 1.2, s * .8, s))), mixc([.42, .40, .42], [.64, .60, .58], R())); }
  for (let k = 0; k < 4; k++) B.prim('solid', sphere(1, 9, 6), M.mul(M.T(BK.SPX + rr(-.4, .4), BK.LEV + .22 + k * .12, BK.SPZ - .8 - k * .06), M.S(.4 - k * .05, .3, .3)), mixc([.38, .36, .38], [.58, .55, .56], R()));

  // ------------------------------------------------------------ rumput / semak / hiasan
  if (hijau) {
    for (let i = 0; i < 1700; i++) { const x = rr(-30, 30), z = rr(-2.0, 8.5); if (Math.abs(z - 1.6) < .7 && R() < .9) continue; const h0 = rr(.12, .42);
      for (let j = 0; j < 4; j++) blade(B, 'foliage', x + rr(-.06, .06), z + rr(-.06, .06), h0 * rr(.6, 1.2), rr(.012, .022), rr(0, 6.28), [.14, .32, .12], [rr(.40, .62), rr(.70, .86), rr(.2, .3)], .4, BK.LEV); }
    for (let i = 0; i < 70; i++) { const x = rr(-26, 26), z = rr(-1.9, 2.6); if (Math.abs(x) < 3.2 && z > 0.2 && R() < .85) continue; B.prim('foliage', sphere(rr(.12, .3), 8, 6), M.mul(M.T(x, BK.LEV + .1, z), M.S(1.4, .8, 1)), mixc([.16, .38, .18], [.32, .56, .22], R()), 0, 0);
      if (R() < .55) for (let f = 0; f < 4; f++) B.prim('solid', sphere(.05, 6, 5), M.T(x + rr(-.3, .3), BK.LEV + rr(.22, .42), z + rr(-.25, .25)), [[.98, .86, .25], [.96, .96, .92], [.95, .45, .55]][Math.floor(R() * 3)]); }
  } else {
    for (let i = 0; i < 900; i++) { const x = rr(-30, 30), z = rr(-2.0, 8.5); if (Math.abs(z - 1.6) < .7 && R() < .9) continue; const h0 = rr(.10, .32);
      for (let j = 0; j < 3; j++) blade(B, 'foliage', x + rr(-.06, .06), z + rr(-.06, .06), h0 * rr(.6, 1.2), rr(.010, .018), rr(0, 6.28), [.42, .32, .18], [rr(.66, .80), rr(.56, .66), rr(.28, .38)], .5, BK.LEV); }
    for (let i = 0; i < 34; i++) { const x = rr(-26, 26), z = rr(-1.9, 3); B.prim('foliage', sphere(rr(.1, .24), 7, 5), M.mul(M.T(x, BK.LEV + .1, z), M.S(1.5, .6, 1.1)), mixc([.44, .34, .20], [.60, .48, .28], R()), 0, 0); }
    for (let i = 0; i < 24; i++) { const x = rr(-24, 24), z = rr(-1.7, 3.2); if (Math.abs(x) < 2.6 && z > 0 && R() < .8) continue; stump(B, x, BK.LEV, z, R); }
    for (let i = 0; i < 70; i++) { const x = rr(-28, 28), z = rr(-1.8, 8.5), a = rr(0, 6.28), L = rr(.2, .7); B.tube('trunk', [x, BK.LEV + .02, z], [x + Math.cos(a) * L, BK.LEV + .03, z + Math.sin(a) * L], .012, .008, [.40, .31, .22], 4); }   // ranting jatuh / retak
  }
  // pohon latar di lereng belakang & samping dataran
  const sideTrees = hijau ? 15 : 9;
  for (let i = 0; i < sideTrees; i++) { const x = rr(-28, 28), z = rr(11, 34); if (Math.abs(x) < 5 && z < 16) continue; const y = bkH(x, z);
    if (hijau) banyanTo(B, x, y, z, rr(1.4, 2.2), rr(1.8, 2.8), R); else deadTree(B, x, y, z, rr(2.2, 4.2), R); }
  // di lembah
  for (let i = 0; i < (hijau ? 34 : 14); i++) { const x = rr(-34, 34), z = rr(-44, BK.EDGE - 6), y = bkH(x, z); if (Math.abs(x) < 3 && z > -16 && z < BK.EDGE - 4) { if (R() < .6) continue; }
    if (hijau) banyanTo(B, x, y, z, rr(1.4, 2.4), rr(1.6, 3.0), R); else deadTree(B, x, y, z, rr(2, 4), R); }
  // di tebing (hanya pucuk terlihat dari dataran)
  for (let i = 0; i < (hijau ? 9 : 8); i++) { const x = rr(-24, 24), z = rr(BK.EDGE - 6.5, BK.EDGE - 3), y = bkH(x, z); if (hijau) banyanTo(B, x, y, z, rr(.8, 1.3), rr(.9, 1.5), R); else deadTree(B, x, y, z, rr(1.6, 3), R); }
  if (hijau) for (let i = 0; i < 700; i++) { const x = rr(-36, 36), z = rr(BK.EDGE - 24, BK.EDGE - .8), y = bkH(x, z), h0 = rr(.15, .4); for (let j = 0; j < 3; j++) blade(B, 'foliage', x + rr(-.05, .05), z + rr(-.05, .05), h0, .018, rr(0, 6.28), [.12, .30, .10], [.36, .58, .24], .4, y); }
  else for (let i = 0; i < 30; i++) stump(B, rr(-30, 30), 0, 0, R) || 0;
  if (!hijau) for (let i = 0; i < 40; i++) { const x = rr(-30, 30), z = rr(-30, BK.EDGE - 1), y = bkH(x, z); stump(B, x, y, z, R); }

  // ------------------------------------------------------------ kali kecil di lembah (hanya versi hijau): pita biru menyusuri lembah
  if (hijau) { const path = []; for (let z = BK.EDGE - 3.3; z > -56; z -= 1.2) path.push([BK.SPX + Math.sin((z + 5) * .09) * 4.5 - Math.max(0, (-z - 12) * .08), z]);
    for (let i = 0; i < path.length - 1; i++) { const [xa, za] = path[i], [xb, zb] = path[i + 1], w = .34 + i * .012; B.tube('solid', [xa, bkH(xa, za) + .045, za], [xb, bkH(xb, zb) + .045, zb], w, w, [.28, .54, .62], 6, .22); } }

  // ------------------------------------------------------------ kampung di lembah
  const rumah = (x, z, ry, sc) => { const y = bkH(x, z), m0 = M.mul(M.T(x, y, z), M.mul(M.RY(ry), M.S(sc, sc, sc))), put = (g, a, b, c, col, rot) => { let m = M.T(a, b, c); if (rot) m = M.mul(m, M.RX(rot)); B.prim('solid', g, M.mul(m0, m), col); };
    put(box(3.3, .3, 2.8), 0, .1, 0, [.42, .38, .34]); put(box(3.0, 1.9, 2.4), 0, 1.15, 0, [.66, .52, .36]); put(box(.8, 1.3, .06), -.6, .95, 1.21, [.30, .20, .14]); put(box(.7, .6, .08), .85, 1.35, 1.21, [.22, .15, .10]);
    for (const sd of [-1, 1]) put(box(4.0, .14, 2.05), 0, 2.45, sd * .95, hijau ? [.62, .27, .19] : [.56, .30, .22], sd * -.55); put(box(4.05, .16, .22), 0, 3.0, 0, [.46, .22, .16]); };
  BK_HOUSES.forEach(h => rumah(h[0], h[1], h[2], 1.5));
  // pohon pisang & kelapa di sela rumah
  for (const [hx, hz] of BK_HOUSES) for (let k = 0; k < 2; k++) { const x = hx + rr(-4, 4), z = hz + rr(-3, 3), y = bkH(x, z), h = rr(1.6, 2.4), n = 6;
    if (hijau) { B.tube('trunk', [x, y, z], [x, y + h * .7, z], .1, .07, [.46, .52, .28], 6); for (let q = 0; q < n; q++) blade(B, 'foliage', x, z, h * rr(.8, 1.1), .3, q / n * 6.28, [.14, .36, .14], [.40, .64, .22], .95, y + h * .55); }
    else { B.tube('trunk', [x, y, z], [x, y + h * .75, z], .09, .06, [.40, .34, .22], 6); for (let q = 0; q < 4; q++) blade(B, 'foliage', x, z, h * .8, .22, q / 4 * 6.28, [.40, .32, .18], [.64, .52, .28], .98, y + h * .6); } }

  // ------------------------------------------------------------ gubuk kecil Mbah di dataran (kanan)
  { const x = 3.4, z = -.2, ry = -.35, m0 = M.mul(M.T(x, BK.LEV, z), M.RY(ry)), put = (g, a, b, c, col, rot) => { let m = M.T(a, b, c); if (rot) m = M.mul(m, M.RZ(rot)); B.prim('solid', g, M.mul(m0, m), col); };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.tube('trunk', M.pt(m0, [sx * .9, 0, sz * .7]), M.pt(m0, [sx * .9, 1.7, sz * .7]), .05, .045, [.36, .26, .17], 6);
    put(box(2.1, .06, 1.7), 0, .75, 0, [.56, .42, .28]); for (const sd of [-1, 1]) put(box(1.3, .06, 2.1), sd * .62, 1.98, 0, [.66, .56, .30], sd * .6); put(box(.1, .06, 2.2), 0, 2.28, 0, [.50, .40, .22]); }

  // ------------------------------------------------------------ perbukitan berlapis
  const ridge = (z, amp, c, ph, dir = 1, step = 4) => { const g = B.geo('far', 0, z), pts = [];
    for (let x = -230; x <= 230; x += step) { const h = amp * (.45 + .30 * Math.sin(x * .021 + ph) + .20 * Math.sin(x * .057 + ph * 2.3) + .10 * Math.sin(x * .14 + ph * 5)); pts.push([x, Math.max(h, 2)]); }
    for (let i = 0; i < pts.length - 1; i++) { const [x0, h0] = pts[i], [x1, h1] = pts[i + 1], b = g.n, cT = mixc(c, [1, .8, .6], .2);
      g.v.push(x0, -6, z, 0, .4, dir, c[0], c[1], c[2], 0, 0, x0, h0, z, 0, .4, dir, cT[0], cT[1], cT[2], 0, 0, x1, h1, z, 0, .4, dir, cT[0], cT[1], cT[2], 0, 0, x1, -6, z, 0, .4, dir, c[0], c[1], c[2], 0, 0); g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); } };
  const rc = hijau ? [[.20, .36, .28], [.28, .42, .42], [.36, .46, .56]] : [[.46, .34, .26], [.54, .42, .38], [.62, .50, .50]];
  ridge(-100, 22, rc[0], 1.0); ridge(-140, 34, rc[1], 2.4); ridge(-190, 46, rc[2], 4.1);
  ridge(120, 24, rc[0], 3.3, -1); ridge(165, 36, rc[1], 5.2, -1); ridge(215, 48, rc[2], 1.7, -1);
  const statics = B.nodes();
  return { look: hijau ? pagi : kering, looks: { kering, senja, pagi, cerah, subuh }, statics, water: [], shadowCenter: [0, 0, 2], shadowR: 11, clumps: 0, levY: BK.LEV, name: hijau ? 'bukit-hijau' : 'bukit' };
}

// ============================================================================
// props story 004
// ============================================================================
const bkMk = (gx, key, fn, o = {}) => Object.assign(new Node(gx.cached(key, fn)), o);

// beringin yang tumbuh: spec.pohon = [[x, z, skala, mulai, akhir], ...] (koordinat dunia; mulai/akhir = pecahan durasi scene)
class BanyanProp {
  constructor(gx, spec, idx) {
    this.spec = spec; this.node = new Node(); this.extra = []; this.t = [];
    const B = new Batch(gx), R = rng(5150 + idx); banyanTo(B, 0, 0, 0, 1.5, 2.0, R); const key = 'banyan-' + (spec.warna ? spec.warna.join('') : 'g'), G = B.merged();
    for (const [x, z, sc, m0, m1] of (spec.pohon || [])) { const n = new Node(gx.cached(key, () => G)); n.noShadow = false; n.p = [x, bkH(x, z), z]; this.extra.push(n); this.t.push({ n, sc: sc || 1, m0: m0 || 0, m1: m1 ?? 1, x, z }); }
  }
  update(t, ts, W) { const u = ts / W.dur; for (const q of this.t) { const k = clamp((u - q.m0) / Math.max(q.m1 - q.m0, .01)), e = k < 1 ? 1 - Math.pow(1 - k, 2.6) : 1, s = q.sc * (.06 + .94 * e); q.n.visible = k > 0; q.n.s = [s, s * (.6 + .4 * e), s]; } }
}

// bibit: tongkat kecil + daun; layu (spec.layu) = daun cokelat menunduk; spec.tumbuh = mulai membesar
class BibitProp {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = []; this.leaves = [];
    const x = spec.x ?? 0, z = spec.z ?? 0, y = spec.y ?? (bkH(x, z) + .02), sc = spec.skala || 1;
    this.node.p = [x, y, z];
    const st = this.node.add(bkMk(gx, 'bb_st', () => cylinder(.02, .014, .42, 6), { tint: [.36, .27, .18] })); st.p = [0, .21 * sc, 0]; st.s = [sc, sc, sc]; this.st = st;
    const soil = this.node.add(bkMk(gx, 'bb_soil', () => sphere(1, 8, 5), { tint: [.30, .20, .13], noShadow: true })); soil.s = [.17 * sc, .05 * sc, .17 * sc]; soil.p = [0, .0, 0];
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + .6, lf = this.node.add(bkMk(gx, 'bb_lf', () => sphere(1, 7, 5), { tint: [.30, .58, .22] })); this.leaves.push({ lf, a }); }
  }
  update(t, ts, W) { const s = this.spec, sc = s.skala || 1, u = ts / W.dur, ly = s.layu ? ease(clamp((u - (s.layu_mulai ?? 0)) / .5)) : 0, gr = s.tumbuh ? ease(clamp((u - (s.tumbuh_mulai ?? 0)) / .6)) : 1, vis = u >= (s.mulai ?? 0);
    this.node.visible = vis; const h = (.22 + .32 * gr) * sc; this.st.s = [sc, h / .42, sc]; this.st.p = [0, h / 2, 0];
    for (const { lf, a } of this.leaves) { const rad = (.09 + .06 * gr) * sc * (1 - .4 * ly), droop = ly * .08 * sc; lf.p = [Math.cos(a) * rad * 1.3, h - droop - (a % 2 ? .02 : 0), Math.sin(a) * rad * 1.3]; lf.s = [rad, rad * .25 * (1 - .5 * ly), rad * .6];
      lf.tint = mixc([.30, .58, .22], [.52, .38, .18], ly); lf.r = [0, -a, ly * .7]; } }
}

// mata air: kolam kecil, riak, aliran meluncur ke tepi tebing, tirai air jatuh ke lembah, percikan
class MataAirProp {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = []; const x = BK.SPX, z = BK.SPZ, y = BK.LEV;
    const mk = (k, f, o) => { const n = bkMk(gx, k, f, Object.assign({ noShadow: true, emis: .25 }, o)); this.extra.push(n); return n; };
    this.pool = mk('ma_pool', () => cylinder(1, 1, 1, 24), { tint: [.30, .56, .66], alpha: .92 }); this.pool.p = [x, y + .02, z]; this.pool.s = [.55, .03, .45];
    this.rings = [0, 1, 2].map(() => mk('ma_ring', () => ring(.7, 1, 22), { tint: [.9, .98, 1], alpha: .5, emis: .5 }));
    this.dr = []; for (let i = 0; i < 9; i++) this.dr.push(mk('ma_d', () => sphere(1, 6, 4), { tint: [.55, .85, .95], alpha: .85, emis: .45 }));
    this.cur = mk('ma_cur', () => box(1, 1, 1), { tint: [.55, .84, .92], alpha: .6, emis: .5 }); this.sp = [0, 1, 2, 3].map(() => mk('ma_sp', () => ring(.5, 1, 14), { tint: [1, 1, 1], alpha: .5, emis: .6 }));
    this.bub = [0, 1, 2, 3, 4].map(() => mk('ma_b', () => sphere(1, 6, 4), { tint: [.8, .95, 1], alpha: .6, emis: .5 }));
  }
  update(t, ts, W) { const s = this.spec, u = ts / W.dur, k = ease(clamp((u - (s.mulai ?? 0)) / (s.naik ?? .25))), x = BK.SPX, z = BK.SPZ, y = BK.LEV, ex = BK.EDGE + .15;
    const on = k > .01; this.extra.forEach(n => n.visible = on); if (!on) return;
    this.pool.s = [.55 * k, .03, .45 * k]; this.pool.alpha = .92 * k;
    this.rings.forEach((r, i) => { const f = (((ts * .5 + i / 3) % 1) + 1) % 1; r.p = [x, y + .045, z]; r.s = [.12 + f * .45, 1, .1 + f * .36]; r.alpha = .5 * (1 - f) * k; });
    this.dr.forEach((d, i) => { const f = (((ts * .55 + i / 9) % 1) + 1) % 1, zz = lerp(z + .4, ex, f); d.p = [x + Math.sin(f * 7 + i) * .05, y + .035 + (1 - f) * .02, zz]; d.s = [.07, .03, .13]; d.alpha = .85 * k * Math.sin(PI * Math.min(1, f * 1.1)); });
    const top = y + .03, bot = bkH(x, ex - .4) + .1, hgt = top - bot; this.cur.p = [x, (top + bot) / 2, ex - .1]; this.cur.s = [.38, hgt, .06]; this.cur.alpha = .6 * k; this.cur.visible = true;
    this.sp.forEach((q, i) => { const f = (((ts * 1.1 + i / 4) % 1) + 1) % 1; q.p = [x, bot + .03, ex - .5]; q.s = [.15 + f * .5, 1, .1 + f * .3]; q.alpha = .5 * (1 - f) * k; });
    this.bub.forEach((q, i) => { const f = (((ts * 1.8 + i / 5) % 1) + 1) % 1; q.p = [x + (i - 2) * .06, top - f * hgt, ex - .08]; q.s = [.03, .05, .03]; q.alpha = .7 * k * (1 - f * .3); }); }
}

// spons dapur: kuning, berlubang; mengembang saat basah, diperas -> menetes (spec.x,y,z world)
class SponsProp {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = []; this.node.p = [spec.x ?? 0, spec.y ?? 1.2, spec.z ?? .3];
    this.body = this.node.add(bkMk(gx, 'sp_b', () => box(1, 1, 1), { tint: [.94, .78, .20] })); this.top = this.node.add(bkMk(gx, 'sp_t', () => box(1, 1, 1), { tint: [.28, .62, .34] }));
    this.holes = []; for (let i = 0; i < 9; i++) this.holes.push(this.node.add(bkMk(gx, 'sp_h', () => sphere(1, 6, 4), { tint: [.66, .50, .10], noShadow: true })));
    this.dr = []; for (let i = 0; i < 6; i++) this.dr.push(this.extra.push(bkMk(gx, 'sp_d', () => sphere(1, 6, 4), { tint: [.55, .85, .98], alpha: .85, emis: .4, noShadow: true })) && this.extra[this.extra.length - 1]);
    this.pud = bkMk(gx, 'sp_p', () => cylinder(1, 1, 1, 16), { tint: [.50, .80, .94], alpha: .8, emis: .3, noShadow: true }); this.extra.push(this.pud);
  }
  update(t, ts, W) { const s = this.spec, u = ts / W.dur, sc = s.skala || 1, ph = s.peras_mulai ?? .35, sq = ease(clamp((u - ph) / .3)), wet = ease(clamp(u / .25));          // basah -> diperas
    const w = (.40 + .08 * wet - .10 * sq) * sc, h = (.20 + .03 * wet + .04 * sq) * sc, d = (.28 + .04 * wet - .06 * sq) * sc;
    this.node.r = [0, Math.sin(ts * .7) * .4, 0]; this.body.s = [w, h, d]; this.top.s = [w * 1.005, h * .22, d * 1.005]; this.top.p = [0, h * .39, 0];
    this.holes.forEach((hh, i) => { const a = i / 9 * 6.28; hh.p = [Math.cos(a * 2.1) * w * .36, -h * .1 + Math.sin(a * 3.3) * h * .22, d * .505 * (i % 2 ? 1 : -1) * .0 + (i % 2 ? d * .5 : -d * .5)]; hh.s = [.025 * sc, .018 * sc, .008 * sc]; });
    const drip = sq > .02 || u > ph; this.dr.forEach((q, i) => { const f = (((ts * 1.3 + i / 6) % 1) + 1) % 1, on = drip && !(u < ph), yy = this.node.p[1] - h * .5 - f * (this.node.p[1] - (s.piso ?? .15)); q.visible = on; q.p = [this.node.p[0] + (i - 2.5) * .05 * sc, yy, this.node.p[2]]; q.s = [.022 * sc, .034 * sc, .022 * sc]; q.alpha = .85 * (1 - f * .3); });
    this.pud.visible = u > ph + .08; const pk = ease(clamp((u - ph - .08) / .5)); this.pud.p = [this.node.p[0], s.piso ?? .15, this.node.p[2]]; this.pud.s = [(.05 + .28 * pk) * sc, .006, (.04 + .2 * pk) * sc]; }
}

// kambing: badan, kepala menunduk-menyentak, ekor, kaki; berjalan mengikuti spec.dari -> spec.ke (x,z dunia)
class KambingProp {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = [];
    const m = (k, f, tint, p, s) => { const n = this.node.add(bkMk(gx, k, f, { tint })); n.p = p; n.s = s; return n; };
    const white = [.94, .92, .86], dk = [.30, .24, .20];
    m('kb_body', () => sphere(1, 12, 8), white, [0, .46, 0], [.17, .15, .30]); m('kb_neck', () => sphere(1, 8, 6), white, [0, .62, .28], [.08, .11, .08]);
    this.head = this.node.add(bkMk(gx, 'kb_head', () => sphere(1, 9, 7), { tint: white })); this.head.s = [.075, .075, .105]; this.head.p = [0, .66, .40];
    const ear = (sx) => { const e = this.head.add(bkMk(gx, 'kb_ear', () => sphere(1, 6, 4), { tint: dk })); e.p = [sx * 1.0, .4, -.4]; e.s = [.5, .2, 1.1]; return e; }; ear(-1); ear(1);
    for (const sx of [-1, 1]) { const h = this.head.add(bkMk(gx, 'kb_horn', () => cylinder(.18, .08, 1.0, 5), { tint: [.55, .5, .42] })); h.p = [sx * .35, 1.1, -.1]; h.r = [-.5, 0, sx * -.3]; }
    this.legs = []; for (const [sx, sz] of [[-1, 1], [1, -1], [-1, -1], [1, 1]]) { const l = this.node.add(bkMk(gx, 'kb_leg', () => cylinder(.022, .016, .4, 5), { tint: dk })); l.s = [1, 1, 1]; l.p = [sx * .09, .2, sz * .16]; this.legs.push({ l, sx, sz }); }
    this.tail = m('kb_tail', () => sphere(1, 6, 4), white, [0, .52, -.3], [.03, .05, .03]);
  }
  update(t, ts, W) { const s = this.spec, u = clamp(ts / W.dur), [x0, z0] = s.dari || [0, 0], [x1, z1] = s.ke || [x0, z0], mv = ease(clamp((u - (s.mulai ?? 0)) / (s.lama ?? 1))), x = lerp(x0, x1, mv), z = lerp(z0, z1, mv), moving = mv > .01 && mv < .99,
      yaw = s.yaw ?? (Math.atan2(x1 - x0, z1 - z0) || 0), ph = Math.hypot(x - x0, z - z0) / .32 * 6.28; this.node.p = [x, bkH(x, z), z]; this.node.r = [0, yaw, 0]; this.node.s = [(s.skala || 1) * 1.35, (s.skala || 1) * 1.35, (s.skala || 1) * 1.35];
    for (const { l, sx, sz } of this.legs) l.r = [moving ? Math.sin(ph + (sx * sz > 0 ? 0 : 3.14)) * .5 : 0, 0, 0];
    this.head.r = [moving ? .05 : .35 * Math.max(0, Math.sin(ts * 1.3)) + Math.sin(ts * 5) * .04 * (Math.sin(ts * .7) > .5 ? 1 : 0), Math.sin(ts * .9) * .15, 0]; this.tail.r = [0, 0, Math.sin(ts * 9) * .5];
    this.node.p[1] += moving ? Math.abs(Math.sin(ph)) * .015 : 0; }
}

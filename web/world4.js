'use strict';
// ============================================================================
// world4.js — story 005 (SMA sehari-hari): dunia "kelas" (ruang kelas) dan "halaman" (halaman sekolah + kantin + gedung).
// Props: JamProp (jam dinding, jarum bergerak), PanciProp (panci kuah mengepul), MangkokProp (semangkok soto), UapFx (uap), TasProp (tas ransel).
// Konvensi: tokoh berdiri di z≈0 menghadap +z (kamera). Meja kelas di z≈+.55 (di depan tokoh), papan tulis di tembok z=+7 (di belakang kamera).
// ============================================================================
const SK = { LEV: 0.10, KZ0: -5.2, KZ1: 7.2, KX: 5.4, H: 4.0 };
const skCol = {
  cream: [.94, .88, .74], putih: [.96, .95, .92], hijau: [.62, .80, .70], biru: [.55, .72, .86], kayu: [.62, .42, .26], kayu2: [.46, .30, .18], abu: [.55, .56, .60],
  merah: [.78, .22, .20], atap: [.72, .30, .22], besi: [.30, .34, .40]
};

function meja(B, x, z, ry, rr) {   // meja + kursi siswa SMA: papan meja kayu, penutup depan, rangka besi, rak kolong; kursi kayu bersandaran. Siswa duduk di sisi -z.
  const m0 = M.mul(M.T(x, SK.LEV, z), M.RY(ry || 0)), put = (g, a, b, c, col, emis) => B.prim('solid', g, M.mul(m0, M.T(a, b, c)), col, emis || 0);
  const wood = [.80, .62, .42], wood2 = [.52, .36, .22], fr = [.30, .32, .36], seat = [.90, .52, .24];
  put(box(.98, .04, .62), 0, .74, 0, wood); put(box(1.0, .022, .64), 0, .713, 0, wood2);                        // papan meja + bibir bawah
  put(box(.92, .26, .022), 0, .565, .285, [.70, .52, .34]);                                                    // penutup depan (menghadap papan tulis)
  put(box(.86, .018, .46), 0, .42, 0, fr);                                                                     // rak kolong
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(box(.034, .70, .034), sx * .45, .35, sz * .27, fr);   // kaki besi persegi
  for (const sz of [-1, 1]) put(box(.9, .03, .03), 0, .14, sz * .27, fr);
  put(box(.42, .04, .42), 0, .46, -.52, seat); put(box(.40, .21, .026), 0, .735, -.735, seat);                 // dudukan + sandaran
  for (const sx of [-1, 1]) { put(box(.03, .32, .03), sx * .17, .60, -.72, fr); for (const sz of [-1, 1]) put(box(.028, .44, .028), sx * .18, .22, -.52 + sz * .18, fr); }
}

// siswa statis (duduk menghadap +z di belakang mejanya): untuk mengisi kelas. Skala setara tokoh animasi.
function siswaStatis(B, x, zMeja, R, i, flip) {
  const rr = (a, b) => a + (b - a) * R(), zs = zMeja + (flip ? .52 : -.52), y0 = SK.LEV, ry = rr(-.35, .35) + (flip ? PI : 0), m0 = M.mul(M.T(x, y0, zs), M.RY(ry));
  const skin = [[.85, .62, .42], [.74, .52, .34], [.92, .72, .54], [.66, .45, .30]][Math.floor(R() * 4)], hair = [[.10, .08, .08], [.18, .12, .09], [.07, .07, .09], [.26, .17, .10]][Math.floor(R() * 4)];
  const girl = R() < .4, kerudung = girl && R() < .55, shirt = [.95, .95, .94], P = (g, a, b, c, col, sc) => B.prim('solid', g, M.mul(m0, M.mul(M.T(a, b, c), sc ? M.S(sc[0], sc[1], sc[2]) : M.S(1, 1, 1))), col);
  P(sphere(1, 14, 10), 0, .80, 0, shirt, [.19, .30, .13]);                                                     // badan
  P(sphere(1, 16, 12), 0, 1.31, 0, skin, [.205, .21, .20]);                                                    // kepala
  if (kerudung) P(sphere(1, 16, 12), 0, 1.33, -.02, [.93, .93, .92], [.225, .235, .215]); else if (girl) { P(sphere(1, 14, 10), 0, 1.37, -.04, hair, [.215, .19, .205]); P(sphere(1, 8, 6), 0, 1.15, -.15, hair, [.17, .13, .06]); } else P(sphere(1, 14, 10), 0, 1.38, -.03, hair, [.215, .15, .205]);
  if (kerudung) P(sphere(1, 14, 10), 0, 1.31, .12, skin, [.15, .17, .09]);
  for (const sx of [-1, 1]) {
    P(sphere(1, 8, 6), sx * .075, 1.32, .185, [.08, .06, .09], [.024, .03, .016]); P(sphere(1, 8, 6), sx * .125, 1.265, .17, [1, .62, .58], [.034, .02, .012]);
    B.tube('solid', M.pt(m0, [sx * .19, 1.02, 0]), M.pt(m0, [sx * .2, .80, .24]), .05, .042, shirt, 6); B.tube('solid', M.pt(m0, [sx * .2, .80, .24]), M.pt(m0, [sx * .14, .78, .46]), .042, .04, skin, 6);
  }
  P(sphere(1, 8, 6), 0, 1.25, .2, mixc(skin, [.7, .3, .3], .35), [.02, .012, .01]);
}

function bangunan(B, x0, x1, z, tinggi, lantai, col, atapCol, nyalaJendela, R, ry) {   // gedung berlantai banyak menghadap +z, jendela & pintu & koridor
  const w = x1 - x0, cx = (x0 + x1) / 2, h = tinggi / lantai, put = (g, a, b, c, co, em) => B.prim('solid', g, M.T(a, b, c), co, em || 0);
  B.prim('solid', box(w, tinggi, 6), M.T(cx, SK.LEV + tinggi / 2, z - 3), col);
  put(box(w + .6, .25, 6.6), cx, SK.LEV + tinggi + .12, z - 3, [.85, .82, .76]);
  for (let f = 0; f < lantai; f++) {
    const y0 = SK.LEV + f * h;
    put(box(w, .18, 1.5), cx, y0 + .09, z + .6, [.84, .80, .72]);                                                          // lantai koridor menjorok
    for (let x = x0 + 1.4; x < x1 - 1; x += 3.6) {                                                                             // tiang koridor
      B.tube('solid', [x, y0, z + 1.25], [x, y0 + h - .12, z + 1.25], .16, .16, [.92, .88, .80], 8);
    }
    put(box(w, .14, 1.5), cx, y0 + h - .06, z + .6, [.88, .84, .76]);
    for (let x = x0 + 2.2; x < x1 - 1.4; x += 3.6) {                                                                           // jendela
      const lit = nyalaJendela && R() < .25;
      put(box(1.8, 1.4, .08), x, y0 + 1.85, z - .05, [.30, .32, .38]); put(box(1.62, 1.22, .06), x, y0 + 1.85, z + .0, lit ? [1, .86, .5] : [.52, .70, .84], lit ? .9 : .15);
      put(box(.05, 1.22, .07), x, y0 + 1.85, z + .02, [.28, .30, .34]); put(box(1.62, .05, .07), x, y0 + 1.85, z + .02, [.28, .30, .34]);
      put(box(1.0, 2.2, .1), x + 1.8, y0 + 1.2, z - .04, skCol.kayu2);                                                         // pintu kelas
    }
    for (let x = x0 + .4; x < x1 - .3; x += .5) put(box(.05, .85, .05), x, y0 + .6 + .18, z + 1.3, [.9, .9, .88]);               // pagar teras
    put(box(w, .06, .06), cx, y0 + 1.05, z + 1.3, [.9, .9, .88]);
  }
  for (const s of [-1, 1]) B.prim('solid', box(w * .54, .16, 6.8), M.mul(M.T(cx, SK.LEV + tinggi + .85, z - 3), M.mul(M.RX(s * .22), M.T(0, 0, s * 1.6))), atapCol);
}

function pohonSekolah(B, x, z, h, R) {
  const rr = (a, b) => a + (b - a) * R(), y = SK.LEV;
  B.tube('trunk', [x, y - .1, z], [x + rr(-.1, .1), y + h, z + rr(-.1, .1)], .26, .15, [.40, .30, .22], 8);
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28 + rr(0, 1), d = rr(0, 1.8); B.prim('foliage', sphere(rr(1.1, 1.8), 9, 7), M.mul(M.T(x + Math.cos(a) * d, y + h + rr(-.2, 1.3), z + Math.sin(a) * d), M.S(1.15, .85, 1.15)), mixc([.12, .34, .14], [.34, .56, .20], R()), 0, 0); }
}

// ------------------------------------------------------------------ KELAS
function buildKelas(gx) {
  const B = new Batch(gx), R = rng(20261213), rr = (a, b) => a + (b - a) * R();
  const mk = (o) => Object.assign({ zen: [.46, .62, .90], mid: [.74, .84, .96], hor: [.98, .96, .90], sunCol: [1, .96, .82], sunDir: V.norm([.3, .3, -.9]), keyDir: V.norm([-.25, .88, .45]), keyCol: [.70, .66, .58], amb: [.50, .52, .62],
    ground: [.70, .66, .60], rimDir: V.norm([-.3, .4, -.9]), rimCol: [1, .94, .80], fogCol: [.92, .90, .86], fogD: .0030, waterDeep: [.1, .2, .3], rayCol: [1, .96, .84], ink: [.14, .12, .16], stars: 0 }, o);
  const pagi = mk({}), siang = mk({ keyCol: [.84, .80, .70], amb: [.58, .60, .70] }), subuh = mk({ zen: [.10, .13, .30], mid: [.28, .30, .50], hor: [.70, .56, .54], keyCol: [.55, .56, .72], amb: [.50, .54, .72], fogCol: [.34, .34, .46], rayCol: [.9, .8, .7], stars: .3 });
  const sore = mk({ zen: [.30, .36, .66], mid: [.90, .70, .60], hor: [1, .70, .42], keyCol: [1.2, .94, .70], amb: [.74, .70, .80], fogCol: [.96, .80, .64], rayCol: [1, .78, .5] });
  const X0 = -SK.KX, X1 = SK.KX, Z0 = SK.KZ0, Z1 = SK.KZ1, H = SK.H, put = (g, a, b, c, col, em) => B.prim('solid', g, M.T(a, b, c), col, em || 0);
  // lantai keramik
  for (let x = X0; x < X1; x += .9) for (let z = Z0; z < Z1; z += .9) { const k = (Math.floor((x - X0) / .9) + Math.floor((z - Z0) / .9)) & 1; put(box(.88, .03, .88), x + .45, SK.LEV - .015, z + .45, k ? [.82, .80, .74] : [.90, .88, .82]); }
  // dinding: belakang (z=Z0) bawah hijau muda, atas putih; kiri jendela; kanan pintu + mading; depan (z=Z1) papan tulis
  const dinding = (cx, cz, w, d) => { put(box(w, H * .45, d), cx, SK.LEV + H * .225, cz, skCol.hijau); put(box(w, H * .55, d), cx, SK.LEV + H * .725, cz, skCol.putih); put(box(w + .02, .08, d + .02), cx, SK.LEV + H * .45, cz, [.85, .90, .86]); };
  dinding(0, Z0 - .1, X1 - X0 + .4, .2); dinding(0, Z1 + .1, X1 - X0 + .4, .2); dinding(X0 - .1, (Z0 + Z1) / 2, .2, Z1 - Z0); dinding(X1 + .1, (Z0 + Z1) / 2, .2, Z1 - Z0);
  // jendela di dinding kiri (x=X0): 4 jendela terang
  for (let i = 0; i < 4; i++) { const z = Z0 + 2 + i * 2.7; put(box(.08, 1.7, 1.9), X0 + .03, SK.LEV + 2.15, z, [.30, .34, .40]); put(box(.06, 1.52, 1.72), X0 + .08, SK.LEV + 2.15, z, [.80, .88, .96], .5); put(box(.07, 1.52, .06), X0 + .1, SK.LEV + 2.15, z, [.30, .34, .40]); put(box(.07, .06, 1.72), X0 + .1, SK.LEV + 2.15, z, [.30, .34, .40]); }
  // dinding belakang (z=Z0): jam (prop), mading kayu + kertas, poster, bendera kecil, lemari
  put(box(2.6, 1.3, .06), -2.6, SK.LEV + 2.1, Z0 + .04, skCol.kayu2); put(box(2.5, 1.2, .05), -2.6, SK.LEV + 2.1, Z0 + .07, [.80, .62, .42]);
  for (let i = 0; i < 9; i++) put(box(rr(.34, .5), rr(.3, .5), .02), -3.6 + (i % 5) * .5 + rr(-.04, .04), SK.LEV + 2.35 - Math.floor(i / 5) * .55, Z0 + .1, [[.95, .85, .45], [.95, .55, .55], [.55, .8, .95], [.7, .9, .6], [1, 1, .95]][i % 5]);
  put(box(1.0, .08, .06), 2.6, SK.LEV + 2.9, Z0 + .06, [.45, .30, .20]);
  put(box(1.5, .045, .045), 3.8, SK.LEV + 3.0, Z0 + .08, [.5, .5, .5]); put(box(1.5, .5, .02), 3.8, SK.LEV + 2.7, Z0 + .09, [.95, .96, .98]); put(box(1.5, .25, .02), 3.8, SK.LEV + 2.97, Z0 + .09, skCol.merah);     // bendera
  put(box(1.5, 2.0, .5), 4.1, SK.LEV + 1.0, Z0 + .3, skCol.kayu2); put(box(1.4, .08, .48), 4.1, SK.LEV + 1.0, Z0 + .3, [.3, .2, .12]);                                                                   // lemari buku
  for (let i = 0; i < 14; i++) put(box(.1, rr(.25, .4), .3), 3.55 + (i % 7) * .165, SK.LEV + 1.3 + Math.floor(i / 7) * .55, Z0 + .3, [[.8, .3, .3], [.3, .5, .8], [.9, .75, .3], [.4, .7, .5]][i % 4]);
  // dinding kanan: pintu + papan jadwal
  put(box(.1, 2.3, 1.2), X1 - .06, SK.LEV + 1.15, 2.4, skCol.kayu2); put(box(.12, .1, .12), X1 - .12, SK.LEV + 1.1, 2.0, [.9, .8, .3]);
  put(box(.06, .9, 1.4), X1 - .06, SK.LEV + 2.0, -1.8, [.95, .96, .98]); put(box(.04, .04, 1.2), X1 - .1, SK.LEV + 2.2, -1.8, [.3, .4, .7]);
  // dinding depan (z=Z1, di belakang kamera): papan tulis putih besar + meja guru
  put(box(5.0, 1.6, .08), 0, SK.LEV + 2.0, Z1 - .02, [.35, .30, .24]); put(box(4.8, 1.42, .06), 0, SK.LEV + 2.0, Z1 - .06, [.97, .97, .98]);
  for (let i = 0; i < 6; i++) put(box(rr(1.2, 3.0), .05, .02), -1.6 + rr(0, .6), SK.LEV + 2.55 - i * .2, Z1 - .1, i % 3 ? [.2, .3, .6] : [.7, .2, .2]);
  put(box(1.4, .75, .7), 2.2, SK.LEV + .4, Z1 - 1.2, skCol.kayu); put(box(.5, .08, .4), 2.2, SK.LEV + .82, Z1 - 1.2, [.9, .2, .2]);
  // lampu neon langit-langit + kipas (hanya kotak terang menggantung, tanpa plafon agar cahaya tak terhalang)
  for (const z of [-3.2, .2, 3.6]) for (const x of [-3, 0, 3]) { B.tube('solid', [x, SK.LEV + H, z], [x, SK.LEV + H - .35, z], .01, .01, [.5, .5, .5], 4); put(box(.14, .06, 1.1), x, SK.LEV + H - .38, z, [1, 1, .96], 1.0); }
  // kipas angin di dinding atas? (lewat; cukup baling-baling statis)
  // meja siswa: 3 baris x 5 kolom, menghadap +z
  const COLS = [-3.45, -2.3, -1.15, 0, 1.15, 2.3, 3.45], SLOT = new Set(['0.55:-1.15', '0.55:0', '0.55:1.15', '0.55:-2.3']);
  for (const z of [.55, -1.7, -3.7]) for (const x of COLS) { meja(B, x, z, 0, rr); if (!SLOT.has(z + ':' + x) && R() < .86) siswaStatis(B, x, z, R); }
  for (const x of [-2.3, -1.15, 0, 1.15]) { /* kursi tetap ada untuk aktor */ }
  // pot tanaman, tong sampah, sapu
  put(cylinder(.17, .2, .4, 8), -4.7, SK.LEV + .2, -4.5, [.7, .35, .25]); B.prim('foliage', sphere(.34, 8, 6), M.T(-4.7, SK.LEV + .62, -4.5), [.2, .5, .2], 0, 0);
  put(cylinder(.2, .17, .5, 8), 4.8, SK.LEV + .25, 5.2, [.35, .5, .62]);
  // tas siswa bertebaran
  for (let i = 0; i < 9; i++) { const x = rr(-4.4, 4.4), z = [-.2, -2.4, -4.4][i % 3]; B.prim('solid', box(.34, .42, .16), M.mul(M.T(x, SK.LEV + .21, z - .1), M.RY(rr(-.4, .4))), [[.8, .25, .25], [.25, .35, .7], [.2, .2, .22], [.9, .6, .2], [.3, .6, .4]][i % 5]); }
  return { look: pagi, looks: { pagi, siang, subuh, sore }, statics: B.nodes(), water: [], shadowCenter: [0, 0, 1], shadowR: 9, clumps: 0, levY: SK.LEV, name: 'kelas' };
}

// ------------------------------------------------------------------ HALAMAN
function buildHalaman(gx, ramai) {
  const B = new Batch(gx), R = rng(20261214), rr = (a, b) => a + (b - a) * R(), put = (g, a, b, c, col, em) => B.prim('solid', g, M.T(a, b, c), col, em || 0);
  const base = { zen: [.26, .48, .88], mid: [.64, .78, .94], hor: [1, .94, .78], sunCol: [1, .94, .74], sunDir: V.norm([.35, .32, -.9]), keyDir: V.norm([-.5, .68, .55]), keyCol: [1.22, 1.12, .92], amb: [.68, .72, .92],
    ground: [.60, .56, .50], rimDir: V.norm([.35, .32, -.9]), rimCol: [1, .90, .66], fogCol: [.84, .88, .92], fogD: .0105, waterDeep: [.1, .2, .3], rayCol: [1, .94, .76], ink: [.10, .10, .14], stars: 0 };
  const pagi = Object.assign({}, base, { hor: [1, .88, .66], fogCol: [.90, .88, .84] });
  const siang = Object.assign({}, base, { zen: [.20, .46, .92], keyCol: [.76, .72, .64], amb: [.62, .65, .82], fogD: .0085 });
  const subuh = Object.assign({}, base, { zen: [.07, .09, .26], mid: [.22, .24, .46], hor: [.64, .46, .52], sunCol: [.9, .6, .5], keyDir: V.norm([-.2, .5, .8]), keyCol: [.62, .58, .78], amb: [.36, .38, .58], ground: [.30, .28, .36],
    fogCol: [.30, .30, .44], fogD: .0170, rayCol: [.8, .7, .8], rimCol: [.7, .6, .9], stars: .45 });
  const sore = Object.assign({}, base, { zen: [.18, .22, .56], mid: [.90, .60, .50], hor: [1, .62, .34], keyCol: [1.25, .94, .68], amb: [.60, .58, .82], fogCol: [.94, .72, .56], rimCol: [1, .70, .40] });
  // tanah: aspal lapangan + paving + rumput tepi
  put(box(160, .04, 160), 0, SK.LEV - .02, 0, [.52, .52, .54]);
  put(box(60, .03, 26), 0, SK.LEV + .005, 4, [.62, .60, .56]);
  for (let i = -6; i <= 6; i++) put(box(.04, .035, 26), i * 2.2, SK.LEV + .012, 4, [.52, .50, .48]);
  put(box(14, .04, 8), 0, SK.LEV + .02, -3.2, [.60, .55, .48]);
  for (const [x, z, w, d] of [[-18, 2, 14, 18], [18, 0, 14, 22], [0, 20, 60, 8]]) put(box(w, .06, d), x, SK.LEV + .0, z, [.34, .52, .26]);
  // garis lapangan basket di kiri
  for (const [x, z, w, d] of [[-10, 5, 12, .08], [-10, 11, 12, .08], [-16, 8, .08, 6.1], [-4, 8, .08, 6.1], [-10, 8, .08, 6.1]]) put(box(w, .01, d), x, SK.LEV + .03, z, [.95, .95, .9]);
  for (const x of [-16.6, -3.4]) { B.tube('solid', [x, SK.LEV, 8], [x, SK.LEV + 3.0, 8], .05, .05, [.5, .5, .55], 6); put(box(.06, .8, 1.2), x, SK.LEV + 3.1, 8, [.95, .95, .95]); }
  // gedung utama (belakang) + sayap kiri
  bangunan(B, -20, 20, -17, 7.0, 2, skCol.cream, skCol.atap, false, R);
  // kantin (tengah, di depan gedung): atap miring + kanopi bergaris, meja display, bangku
  const kx0 = -5, kx1 = 5, kz0 = -9, kz1 = -4.2;
  put(box(kx1 - kx0, 3.2, .2), 0, SK.LEV + 1.6, kz0, [.88, .78, .58]); put(box(.2, 3.2, kz1 - kz0), kx0, SK.LEV + 1.6, (kz0 + kz1) / 2, [.88, .78, .58]); put(box(.2, 3.2, kz1 - kz0), kx1, SK.LEV + 1.6, (kz0 + kz1) / 2, [.88, .78, .58]);
  put(box(kx1 - kx0 + .4, .14, kz1 - kz0 + .6), 0, SK.LEV + 3.2, (kz0 + kz1) / 2 + .2, skCol.atap);
  for (let i = 0; i < 12; i++) put(box((kx1 - kx0 + .4) / 12, .05, 1.1), kx0 - .2 + ((kx1 - kx0 + .4) / 12) * (i + .5), SK.LEV + 3.02, kz1 + .45, i % 2 ? [.95, .95, .95] : [.85, .25, .22]);
  for (const x of [kx0, kx1]) B.tube('solid', [x, SK.LEV, kz1 + .9], [x, SK.LEV + 3.1, kz1 + .9], .07, .07, skCol.kayu2, 6);
  put(box(4.0, .95, .7), -2.8, SK.LEV + .48, kz1 - .55, skCol.kayu); put(box(4.1, .06, .8), -2.8, SK.LEV + .98, kz1 - .55, [.9, .88, .82]);                       // meja saji
  put(box(3.2, .7, .5), -3.3, SK.LEV + 1.35, kz1 - .6, [.66, .76, .74], .04); put(box(3.3, .04, .54), -3.3, SK.LEV + 1.72, kz1 - .6, [.5, .6, .62]);                                  // etalase kaca
  for (let i = 0; i < 6; i++) put(cylinder(.1, .1, .22, 8), -4.5 + i * .5, SK.LEV + 1.37, kz1 - .6, [[.9, .6, .2], [.8, .3, .25], [.9, .85, .5]][i % 3]);
  for (let i = 0; i < 3; i++) put(box(3.6, .05, .35), 0, SK.LEV + 1.6 + i * .45, kz0 + .3, skCol.kayu2);                                                                           // rak belakang
  for (let i = 0; i < 18; i++) put(cylinder(.07, .07, .26, 6), -1.7 + (i % 6) * .65 + rr(-.06, .06), SK.LEV + 1.78 + Math.floor(i / 6) * .45, kz0 + .32, [[.9, .3, .3], [.3, .5, .85], [.95, .8, .3], [.4, .75, .5]][i % 4]);
  for (const x of [-3.6, -1.6, 1.6, 3.6]) { B.tube('solid', [x, SK.LEV + 3.0, kz1 + .5], [x, SK.LEV + 2.4, kz1 + .5], .008, .008, [.5, .5, .5], 4); B.prim('solid', sphere(.1, 8, 6), M.T(x, SK.LEV + 2.34, kz1 + .5), [1, .92, .64], 1.0); }   // bohlam kantin
  for (const x of [-6.8, -3.2, -.9, .9, 3.2, 6.8]) { put(box(1.7, .06, .62), x, SK.LEV + .7, -1.8, skCol.kayu); for (const sx of [-1, 1]) put(box(.06, .7, .5), x + sx * .75, SK.LEV + .35, -1.8, skCol.kayu2); put(box(1.7, .05, .26), x, SK.LEV + .44, -1.25, skCol.kayu2); }
  // ===== jalan di luar + trotoar + pagar + gerbang (z=3.2); sekolah di sebelah dalam (z<3)
  const GZ = 3.2;
  put(box(200, .05, 12), 0, SK.LEV + .0, 11.6, [.27, .27, .30]); for (let i = -12; i <= 12; i++) put(box(1.6, .06, .14), i * 3.6, SK.LEV + .03, 11.6, [.92, .90, .80]);
  put(box(200, .09, 2.2), 0, SK.LEV + .01, 5.2, [.72, .70, .66]); for (let i = -40; i <= 40; i++) put(box(.04, .095, 2.2), i * 1.2, SK.LEV + .012, 5.2, [.58, .56, .54]);
  put(box(200, .16, .22), 0, SK.LEV + .06, 6.4, [.80, .78, .74]);   // bibir trotoar
  for (const sx of [-1, 1]) {   // pilar gerbang
    put(box(.8, 2.9, .8), sx * 2.35, SK.LEV + 1.45, GZ, [.90, .86, .76]); put(box(1.0, .18, 1.0), sx * 2.35, SK.LEV + 2.95, GZ, [.62, .20, .18]); put(box(.9, .3, .9), sx * 2.35, SK.LEV + .15, GZ, [.55, .52, .48]);
    B.prim('solid', sphere(.14, 10, 8), M.T(sx * 2.35, SK.LEV + 3.2, GZ), [1, .92, .66], .9);   // lampu pilar
  }
  put(box(4.7, .28, .5), 0, SK.LEV + 3.15, GZ, [.92, .90, .84]); put(box(4.8, .06, .56), 0, SK.LEV + 3.32, GZ, [.62, .20, .18]);   // balok atas gerbang
  const batang = (x0, x1, h, gap, z, col, th) => { for (let x = x0; x <= x1 + .001; x += gap) B.tube('solid', [x, SK.LEV, z], [x, SK.LEV + h, z], th, th, col, 5); };
  const besi = [.20, .22, .26], hijau = [.16, .32, .26];
  put(box(1.6, .07, .05), 1.17, SK.LEV + .35, GZ, besi); put(box(1.6, .07, .05), 1.17, SK.LEV + 1.7, GZ, besi);   // daun gerbang geser (setengah terbuka, bukaan di kiri)
  batang(.45, 1.9, 1.7, .16, GZ, besi, .016); put(box(.05, 1.7, .05), .42, SK.LEV + .85, GZ, besi);
  for (const sx of [-1, 1]) { const x0 = sx > 0 ? 2.8 : -30, x1 = sx > 0 ? 30 : -2.8; put(box(x1 - x0, .7, .3), (x0 + x1) / 2, SK.LEV + .35, GZ, [.88, .84, .74]); batang(x0, x1, 1.7, .2, GZ, hijau, .018); put(box(x1 - x0, .07, .08), (x0 + x1) / 2, SK.LEV + 1.7, GZ, hijau); }
  for (const x of [-9, -5.5, 5.5, 9]) { B.tube('solid', [x, SK.LEV, 5.9], [x, SK.LEV + 4.2, 5.9], .05, .04, [.3, .3, .34], 6); put(box(.8, .08, .1), x + .4, SK.LEV + 4.2, 5.9, [.3, .3, .34]); B.prim('solid', sphere(.16, 8, 6), M.T(x + .8, SK.LEV + 4.14, 5.9), [1, .88, .6], 1.0); }   // lampu jalan
  for (const [x, z] of [[-6, 7.3], [7, 7.5]]) pohonSekolah(B, x, z - 1.2, rr(3, 3.8), R);
  // ===== kantin: bangku tambahan, mangkok, dapur ibu Dimas (di belakang meja saji), kursi makan
  for (const x of [-6.8, -3.2, -.9, .9, 3.2, 6.8]) { put(box(1.7, .05, .26), x, SK.LEV + .44, -2.35, skCol.kayu2); for (const sx of [-1, 1]) put(box(.05, .44, .2), x + sx * .75, SK.LEV + .22, -2.35, skCol.kayu2); put(box(1.7, .05, .26), x, SK.LEV + .44, -1.25, skCol.kayu2); }
  for (const x of [-6.8, -3.2, 6.8]) for (const dx of [-.45, .45]) { put(cylinder(.08, .06, .05, 10), x + dx, SK.LEV + .76, -1.8, [.96, .96, .98]); put(cylinder(.05, .05, .1, 8), x + dx * .3, SK.LEV + .8, -1.95, [.80, .90, .95]); }
  if (ramai) {
    const RR = rng(777);
    for (const x of [-6.8, -3.2, -.9, .9, 6.8]) { siswaStatis(B, x - .45, -1.8, RR, 0); siswaStatis(B, x + .45, -1.8, RR, 1); siswaStatis(B, x - .45, -1.8, RR, 2, true); if (x !== -3.2) siswaStatis(B, x + .45, -1.8, RR, 3, true); }
    siswaStatis(B, 3.9, -1.8, RR, 4); siswaStatis(B, 4.6, -1.8, RR, 5, true);
  }
  put(box(2.5, 1.0, .8), 3.95, SK.LEV + .5, -5.8, [.72, .74, .78]); put(box(2.56, .05, .86), 3.95, SK.LEV + 1.0, -5.8, [.55, .57, .62]);   // meja dapur
  for (const [px, pr] of [[4.72, .23]]) {
    B.prim('solid', cylinder(pr, pr, .26, 22), M.T(px, SK.LEV + 1.02 + .13, -6.13), [.80, .82, .86]); B.prim('solid', cylinder(pr * .93, pr * .93, .02, 22), M.T(px, SK.LEV + 1.02 + .23, -6.13), [.86, .64, .26], .25);
    B.prim('solid', cylinder(pr * 1.05, pr * 1.05, .03, 22), M.T(px, SK.LEV + 1.02 + .26, -6.13), [.70, .72, .76]);
    B.prim('solid', cylinder(pr * .55, pr * .55, .06, 14), M.T(px, SK.LEV + 1.02 + .03 - .06, -6.13), [1, .55, .15], .9);   // api kompor
  }
  put(cylinder(.15, .15, .06, 14), 2.95, SK.LEV + 1.01, -6.13, [1, .55, .15], .9);   // api kompor tempat panci diletakkan
  put(box(.4, .03, .26), 2.4, SK.LEV + 1.03, -5.7, [.62, .42, .24]);   // talenan
  for (let i = 0; i < 4; i++) put(cylinder(.06, .06, .16, 8), 4.2 + i * .22, SK.LEV + 1.1, -5.5, [[.9, .3, .25], [.95, .8, .3], [.4, .7, .4], [.95, .95, .9]][i]);
  // tiang bendera + bendera
  B.tube('solid', [-9.5, SK.LEV, -6], [-9.5, SK.LEV + 7.5, -6], .07, .05, [.82, .82, .85], 6); put(box(2.0, .5, .03), -8.5, SK.LEV + 7.0, -6, skCol.merah); put(box(2.0, .5, .03), -8.5, SK.LEV + 6.5, -6, [.97, .97, .97]);
  // pohon, pot, bangku taman, motor parkir, gerbang
  for (const [x, z] of [[-13, -3], [12, -4], [14, 6], [-15, -12], [9, -13], [-8, 14], [4, 16]]) pohonSekolah(B, x, z, rr(3.2, 4.4), R);
  for (let i = 0; i < 8; i++) { const x = 12 + i * .65, z = -8.5; B.prim('solid', box(.2, .6, .9), M.mul(M.T(x, SK.LEV + .45, z), M.RY(.2)), [.2, .2, .24]); B.prim('solid', box(.16, .08, .5), M.T(x, SK.LEV + .8, z + .05), [.15, .15, .18]); }
  for (const x of [-22, -17.6]) put(box(.7, 3.0, .7), x, SK.LEV + 1.5, 10, [.88, .84, .74]); put(box(4.4, .5, .6), -19.8, SK.LEV + 3.0, 10, [.88, .84, .74]); put(box(3.4, 1.8, .06), -19.8, SK.LEV + 1.4, 10, skCol.besi);
  for (let i = 0; i < 40; i++) { const x = rr(-30, 30), z = rr(18, 40); B.prim('foliage', sphere(rr(.8, 1.6), 8, 6), M.T(x, SK.LEV + rr(.2, 1.4), z), mixc([.16, .38, .18], [.34, .56, .24], R()), 0, 0); }
  // perbukitan & kota jauh
  const ridge = (z, amp, c, ph, dir = 1) => { const g = B.geo('far', 0, z), pts = [];
    for (let x = -260; x <= 260; x += 4) pts.push([x, Math.max(2, amp * (.45 + .30 * Math.sin(x * .02 + ph) + .20 * Math.sin(x * .055 + ph * 2.3) + .10 * Math.sin(x * .14 + ph * 5)))]);
    for (let i = 0; i < pts.length - 1; i++) { const [x0, h0] = pts[i], [x1, h1] = pts[i + 1], b = g.n, cT = mixc(c, [1, .85, .65], .2);
      g.v.push(x0, -6, z, 0, .4, dir, c[0], c[1], c[2], 0, 0, x0, h0, z, 0, .4, dir, cT[0], cT[1], cT[2], 0, 0, x1, h1, z, 0, .4, dir, cT[0], cT[1], cT[2], 0, 0, x1, -6, z, 0, .4, dir, c[0], c[1], c[2], 0, 0); g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); } };
  ridge(-90, 20, [.30, .46, .44], 1.2); ridge(-130, 30, [.38, .52, .56], 3.1); ridge(-175, 40, [.48, .58, .70], 4.7);
  ridge(100, 22, [.30, .46, .44], 2.2, -1); ridge(140, 32, [.38, .52, .56], 4.1, -1); ridge(190, 44, [.48, .58, .70], 0.9, -1);
  return { look: pagi, looks: { pagi, siang, subuh, sore }, statics: B.nodes(), water: [], shadowCenter: [0, 0, -2], shadowR: 13, clumps: 0, levY: SK.LEV, name: 'halaman' };
}

// ============================================================================ props
const skMk = (gx, key, fn, o = {}) => Object.assign(new Node(gx.cached(key, fn)), o);

// jam dinding: spec {x,y,z,skala, dari:[j,m], ke:[j,m], mulai, lama}
class JamProp {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = []; const sc = spec.skala || 1; this.node.p = [spec.x ?? -.8, spec.y ?? 2.6, spec.z ?? -5.05]; this.node.s = [sc, sc, sc];
    const rim = this.node.add(skMk(gx, 'jm_rim', () => cylinder(1, 1, 1, 28), { tint: [.16, .14, .16] })); rim.r = [PI / 2, 0, 0]; rim.s = [.30, .04, .30];
    const face = this.node.add(skMk(gx, 'jm_face', () => cylinder(1, 1, 1, 28), { tint: [.98, .97, .94], emis: .35 })); face.r = [PI / 2, 0, 0]; face.s = [.26, .05, .26]; face.p = [0, 0, .01];
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, t = this.node.add(skMk(gx, 'jm_tick', () => box(1, 1, 1), { tint: [.15, .14, .16] })); t.p = [Math.sin(a) * .22, Math.cos(a) * .22, .045]; t.s = [.012, i % 3 ? .03 : .05, .01]; t.r = [0, 0, -a]; }
    this.hp = this.node.add(new Node()); this.mp = this.node.add(new Node()); this.hp.p = this.mp.p = [0, 0, .06];
    const hh = this.hp.add(skMk(gx, 'jm_h', () => box(1, 1, 1), { tint: [.12, .12, .14] })); hh.s = [.022, .12, .012]; hh.p = [0, .06, 0];
    const mm = this.mp.add(skMk(gx, 'jm_m', () => box(1, 1, 1), { tint: [.2, .2, .24] })); mm.s = [.014, .19, .01]; mm.p = [0, .095, .012];
    const dot = this.node.add(skMk(gx, 'jm_dot', () => sphere(1, 6, 4), { tint: [.7, .15, .15] })); dot.s = [.02, .02, .02]; dot.p = [0, 0, .07];
  }
  update(t, ts, W) { const s = this.spec, u = clamp(ts / W.dur), k = ease(clamp((u - (s.mulai ?? 0)) / (s.lama ?? 1))), [h0, m0] = s.dari || [7, 0], [h1, m1] = s.ke || s.dari || [7, 0],
      mins = (h0 * 60 + m0) + (((h1 * 60 + m1) - (h0 * 60 + m0)) * k); this.mp.r = [0, 0, -(mins % 60) / 60 * 6.283]; this.hp.r = [0, 0, -(mins / 60 % 12) / 12 * 6.283]; }
}

// uap (asap tipis naik): spec {x,y,z,skala,jumlah}
class UapFx {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = []; this.p = [];
    for (let i = 0; i < (spec.jumlah || 8); i++) { const n = skMk(gx, 'uap_s', () => sphere(1, 8, 6), { tint: [.96, .96, .96], alpha: .3, emis: .3, noShadow: true }); this.extra.push(n); this.p.push(n); }
  }
  update(t, ts, W) { const s = this.spec, sc = s.skala || 1, n = this.p.length; this.p.forEach((q, i) => { const f = (((ts * .38 + i / n) % 1) + 1) % 1; q.p = [(s.x ?? 0) + Math.sin(f * 5 + i * 1.7) * .07 * sc, (s.y ?? 1) + f * .75 * sc, (s.z ?? 0) + Math.cos(f * 4 + i) * .04 * sc];
    const r = (.06 + f * .13) * sc; q.s = [r, r * 1.1, r]; q.alpha = .32 * Math.sin(Math.PI * Math.min(1, f * 1.05)) * (s.alpha ?? 1); }); }
}

// HP dengan layar baterai 1% (merah berdenyut): spec {x,y,z,skala,yaw}
class HpProp {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = []; const sc = spec.skala || 1; this.node.p = [spec.x ?? 0, spec.y ?? 1.4, spec.z ?? 0]; this.node.s = [sc, sc, sc]; this.node.r = [0, spec.yaw || 0, 0];
    const body = this.node.add(skMk(gx, 'hp_b', () => box(1, 1, 1), { tint: [.08, .08, .1] })); body.s = [.40, .80, .045];
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024; const c = cv.getContext('2d'); c.translate(0, 1024); c.scale(1, -1); c.fillStyle = '#0b0d14'; c.fillRect(0, 0, 512, 1024);
    c.fillStyle = '#9aa3b5'; c.font = 'bold 34px Poppins, sans-serif'; c.textAlign = 'left'; c.fillText('04.58', 40, 70); c.textAlign = 'right'; c.fillText('LTE  1%', 472, 70);
    c.strokeStyle = '#ff4a3d'; c.lineWidth = 16; c.lineJoin = 'round'; c.strokeRect(116, 250, 250, 130); c.fillStyle = '#ff4a3d'; c.fillRect(366, 290, 26, 50); c.fillRect(130, 264, 18, 102);
    c.font = 'bold 230px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('1%', 256, 680);
    c.fillStyle = '#e8ecf5'; c.font = 'bold 46px Poppins, sans-serif'; c.fillText('Baterai lemah', 256, 780); c.fillStyle = '#9aa3b5'; c.font = '34px Poppins, sans-serif'; c.fillText('Segera isi daya', 256, 836);
    c.fillStyle = '#ff4a3d'; c.beginPath(); c.arc(256, 940, 34, 0, 7); c.fill();
    this.tex = gx.texture(cv, false); this.scr = this.node.add(skMk(gx, 'hp_s', () => box(1, 1, 1), { tint: [1, 1, 1], tex: this.tex, emis: .7 })); this.scr.s = [.37, .76, .01]; this.scr.p = [0, 0, .028]; this.scr.texScale = [1, 1];
    this.glow = { alpha: 0 };
  }
  update(t, ts) { const k = .5 + .5 * Math.sin(ts * 7); this.glow.alpha = .04 + .16 * k; this.scr.emis = .5 + .5 * k; this.node.r = [Math.sin(ts * 1.3) * .05, (this.spec.yaw || 0) + Math.sin(ts * .9) * .1, Math.sin(ts * 1.7) * .04]; }
}

// papan bertulis (spanduk/nama): spec {x,y,z,w,h,teks,bg,fg,yaw}
class PapanW {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = []; const w = spec.w || 2.4, h = spec.h || .6; this.node.p = [spec.x ?? 0, spec.y ?? 2.5, spec.z ?? 0]; this.node.r = [0, spec.yaw || 0, 0];
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w); const c = cv.getContext('2d'); c.translate(0, cv.height); c.scale(1, -1); c.fillStyle = spec.bg || '#b3261e'; c.fillRect(0, 0, cv.width, cv.height); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(10, 10, cv.width - 20, cv.height - 20);
    c.fillStyle = spec.fg || '#fff'; c.font = 'bold ' + Math.round(cv.height * (spec.fs || .5)) + 'px Poppins, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = String(spec.teks || '').split('\n'); L.forEach((l, i) => c.fillText(l, cv.width / 2, cv.height * (i + 1) / (L.length + 1)));
    const tex = gx.texture(cv, false); const bd = this.node.add(skMk(gx, 'pw_box', () => box(1, 1, 1), { tint: [1, 1, 1], tex })); bd.s = [w, h, .06]; bd.texScale = [1, 1];
  }
  update() {}
}

// panci kuah besar: spec {x,y,z,skala}; uap otomatis
class PanciProp {
  constructor(gx, spec, i) {
    this.spec = spec; this.node = new Node(); this.extra = []; const sc = spec.skala || 1; this.node.p = [spec.x ?? 0, spec.y ?? 1, spec.z ?? -3.6]; this.node.s = [sc, sc, sc];
    const body = this.node.add(skMk(gx, 'pc_b', () => cylinder(1, 1, 1, 22), { tint: [.80, .82, .86] })); body.s = [.34, .34, .34]; body.p = [0, .17, 0];
    const lid = this.node.add(skMk(gx, 'pc_l', () => cylinder(1, 1, 1, 22), { tint: [.74, .76, .80] })); lid.s = [.36, .035, .36]; lid.p = [0, .355, 0];
    const kn = this.node.add(skMk(gx, 'pc_k', () => sphere(1, 8, 6), { tint: [.2, .2, .22] })); kn.s = [.04, .04, .04]; kn.p = [0, .39, 0];
    for (const sx of [-1, 1]) { const h = this.node.add(skMk(gx, 'pc_h', () => box(1, 1, 1), { tint: [.25, .25, .28] })); h.s = [.1, .035, .05]; h.p = [sx * .39, .27, 0]; }
    if (spec.tutup === false) { lid.visible = false; kn.visible = false; const sp = this.node.add(skMk(gx, 'pc_sup', () => cylinder(1, 1, 1, 22), { tint: [.86, .64, .26], emis: .25 })); sp.s = [.31, .02, .31]; sp.p = [0, .31, 0]; }
    const a = new UapFx(gx, { x: 0, y: .4, z: 0, skala: .7 * sc, jumlah: 7 }); this.fx = a; this.extra.push(...a.extra); this.base = this.node.p;
  }
  update(t, ts, W) {
    const r = this.spec.rute;   // rute: [[u,x,y,z],...] (u = 0..1 dari durasi scene), dibawa Dimas lalu diletakkan di kompor
    if (r) { const u = clamp(ts / W.dur); let i = 0; while (i < r.length - 2 && u > r[i + 1][0]) i++; const a = r[i], b = r[Math.min(i + 1, r.length - 1)], k = b[0] === a[0] ? 1 : clamp((u - a[0]) / (b[0] - a[0])); this.node.p = [lerp(a[1], b[1], k), lerp(a[2], b[2], k) + (k > 0 && k < 1 ? Math.sin(ts * 9) * .008 : 0), lerp(a[3], b[3], k)]; this.base = this.node.p; }
    this.fx.spec.x = this.base[0]; this.fx.spec.y = this.base[1] + .38 * (this.spec.skala || 1); this.fx.spec.z = this.base[2]; this.fx.update(t, ts, W);
  }
}

// semangkok soto: spec {x,y,z,skala,uap}
class MangkokProp {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = []; const sc = spec.skala || 1; this.node.p = [spec.x ?? 0, spec.y ?? 1, spec.z ?? 0]; this.node.s = [sc, sc, sc];
    const bw = this.node.add(skMk(gx, 'mk_b', () => cylinder(1, .62, 1, 20), { tint: [.96, .96, .98] })); bw.s = [.14, .08, .14]; bw.p = [0, .04, 0];
    const br = this.node.add(skMk(gx, 'mk_br', () => cylinder(1, 1, 1, 20), { tint: [.94, .70, .22], emis: .15 })); br.s = [.125, .01, .125]; br.p = [0, .078, 0];
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28, c = this.node.add(skMk(gx, 'mk_c', () => sphere(1, 6, 4), { tint: i % 2 ? [.9, .85, .6] : [.35, .6, .25] })); c.s = [.03, .015, .03]; c.p = [Math.cos(a) * .06, .088, Math.sin(a) * .06]; }
    if (spec.uap !== false) { const a = new UapFx(gx, { x: 0, y: 0, z: 0, skala: .35 * sc, jumlah: 5 }); this.fx = a; this.extra.push(...a.extra); }
  }
  update(t, ts, W) { if (this.fx) { this.fx.spec.x = this.node.p[0]; this.fx.spec.y = this.node.p[1] + .1 * (this.spec.skala || 1); this.fx.spec.z = this.node.p[2]; this.fx.update(t, ts, W); } }
}

// tas ransel: spec {x,y,z,skala,warna,yaw}
class TasProp {
  constructor(gx, spec) {
    this.spec = spec; this.node = new Node(); this.extra = []; const sc = spec.skala || 1, col = spec.warna || [.2, .35, .7]; this.node.p = [spec.x ?? 0, spec.y ?? .1, spec.z ?? 0]; this.node.s = [sc, sc, sc]; this.node.r = [0, spec.yaw ?? 0, 0];
    const b = this.node.add(skMk(gx, 'ts_b' + col.join(''), () => box(1, 1, 1), { tint: col })); b.s = [.34, .44, .16]; b.p = [0, .22, 0];
    const f = this.node.add(skMk(gx, 'ts_f' + col.join(''), () => box(1, 1, 1), { tint: mulc(col, .8) })); f.s = [.26, .2, .05]; f.p = [0, .15, .1];
  }
  update() {}
}

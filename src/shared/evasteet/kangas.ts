/**
 * Lippukangas. Mitat ovat lipun yksiköitä: lippu 18 x 11, risti kuten laissa (5-3-10 ja 4-3-4). Kangas on oikea verkko, jota tuuli,
 * painovoima ja salon naru liikuttavat. Ei riippuvuuksia eikä DOMia: piirto kirjoittaa pikselit taulukkoon.
 */
const NX = 24, NY = 15, N = (NX + 1) * (NY + 1);
export const W = 18, H = 11, DT = 1 / 120;
const DX = W / NX, DY = H / NY;
const id = (i: number, j: number) => j * (NX + 1) + i;

export interface KangasAsetukset {
  g: number; tuuli: number; rako: number; paine: number; hankaus: number; vaimennus: number; kierrokset: number; ohjaus: number;
  roikku: number; aalto: number; aallot: number; tahti: number; taivutus: number; oikaisu: number; avaus: number;
}
export interface Kangas {
  P: Float32Array;
  aset: KangasAsetukset;
  /** Yksi 1/120 s askel. yla = lipun yläkulman korkeus, voima = tuuli 0..1. */
  askel(yla: number, voima: number): void;
  /** Taiteltu lippu salon juurella. */
  nippu(yla: number): void;
  /** Valmiiksi liehuva asento. */
  auki(yla: number): void;
}

export function luoKangas(aset: Partial<KangasAsetukset>): Kangas {
  const A: KangasAsetukset = { g: 30, tuuli: 70, rako: 0.75, paine: 1, hankaus: 0.3, vaimennus: 0.994, kierrokset: 8, ohjaus: 34, roikku: 2.4, aalto: 0.6, aallot: 0.5, tahti: 5, taivutus: 0.05, oikaisu: 0, avaus: 1, ...aset };
  const P = new Float32Array(N * 3), E = new Float32Array(N * 3), F = new Float32Array(N * 3), Nn = new Float32Array(N * 3);
  const taite = new Float32Array(NY + 1); // salon reunan korkeus taitellussa nipussa
  let t = 0, lattia = 0;

  // Sidokset: lanka (jäykkä), vinot (löysät, jotta kangas laskeutuu) ja taivutus (pehmeä).
  const S: [number, number, number, number][] = [], dv = Math.hypot(DX, DY);
  for (let j = 0; j <= NY; j++) for (let i = 0; i < NX; i++) S.push([id(i, j), id(i + 1, j), DX, 1]);
  for (let j = 0; j < NY; j++) for (let i = 0; i <= NX; i++) S.push([id(i, j), id(i, j + 1), DY, 1]);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { S.push([id(i, j), id(i + 1, j + 1), dv, 0.22]); S.push([id(i + 1, j), id(i, j + 1), dv, 0.22]); }
  for (let j = 0; j <= NY; j++) for (let i = 0; i < NX - 1; i++) S.push([id(i, j), id(i + 2, j), 2 * DX, A.taivutus]);
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i <= NX; i++) S.push([id(i, j), id(i, j + 2), 2 * DY, A.taivutus]);
  const nS = S.length, Sa = new Uint16Array(nS), Sb = new Uint16Array(nS), Sl = new Float32Array(nS), Sk = new Float32Array(nS);
  S.forEach((s, k) => { Sa[k] = s[0]; Sb[k] = s[1]; Sl[k] = s[2]; Sk[k] = s[3]; });

  function nippu(yla: number) { // neljä taitetta leveyssuuntaan, kolme korkeussuuntaan
    const a = 6, b = 5;
    for (let j = 0; j <= NY; j++) {
      const kj = Math.min(2, Math.floor(j / b)), rj = j - kj * b, yy = (kj % 2 ? b - rj : rj) * DY;
      taite[j] = yla - yy;
      for (let i = 0; i <= NX; i++) {
        const ki = Math.min(3, Math.floor(i / a)), ri = i - ki * a, xx = (ki % 2 ? a - ri : ri) * DX, q = id(i, j) * 3;
        P[q] = A.rako + xx; P[q + 1] = yla - yy; P[q + 2] = 0.13 * ki + 0.5 * kj + 0.02 * Math.sin(i * 2.1 + j);
      }
    }
    E.set(P); lattia = yla - 5 * DY - 0.35;
  }
  function auki(yla: number) {
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const u = i / NX, q = id(i, j) * 3;
      P[q] = A.rako + u * W * 0.93; P[q + 1] = yla - j * DY - u * u * 2.6; P[q + 2] = Math.sin(u * 8.5 - 0.6 + j * 0.05) * 1.25 * Math.sqrt(u);
      taite[j] = -1e6;
    }
    E.set(P); lattia = -1e6;
  }

  function normaalit() {
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const l = id(i > 0 ? i - 1 : i, j) * 3, r = id(i < NX ? i + 1 : i, j) * 3, y = id(i, j > 0 ? j - 1 : j) * 3, a = id(i, j < NY ? j + 1 : j) * 3;
      const ax = P[r] - P[l], ay = P[r + 1] - P[l + 1], az = P[r + 2] - P[l + 2], bx = P[y] - P[a], by = P[y + 1] - P[a + 1], bz = P[y + 2] - P[a + 2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, m = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1), q = id(i, j) * 3;
      Nn[q] = nx * m; Nn[q + 1] = ny * m; Nn[q + 2] = nz * m;
    }
  }

  /* Avautuminen (Hero 23.12.2026). Lankojen pituus ei kerro, kumpi puoli kankaasta on katsojaan päin, joten taitteesta jäi pysyvä
     solmu ristin kohdalta alakulmaan 23 mitalla 25:stä. Kun tuuli tarttuu, nurin olevien ruutujen langat löystyvät ja kangas
     vedetään kohti avointa, liehuvaa muotoa. Kun kaikki on oikein päin, voima on lähes nolla ja liehunta on pelkkää fysiikkaa. */
  const nurin = new Float32Array(N), apu = new Float32Array(N);
  let avaus = 0;
  function etsiNurjat() {
    const n = NX + 1;
    nurin.fill(0);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const k = id(i, j), p = k * 3, q = p + 3, r = p + n * 3;
      if ((P[q] - P[p]) * (P[r + 1] - P[p + 1]) - (P[r] - P[p]) * (P[q + 1] - P[p + 1]) > 0) nurin[k] = nurin[k + 1] = nurin[k + n] = nurin[k + n + 1] = 1;
    }
    for (let kerta = 0; kerta < 2; kerta++) { // naapurit mukaan, jotta koko poimu aukeaa eikä vain sen reuna
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
        const k = id(i, j);
        let s = 0;
        if (i > 0 && nurin[k - 1] > s) s = nurin[k - 1];
        if (i < NX && nurin[k + 1] > s) s = nurin[k + 1];
        if (j > 0 && nurin[k - n] > s) s = nurin[k - n];
        if (j < NY && nurin[k + n] > s) s = nurin[k + n];
        apu[k] = nurin[k] > s * 0.7 ? nurin[k] : s * 0.7;
      }
      nurin.set(apu);
    }
  }
  function avaa(yla: number) {
    etsiNurjat();
    for (let j = 0; j <= NY; j++) for (let i = 1; i <= NX; i++) {
      const k = id(i, j), q = k * 3, u = i / NX, w = avaus * (0.012 + 0.09 * nurin[k]);
      const dx = (A.rako + u * W * 0.95 - P[q]) * w, dy = (yla - j * DY - A.roikku * u * u - P[q + 1]) * w, dz = (Math.sin(u * 8.2 - t * A.tahti + j * 0.06) * 1.1 * u - P[q + 2]) * w;
      P[q] += dx; P[q + 1] += dy; P[q + 2] += dz; E[q] += dx; E[q + 1] += dy; E[q + 2] += dz; // siirto ei anna kankaalle vauhtia
    }
  }

  function askel(yla: number, voima: number) {
    t += DT;
    avaus = A.avaus * Math.max(0, Math.min(1, (voima - 0.55) / 0.42));
    normaalit();
    const puuska = 1 + 0.16 * Math.sin(t * 0.83) + 0.1 * Math.sin(t * 1.9 + 1.1), V = A.tuuli * voima * puuska;
    const suunta = 0.16 * Math.sin(t * 0.61 + 0.4) + 0.07 * Math.sin(t * 1.37);
    for (let j = 0; j <= NY; j++) for (let i = 1; i <= NX; i++) {
      const q = id(i, j) * 3, x = P[q], y = P[q + 1], z = P[q + 2];
      const vx = (x - E[q]) / DT, vy = (y - E[q + 1]) / DT, vz = (z - E[q + 2]) / DT;
      // Pyörteet lähtevät salosta ja kulkevat kankaan mukana vapaaseen reunaan.
      const u = i / NX, py = Math.sin(x * A.aallot - t * A.tahti + y * 0.1) + 0.5 * Math.sin(x * A.aallot * 1.7 - t * A.tahti * 1.45 - y * 0.16 + 1.7);
      const wx = V, wy = V * 0.05 * Math.sin(t * 2.3 + x * 0.3), wz = V * (suunta + A.aalto * py * (0.3 + 0.7 * u));
      const rx = wx - vx, ry = wy - vy, rz = wz - vz, nx = Nn[q], ny = Nn[q + 1], nz = Nn[q + 2], d = (rx * nx + ry * ny + rz * nz) * A.paine;
      F[q] = d * nx + rx * A.hankaus; F[q + 1] = d * ny + ry * A.hankaus - A.g; F[q + 2] = d * nz + rz * A.hankaus;
      // Kun tuuli tarttuu, kangas oikenee kohti avointa asentoaan. Ilman tätä taitteet jäisivät joskus solmuun.
      const oh = A.ohjaus * voima * voima;
      F[q] += oh * 0.5 * (A.rako + u * W * 0.95 - x); F[q + 1] += oh * (yla - j * DY - A.roikku * u * u - y) + A.g * voima * 0.55 * u; F[q + 2] -= oh * (0.12 + 0.5 * A.oikaisu) * z;
    }
    const D = A.vaimennus, dd = DT * DT;
    for (let k = 0; k < N; k++) {
      if (k % (NX + 1) === 0) continue;
      const q = k * 3;
      for (let c = 0; c < 3; c++) { const p = P[q + c], uusi = p + (p - E[q + c]) * D + F[q + c] * dd; E[q + c] = p; P[q + c] = uusi; }
    }
    for (let j = 0; j <= NY; j++) { // salon reuna: naru vetää yläkulmaa, loput seuraavat, kun reuna kiristyy
      const q = id(0, j) * 3;
      E[q] = P[q]; E[q + 1] = P[q + 1]; E[q + 2] = P[q + 2];
      P[q] = A.rako + 0.18 * Math.sin(Math.PI * j / NY); P[q + 1] = Math.max(yla - j * DY, taite[j]); P[q + 2] *= 0.94;
    }
    for (let kierros = 0; kierros < A.kierrokset; kierros++) {
      for (let k = 0; k < nS; k++) {
        const a = Sa[k] * 3, b = Sb[k] * 3;
        let ex = P[b] - P[a], ey = P[b + 1] - P[a + 1], ez = P[b + 2] - P[a + 2];
        const L = Math.sqrt(ex * ex + ey * ey + ez * ez) || 1e-6, wa = Sa[k] % (NX + 1) === 0 ? 0 : 1, wb = Sb[k] % (NX + 1) === 0 ? 0 : 1;
        if (!(wa + wb)) continue;
        let s = (L - Sl[k]) / L * Sk[k] / (wa + wb);
        if (avaus > 0) s *= 1 - 0.94 * avaus * Math.max(nurin[Sa[k]], nurin[Sb[k]]);
        ex *= s; ey *= s; ez *= s;
        if (wa) { P[a] += ex; P[a + 1] += ey; P[a + 2] += ez; }
        if (wb) { P[b] -= ex; P[b + 1] -= ey; P[b + 2] -= ez; }
      }
    }
    if (avaus > 0) avaa(yla); else if (nurin[1]) nurin.fill(0);
    for (let k = 0; k < N; k++) {
      const q = k * 3;
      if (P[q + 1] < lattia) { P[q + 1] = lattia; E[q] = P[q] - (P[q] - E[q]) * 0.6; }
      if (P[q] < A.rako * 0.6) P[q] = A.rako * 0.6; // kangas ei mene salon läpi
    }
  }
  return { P, aset: A, askel, nippu, auki };
}

/* ── Piirto ── Kolmiot piirretään itse pikseleiksi, jolloin valo liukuu pehmeästi poimuissa eikä saumoja näy. */
const MX = NX * 2, MY = NY * 2, MN = (MX + 1) * (MY + 1);
const LX = -0.42, LY = 0.5, LZ = 0.757, KALLIS = 0.3;
const cr = (a: number, b: number, c: number, d: number) => (9 * (b + c) - a - d) / 16;
type Alue = [number, number, number, number];

export function luoPiirto(lev: number, kork: number) {
  const kuva = new Uint8ClampedArray(lev * kork * 4), syv = new Float32Array(lev * kork);
  const X = new Float32Array(MN), Y = new Float32Array(MN), Z = new Float32Array(MN), U = new Float32Array(MN), V = new Float32Array(MN), I = new Float32Array(MN);
  const T = new Float32Array(MN * 3), va = new Float32Array((NX + 1) * (MY + 1) * 3);
  let alue: Alue = [0, 0, lev, kork];
  function tihenna(P: Float32Array) {
    const s = NX + 1;
    for (let i = 0; i <= NX; i++) for (let c = 0; c < 3; c++) for (let j = 0; j <= MY; j++) {
      const h = j >> 1, o = (j * s + i) * 3 + c;
      if (!(j & 1)) va[o] = P[(h * s + i) * 3 + c];
      else {
        const p1 = P[(h * s + i) * 3 + c], p2 = P[((h + 1) * s + i) * 3 + c];
        const p0 = h > 0 ? P[((h - 1) * s + i) * 3 + c] : 2 * p1 - p2, p3 = h + 2 <= NY ? P[((h + 2) * s + i) * 3 + c] : 2 * p2 - p1;
        va[o] = cr(p0, p1, p2, p3);
      }
    }
    for (let j = 0; j <= MY; j++) for (let c = 0; c < 3; c++) for (let i = 0; i <= MX; i++) {
      const g = i >> 1, O = (j * (MX + 1) + i) * 3 + c, R = j * s;
      if (!(i & 1)) T[O] = va[(R + g) * 3 + c];
      else {
        const q1 = va[(R + g) * 3 + c], q2 = va[(R + g + 1) * 3 + c];
        const q0 = g > 0 ? va[(R + g - 1) * 3 + c] : 2 * q1 - q2, q3 = g + 2 <= NX ? va[(R + g + 2) * 3 + c] : 2 * q2 - q1;
        T[O] = cr(q0, q1, q2, q3);
      }
    }
  }
  function kolmio(a: number, b: number, c: number, mitta: number) {
    const x1 = X[a], y1 = Y[a], x2 = X[b], y2 = Y[b], x3 = X[c], y3 = Y[c], ala = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1);
    if (ala > -1e-6 && ala < 1e-6) return;
    const inv = 1 / ala, e = 0.02; // pieni limitys, jottei kolmioiden väliin jää reikiä
    const xa = Math.max(0, Math.ceil(Math.min(x1, x2, x3) - 0.5 - e)), xb = Math.min(lev - 1, Math.floor(Math.max(x1, x2, x3) - 0.5 + e));
    const ya = Math.max(0, Math.ceil(Math.min(y1, y2, y3) - 0.5 - e)), yb = Math.min(kork - 1, Math.floor(Math.max(y1, y2, y3) - 0.5 + e));
    const dbx = (y3 - y1) * inv, dcx = (y1 - y2) * inv;
    for (let y = ya; y <= yb; y++) {
      const py = y + 0.5 - y1, px = xa + 0.5 - x1;
      let wb = (px * (y3 - y1) - (x3 - x1) * py) * inv, wc = ((x2 - x1) * py - px * (y2 - y1)) * inv, o = y * lev + xa;
      for (let x = xa; x <= xb; x++, o++, wb += dbx, wc += dcx) {
        const wa = 1 - wb - wc;
        if (wa < -e || wb < -e || wc < -e) continue;
        const z = wa * Z[a] + wb * Z[b] + wc * Z[c];
        if (z <= syv[o]) continue;
        syv[o] = z;
        const u = wa * U[a] + wb * U[b] + wc * U[c], v = wa * V[a] + wb * V[b] + wc * V[c];
        let s = wa * I[a] + wb * I[b] + wc * I[c];
        const h1 = 0.5 + (1.5 - Math.abs(u - 6.5)) * mitta, h2 = 0.5 + (1.5 - Math.abs(v - 5.5)) * mitta;
        let n = h1 > h2 ? h1 : h2;
        n = n < 0 ? 0 : n > 1 ? 1 : n;
        // saumat: salon puolen vahvike ja kapea päärme
        if (u < 0.42) s -= 0.05; else if (u > 17.72 || v < 0.24 || v > 10.76) s -= 0.035;
        s = s < 0 ? 0 : s > 1.12 ? 1.12 : s;
        const k = s > 1 ? 1 : s, kk = s > 1 ? s - 1 : 0, ks = k * k * (3 - 2 * k);
        // valkoinen: sininen varjo -> valkoinen, sininen: yönsininen -> lipun sininen -> valon kiilto
        const wr = 138 + 117 * ks, wg = 160 + 95 * ks, wbk = 194 + 61 * ks, br = 6 * ks + kk * 260, bg = 20 + 38 * ks + kk * 300, bb = 56 + 76 * ks + kk * 330, q = o * 4;
        kuva[q] = wr + (br - wr) * n; kuva[q + 1] = wg + (bg - wg) * n; kuva[q + 2] = wbk + (bb - wbk) * n; kuva[q + 3] = 255;
      }
    }
  }
  /** mitta = pikseliä yksikköä kohti, x0 ja y0 = salon keskilinja ja nollakorkeus kuvassa. Palauttaa muuttuneen alueen. */
  function piirra(P: Float32Array, mitta: number, x0: number, y0: number): Alue {
    tihenna(P);
    const m1 = MX + 1;
    let minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
    for (let j = 0; j <= MY; j++) for (let i = 0; i <= MX; i++) {
      const k = j * m1 + i, q = k * 3;
      const l = (i > 0 ? k - 1 : k) * 3, r = (i < MX ? k + 1 : k) * 3, y = (j > 0 ? k - m1 : k) * 3, a = (j < MY ? k + m1 : k) * 3;
      const ax = T[r] - T[l], ay = T[r + 1] - T[l + 1], az = T[r + 2] - T[l + 2], bx = T[y] - T[a], by = T[y + 1] - T[a + 1], bz = T[y + 2] - T[a + 2];
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, m = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      if (nz < 0) m = -m;
      nx *= m; ny *= m; nz *= m;
      const val = nx * LX + ny * LY + nz * LZ, u = i / MX;
      // Kangas päästää valoa läpi, joten varjopuoli ei mene mustaksi. Salon vieressä on salon varjo.
      I[k] = 0.07 + 0.99 * (val > 0 ? val : -val * 0.5) - 0.12 * Math.exp(-u * 26);
      const pers = 1 + T[q + 2] * 0.012;
      X[k] = x0 + T[q] * pers * mitta; Y[k] = y0 - (T[q + 1] + T[q + 2] * KALLIS) * mitta; Z[k] = T[q + 2]; U[k] = u * W; V[k] = j / MY * H;
      if (X[k] < minx) minx = X[k];
      if (X[k] > maxx) maxx = X[k];
      if (Y[k] < miny) miny = Y[k];
      if (Y[k] > maxy) maxy = Y[k];
    }
    // tyhjennä edellinen ala
    for (let yy = alue[1]; yy < alue[3]; yy++) { const o = yy * lev; kuva.fill(0, (o + alue[0]) * 4, (o + alue[2]) * 4); syv.fill(-1e9, o + alue[0], o + alue[2]); }
    const vanha = alue;
    alue = [Math.max(0, Math.floor(minx) - 1), Math.max(0, Math.floor(miny) - 1), Math.min(lev, Math.ceil(maxx) + 2), Math.min(kork, Math.ceil(maxy) + 2)];
    if (alue[2] < alue[0]) alue[2] = alue[0];
    if (alue[3] < alue[1]) alue[3] = alue[1];
    for (let yy = alue[1]; yy < alue[3]; yy++) { const o = yy * lev; syv.fill(-1e9, o + alue[0], o + alue[2]); }
    for (let j = 0; j < MY; j++) for (let i = 0; i < MX; i++) { const k = j * m1 + i; kolmio(k, k + 1, k + m1, mitta); kolmio(k + 1, k + m1 + 1, k + m1, mitta); }
    return [Math.min(vanha[0], alue[0]), Math.min(vanha[1], alue[1]), Math.max(vanha[2], alue[2]), Math.max(vanha[3], alue[3])];
  }
  return { kuva, piirra };
}

/** Noston kulku: käsi käden yli, jokainen veto alkaa nopeasti ja hidastuu. Palauttaa 0..1. */
export function veto(x: number, vetoja: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const k = x * vetoja, i = Math.floor(k), f = k - i;
  let s = f < 0.78 ? f / 0.78 : 1;
  s = s * s * (3 - 2 * s);
  return (i + 0.8 * s + 0.2 * f) / vetoja;
}

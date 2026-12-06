// ============================================================
//  Roleta do Abecedário — física da roleta (sem DOM; roda no Node)
//
//  Modelo: a roleta tem 26 pinos, um em cada divisa entre letras, e
//  gira no sentido horário. A haste fica fixa no topo e funciona como
//  uma mola: cada pino a empurra até ela escapar, o que tira energia
//  da roleta. No fim, a roleta não tem força para vencer o pino
//  seguinte, é empurrada de volta pela haste e assenta entre dois pinos.
//
//  O giro inteiro é simulado antes de começar. O planejador procura a
//  velocidade inicial cuja simulação termina na letra sorteada, então
//  a animação mostrada é a própria física, não um truque de final.
// ============================================================
import { PHYSICS, SPIN } from './config.js';

export const N = 26;
export const DELTA = (2 * Math.PI) / N;   // largura angular de uma letra
export const STEP = 1 / 240;              // intervalo entre amostras gravadas (s)
const TWO_PI = 2 * Math.PI;
const mod = (a, n) => ((a % n) + n) % n;

/** Letra (0 = A) sob a haste para o ângulo da roleta. */
export function letterAt(theta) { return mod(Math.round(-theta / DELTA), N); }

/** Posição do pino mais próximo em relação à haste em repouso (−δ/2..δ/2). */
export function nearestPin(theta) { const u = theta + DELTA / 2; return u - Math.round(u / DELTA) * DELTA; }

/**
 * Simula um giro a partir do ângulo e da velocidade iniciais.
 * @returns {{theta:Float32Array, rod:Float32Array, ticks:Array<{t:number,v:number}>, duration:number,
 *            thetaEnd:number, letter:number, turns:number, pins:number, recoiled:boolean, restGap:number, rodEnd:number}}
 */
export function simulate(theta0, omega0, P = PHYSICS, record = true) {
  const phiMax = P.ESCAPE_FRACTION * DELTA, K = P.ROD_STIFFNESS, e = P.ROD_RETURN, ac = P.FRICTION, c1 = P.DRAG;
  const wn = TWO_PI * P.ROD_FREQUENCY, Kf = wn * wn, cf = 2 * P.ROD_DAMPING * wn;
  let th = theta0, w = omega0, phi = 0, phiV = 0, t = 0;
  let pinId = null, side = 0, stopped = 0, recoiled = false, pins = 0, lastMove = 0;
  { const p = nearestPin(th); if (Math.abs(p) <= phiMax) { pinId = Math.round((th + DELTA / 2) / DELTA); side = p < 0 ? 1 : -1; } }
  const thetas = [], rods = [], ticks = [];
  const T_MAX = 16;
  while (t < T_MAX) {
    if (record) { thetas.push(th); rods.push(phi); }
    const n = Math.min(10, Math.max(1, Math.ceil(Math.abs(w) * STEP / (0.035 * DELTA))));
    const dt = STEP / n;
    for (let s = 0; s < n; s++) {
      // Pino dentro do alcance da haste
      const u = th + DELTA / 2, j = Math.round(u / DELTA), pj = u - j * DELTA;
      if (pinId !== null) {
        const pk = u - pinId * DELTA;
        if (Math.abs(pk) > phiMax) {            // o pino saiu do alcance
          if ((side === 1 && pk > phiMax) || (side === -1 && pk < -phiMax)) { ticks.push({ t: t + s * dt, v: Math.abs(w) }); pins++; }
          pinId = null;
        }
      }
      if (pinId === null && Math.abs(pj) <= phiMax) { pinId = j; side = w > 0 ? 1 : w < 0 ? -1 : (pj < 0 ? 1 : -1); }
      // Haste solta (mola amortecida)
      phiV += (-Kf * phi - cf * phiV) * dt; phi += phiV * dt;
      if (phi > phiMax) { phi = phiMax; if (phiV > 0) phiV = 0; } else if (phi < -phiMax) { phi = -phiMax; if (phiV < 0) phiV = 0; }
      // Contato com o pino: a haste não atravessa o pino
      let aRod = 0;
      if (pinId !== null) {
        const p = u - pinId * DELTA;
        if (side === 1 && phi < p) { phi = p; phiV = w; if (p > 0) aRod = -K * p * (w > 0 ? 1 : e); }
        else if (side === -1 && phi > p) { phi = p; phiV = w; if (p < 0) aRod = -K * p * (w < 0 ? 1 : e); }
      }
      // Atrito (com trava estática quando parada)
      let a;
      if (w === 0) { if (Math.abs(aRod) <= ac) a = 0; else a = aRod - Math.sign(aRod) * ac; }
      else a = aRod - Math.sign(w) * (ac + c1 * Math.abs(w));
      const wNew = w + a * dt;
      if (w !== 0 && wNew * w <= 0) w = 0; else w = wNew;
      if (w < -0.02) recoiled = true;
      th += w * dt;
    }
    t += STEP;
    if (w !== 0) { lastMove = t; stopped = 0; } else stopped += STEP;
    if (stopped > 0.3 && Math.abs(phiV) < 0.02 && stopped > 0.3) break;
  }
  if (record) { thetas.push(th); rods.push(phi); }
  return {
    theta: record ? Float32Array.from(thetas.map((x) => x - theta0)) : null, theta0,
    rod: record ? Float32Array.from(rods) : null, ticks,
    duration: lastMove, total: t, thetaEnd: th, letter: letterAt(th), turns: (th - theta0) / TWO_PI, pins, recoiled,
    restGap: Math.abs(nearestPin(th)) / DELTA, rodEnd: phi,
  };
}

/** A parada é limpa? Haste solta, longe dos pinos e com o recuo final. */
function cleanStop(r, P, needRecoil = true) {
  return Math.abs(r.rodEnd) < 0.004 && r.restGap >= P.REST_MARGIN && (!needRecoil || r.recoiled);
}

/** Velocidade inicial cuja simulação dura cerca de `seconds`. */
function speedForDuration(theta0, seconds, P) {
  let lo = 0.5, hi = 40;
  for (let i = 0; i < 22; i++) { const mid = (lo + hi) / 2; if (simulate(theta0, mid, P, false).duration < seconds) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

/**
 * Procura, perto de `base`, a velocidade inicial que termina na letra pedida com parada limpa.
 * `accept(r)` filtra por duração, voltas etc.
 */
function search(theta0, target, base, span, P, accept, count = 360) {
  const step = (2 * span) / count, cache = new Map();
  const run = (w0) => simulate(theta0, w0, P, false);
  const good = (r) => (target === null || r.letter === target) && cleanStop(r, P) && accept(r);
  // Varre de dentro para fora: a primeira solução é a mais próxima da força pedida
  for (let i = 0; i <= count / 2; i++) {
    for (const sgn of i === 0 ? [1] : [1, -1]) {
      const w0 = base + sgn * i * step;
      if (w0 <= 0.2) continue;
      const r = run(w0); cache.set(sgn * i, r);
      if (good(r)) return { w0 };
      // Caiu na letra certa mas sem parada limpa: procura fino em volta
      if (target !== null && r.letter === target) for (let k = 1; k < 8; k++) for (const d of [k, -k]) { const w1 = w0 + (d * step) / 8; const r1 = run(w1); if (good(r1)) return { w0: w1 }; }
    }
  }
  return null;
}

/**
 * Planeja um giro válido que termina na letra sorteada.
 * @param {number} theta0  ângulo atual da roleta
 * @param {number} target  letra sorteada (0 = A … 25 = Z)
 * @param {number} force   0 (mínima) a 1 (máxima)
 * @param {{reduced?:boolean}} [opts]  giro curto (movimento reduzido)
 */
export function planSpin(theta0, target, force, opts = {}, P = PHYSICS, S = SPIN) {
  force = Math.min(1, Math.max(0, force));
  let plan = null;
  if (opts.reduced) {
    const base = speedForDuration(theta0, S.REDUCED_MAX_SECONDS * 0.7, P);
    const found = search(theta0, target, base, base * 0.75, P, (r) => r.duration <= S.REDUCED_MAX_SECONDS && r.turns > 0.25);
    if (found) plan = simulate(theta0, found.w0, P);
  } else {
    const seconds = S.WEAKEST_SECONDS + (S.STRONGEST_SECONDS - S.WEAKEST_SECONDS) * force;
    const base = speedForDuration(theta0, seconds, P);
    const accept = (r) => r.duration >= S.MIN_SECONDS && r.duration <= S.MAX_SECONDS && r.turns >= S.MIN_TURNS;
    // Meia volta para cada lado cobre as 26 letras; alarga se não achar
    const ref = simulate(theta0, base, P, false);
    const perRad = Math.max(0.02, (simulate(theta0, base * 1.03, P, false).turns - ref.turns) * TWO_PI / (base * 0.03));
    const half = (Math.PI * 1.15) / perRad;
    const found = search(theta0, target, base, half, P, accept) || search(theta0, target, base, half * 1.8, P, accept, 560) || search(theta0, target, base, half * 3.2, P, accept, 1400);
    if (found) plan = simulate(theta0, found.w0, P);
  }
  if (!plan) plan = fallbackSpin(theta0, target, opts.reduced ? 2.4 : SPIN.MIN_SECONDS + (SPIN.MAX_SECONDS - SPIN.MIN_SECONDS) * force, opts.reduced ? 1 : Math.max(S.MIN_TURNS, 2 + Math.round(force * 4)));
  plan.target = target; plan.force = force; plan.valid = true;
  return plan;
}

/** Giro fraco: anda poucas letras e para (não sorteia nada). */
export function planWeakSpin(theta0, P = PHYSICS) {
  let options = [];
  for (let w0 = 1.0; w0 <= 2.6; w0 += 0.02) { const r = simulate(theta0, w0, P, false); if (cleanStop(r, P) && r.pins >= 2 && r.pins <= 5) options.push(w0); }
  if (!options.length) for (let w0 = 0.8; w0 <= 3.2; w0 += 0.02) { const r = simulate(theta0, w0, P, false); if (cleanStop(r, P, false) && r.pins >= 1 && r.pins <= 6) options.push(w0); }
  const w0 = options.length ? options[Math.floor(options.length / 2)] : 1.6;
  const plan = simulate(theta0, w0, P);
  plan.valid = false; plan.target = null; plan.force = 0;
  return plan;
}

/**
 * Reserva: trajetória calculada (sem simulação) que termina no meio da letra, com um
 * pequeno avanço e recuo no fim. Só é usada se a busca não achar solução com os
 * parâmetros atuais (por exemplo, depois de uma calibração extrema).
 */
export function fallbackSpin(theta0, target, seconds, turns) {
  const phiMax = PHYSICS.ESCAPE_FRACTION * DELTA;
  // Repouso: haste a 35 % da letra depois do pino que ela não conseguiu passar
  let end = -(target * DELTA) + 0.15 * DELTA;
  end += Math.ceil((theta0 + turns * TWO_PI - end) / TWO_PI) * TWO_PI;
  const peak = end + 0.35 * DELTA + phiMax * 0.8;               // encosta no pino e o empurra
  const tBack = 0.5, tRun = Math.max(1.2, seconds - tBack), samples = Math.ceil((tRun + tBack + 0.3) / STEP);
  const theta = new Float32Array(samples + 1), rod = new Float32Array(samples + 1), ticks = [];
  let lastPin = Math.floor((theta0 + DELTA / 2 - phiMax) / DELTA);
  for (let i = 0; i <= samples; i++) {
    const t = i * STEP; let th;
    if (t <= tRun) { const k = t / tRun; th = theta0 + (peak - theta0) * (1 - Math.pow(1 - k, 2.4)); }
    else { const k = Math.min(1, (t - tRun) / tBack); th = peak + (end - peak) * (k * k * (3 - 2 * k)); }
    theta[i] = th - theta0;
    const pin = Math.floor((th + DELTA / 2 - phiMax) / DELTA);
    if (pin > lastPin) { ticks.push({ t, v: (peak - theta0) / tRun * Math.pow(1 - Math.min(1, t / tRun), 1.4) * 2.4 }); lastPin = pin; }
    const p = nearestPin(th); rod[i] = p > 0 && p <= phiMax ? p : 0;
  }
  return { theta, rod, ticks, theta0, duration: tRun + tBack, total: samples * STEP, thetaEnd: end, letter: letterAt(end), turns: (end - theta0) / TWO_PI, pins: ticks.length, recoiled: true, restGap: Math.abs(nearestPin(end)) / DELTA, rodEnd: 0, fallback: true };
}

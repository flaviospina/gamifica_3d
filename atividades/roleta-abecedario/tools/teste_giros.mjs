// Teste dos giros: simula giros válidos em sequência (cada um começa onde o anterior parou)
// e confere letra, parada limpa, duração e voltas.  Uso: node tools/teste_giros.mjs [quantidade]
import { planSpin, planWeakSpin, letterAt, nearestPin, DELTA } from '../js/fisica.js';
import { PHYSICS, SPIN } from '../js/config.js';

const total = Number(process.argv[2]) || 200;
let theta = 0.37, fails = 0, fallbacks = 0, ms = 0, maxMs = 0, used = new Set();
const durations = [], gaps = [];
for (let i = 0; i < total; i++) {
  if (used.size >= 26) used.clear();
  const free = [...Array(26).keys()].filter((l) => !used.has(l));
  const target = free[Math.floor(Math.random() * free.length)], force = Math.random();
  const t0 = performance.now();
  const p = planSpin(theta, target, force);
  const dt = performance.now() - t0; ms += dt; maxMs = Math.max(maxMs, dt);
  const end = p.theta0 + p.theta[p.theta.length - 1];
  const problems = [];
  if (letterAt(end) !== target) problems.push(`letra ${letterAt(end)} ≠ sorteada ${target}`);
  if (Math.abs(nearestPin(end)) / DELTA < PHYSICS.REST_MARGIN - 1e-6) problems.push(`haste a ${(Math.abs(nearestPin(end)) / DELTA).toFixed(2)} de um pino`);
  if (Math.abs(p.rod[p.rod.length - 1]) > 0.004) problems.push('haste envergada no fim');
  if (p.duration < SPIN.MIN_SECONDS || p.duration > SPIN.MAX_SECONDS) problems.push(`duração ${p.duration.toFixed(2)} s`);
  if (p.turns < SPIN.MIN_TURNS) problems.push(`${p.turns.toFixed(2)} voltas`);
  if (!p.recoiled) problems.push('sem recuo final');
  if (p.fallback) fallbacks++;
  if (problems.length) { fails++; console.log(`giro ${i + 1} (força ${force.toFixed(2)}): ${problems.join('; ')}`); }
  durations.push(p.duration); gaps.push(Math.abs(nearestPin(end)) / DELTA);
  used.add(target); theta = end;
}
// Giros fracos: param limpos e andam poucas letras
let weakFails = 0;
for (let i = 0; i < 40; i++) { const w = planWeakSpin(theta); const end = w.theta0 + w.theta[w.theta.length - 1]; if (Math.abs(nearestPin(end)) / DELTA < PHYSICS.REST_MARGIN - 1e-6 || w.pins > 6 || w.duration > 3.5) weakFails++; theta = end; }
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
console.log(`${total} giros válidos: ${fails} com problema, ${fallbacks} pela trajetória de reserva.`);
console.log(`duração ${Math.min(...durations).toFixed(2)} a ${Math.max(...durations).toFixed(2)} s (média ${avg(durations).toFixed(2)}); distância da haste ao pino mais próximo: mínima ${Math.min(...gaps).toFixed(2)}, média ${avg(gaps).toFixed(2)} da letra.`);
console.log(`planejamento: média ${(ms / total).toFixed(0)} ms, pior ${maxMs.toFixed(0)} ms. Giros fracos com problema: ${weakFails} de 40.`);
process.exit(fails || weakFails ? 1 : 0);

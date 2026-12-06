// ============================================================
//  Roleta do Abecedário — confete da vitória (canvas)
//  Animação por tempo real (delta time). Não roda quando o
//  navegador pede movimento reduzido.
// ============================================================

const COLORS = ['#E0A537', '#D9433B', '#286456', '#3E7CB1', '#9B59B6', '#EE8B3A', '#FBF7EF'];
const PIECES = 150;
const SECONDS = 4.2;

let running = 0;

/**
 * Solta o confete sobre a tela.
 * @param {HTMLCanvasElement} canvas  canvas fixo que cobre a página
 */
export function confetti(canvas) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d'); if (!ctx) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1), w = window.innerWidth, h = window.innerHeight;
  canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
  canvas.classList.add('ativo');
  const run = ++running;

  const pieces = Array.from({ length: PIECES }, (_, i) => {
    const left = i % 2 === 0;                                    // sai dos dois lados, para o centro
    const angle = 0.25 + Math.random() * 0.75, speed = h * (0.75 + Math.random() * 0.75);
    return {
      x: left ? -10 : w + 10, y: h * (0.55 + Math.random() * 0.3),
      vx: (left ? 1 : -1) * Math.sin(angle) * speed * 0.75, vy: -Math.cos(angle) * speed,
      size: 7 + Math.random() * 8, color: COLORS[i % COLORS.length],
      spin: Math.random() * 6.28, spinSpeed: (Math.random() - 0.5) * 12, sway: Math.random() * 6.28, delay: Math.random() * 0.35,
    };
  });

  let last = performance.now(), elapsed = 0;
  const frame = (now) => {
    if (run !== running) return;                                  // outro confete começou
    const dt = Math.min(0.05, (now - last) / 1000); last = now; elapsed += dt;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const fade = Math.max(0, Math.min(1, (SECONDS - elapsed) / 0.9));
    for (const p of pieces) {
      if (elapsed < p.delay) continue;
      p.vy += h * 1.15 * dt;                                       // gravidade
      p.vx *= 1 - 0.9 * dt; p.vy *= 1 - 0.35 * dt;                 // resistência do ar
      p.sway += 3 * dt;
      p.x += (p.vx + Math.sin(p.sway) * 40) * dt; p.y += p.vy * dt; p.spin += p.spinSpeed * dt;
      ctx.save();
      ctx.globalAlpha = fade; ctx.translate(p.x, p.y); ctx.rotate(p.spin);
      ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    if (elapsed < SECONDS) { requestAnimationFrame(frame); return; }
    ctx.clearRect(0, 0, w, h); canvas.classList.remove('ativo');
  };
  requestAnimationFrame(frame);
}

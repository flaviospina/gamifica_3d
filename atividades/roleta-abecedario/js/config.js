// ============================================================
//  Roleta do Abecedário — constantes de calibração
//  Altere aqui para mudar a sensação do botão e do giro.
// ============================================================

/** Botão GIRAR: tempos de pressão (em segundos). */
export const BUTTON = {
  WEAK_BELOW: 0.5,   // segurou menos que isto = giro fraco (não vale)
  MAX_AT: 2.0,       // a partir daqui a força é máxima
};

/** Duração do giro válido (em segundos), da força mínima à máxima. */
export const SPIN = {
  MIN_SECONDS: 4.0,       // limites aceitos para um giro válido
  MAX_SECONDS: 8.0,
  WEAKEST_SECONDS: 4.6,   // duração-alvo com a força mínima válida
  STRONGEST_SECONDS: 7.7, // duração-alvo com a força máxima
  MIN_TURNS: 2,          // voltas completas mínimas de um giro válido
  REDUCED_MAX_SECONDS: 3.2, // giro curto para "prefers-reduced-motion"
};

/** Física da roleta. Ângulos em radianos, tempo em segundos. */
export const PHYSICS = {
  ESCAPE_FRACTION: 0.45,  // quanto a haste enverga antes de escapar do pino (fração da largura da letra)
  ROD_STIFFNESS: 46,      // força da haste contra o pino: maior = cada pino freia mais
  ROD_RETURN: 0.5,        // quanto da energia a haste devolve no recuo final (0 a 1)
  FRICTION: 0.66,         // atrito do eixo (desaceleração constante)
  DRAG: 0.05,            // arrasto proporcional à velocidade
  ROD_FREQUENCY: 15,      // vibração da haste solta (Hz)
  ROD_DAMPING: 0.16,      // amortecimento da vibração (0 = vibra para sempre)
  REST_MARGIN: 0.2,       // distância mínima da haste a qualquer pino ao parar (fração da letra)
};

/** Sons. */
export const AUDIO = {
  VOLUME: 0.8,
  TICK_VOLUME: 0.55,
  MIN_TICK_INTERVAL: 0.016, // limita os "tec" simultâneos em alta velocidade (s)
  APPLAUSE_FILE: '',        // ex.: 'assets/audio/palmas.mp3'. Vazio = palmas sintetizadas
};

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

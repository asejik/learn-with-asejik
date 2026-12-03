// The Lottie player for animation screens: the light build (SVG only), in its
// own chunk, downloaded only when the learner taps Play.

/** Compressed download size shown on the Play button; lib/animation.test.ts keeps it honest */
export const LOTTIE_PLAYER_KB = 46;

export const loadLottiePlayer = () =>
  import("lottie-web/build/player/lottie_light").then((module) => module.default);

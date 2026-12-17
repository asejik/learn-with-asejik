// The Lottie player for animation screens: the light build (SVG only), in its
// own chunk, downloaded only when the learner taps Play.

/** Compressed download size shown on the Play button; lib/animation.test.ts keeps it honest */
export const LOTTIE_PLAYER_KB = 46;

/** Seconds a learner needs for a caption: about 2 plus 0.3 a word, never under 3 */
export const readingSeconds = (caption: string) =>
  Math.max(3, 2 + 0.3 * caption.trim().split(/\s+/).length);

export const loadLottiePlayer = () =>
  import("lottie-web/build/player/lottie_light").then((module) => module.default);

/**
 * Answer order for question screens. Each showing of a question gets its own
 * order, so two learners (or one learner on a retry) see the answers in
 * different places and cannot learn them by position. Answers are always
 * checked by id or text, never by place, so the order never changes what is right.
 */

/** A copy of `items` in random order (Fisher-Yates). */
export function shuffled<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * A random order of a matching screen's right column in which no item sits
 * straight across from its own pair on the left (`items` is the left order).
 */
export function shuffledApart<T>(items: readonly T[], random: () => number = Math.random): T[] {
  if (items.length < 2) return [...items];
  for (let attempt = 0; attempt < 50; attempt++) {
    const out = shuffled(items, random);
    if (out.every((item, i) => item !== items[i])) return out;
  }
  // Very unlikely to be needed: moving every item down one place always works
  return [...items.slice(1), items[0]];
}

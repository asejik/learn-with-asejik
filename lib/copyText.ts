// Copies text with the browser's clipboard. Resolves true only when the copy
// worked; a missing clipboard, a refusal or no answer within the time limit all
// resolve false, so the caller can show its press-and-hold fallback. Never throws.

export const COPY_TIMEOUT_MS = 2000;

type ClipboardLike = { writeText?: (text: string) => Promise<void> } | undefined;

export async function copyText(
  text: string,
  clipboard: ClipboardLike = typeof navigator === "undefined" ? undefined : navigator.clipboard,
  timeoutMs = COPY_TIMEOUT_MS
): Promise<boolean> {
  if (!clipboard || typeof clipboard.writeText !== "function") return false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timedOut = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => resolve(false), timeoutMs);
  });
  try {
    const copied = clipboard.writeText(text).then(
      () => true,
      () => false
    );
    return await Promise.race([copied, timedOut]);
  } catch {
    // writeText can throw synchronously in some browsers instead of rejecting
    return false;
  } finally {
    clearTimeout(timer);
  }
}

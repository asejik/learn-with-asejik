// Asks the service worker to save a page and every build file it has loaded so
// far, so they stay available offline (see public/sw.js, "save the page the
// learner is on"). Call it again after loading code on demand, such as the
// animation player, so that code is kept with the page too.
export async function saveThisPageForOffline(
  pathname: string,
  isCancelled: () => boolean = () => false
): Promise<void> {
  if (!("serviceWorker" in navigator)) return;
  const registration = await navigator.serviceWorker.ready;
  const worker = navigator.serviceWorker.controller ?? registration.active;
  if (isCancelled() || !worker) return;
  const buildFilePrefix = `${window.location.origin}/_next/static/`;
  const assets = performance
    .getEntriesByType("resource")
    .map((entry) => entry.name)
    .filter((name) => name.startsWith(buildFilePrefix));
  worker.postMessage({ type: "SAVE_PAGE", page: pathname, assets });
}

/**
 * Saves the page again whenever a build file finishes loading without passing
 * through the service worker (workerStart is 0). That happens on a first visit
 * before the worker takes control, including downloads that start before and
 * end after; the worker cannot save those itself. Returns a stop function.
 */
export function saveFilesThatBypassTheWorker(getPathname: () => string): () => void {
  if (!("serviceWorker" in navigator) || typeof PerformanceObserver === "undefined") return () => {};
  const buildFilePrefix = `${window.location.origin}/_next/static/`;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const observer = new PerformanceObserver((list) => {
    const missed = list
      .getEntries()
      .some((e) => e.name.startsWith(buildFilePrefix) && (e as PerformanceResourceTiming).workerStart === 0);
    if (!missed) return;
    // One message for a burst of files; each message sends the full list
    clearTimeout(timer);
    timer = setTimeout(() => {
      saveThisPageForOffline(getPathname()).catch((err) => {
        console.warn("[PWA] Could not save this page for offline use:", err);
      });
    }, 500);
  });
  observer.observe({ type: "resource", buffered: false });
  return () => {
    clearTimeout(timer);
    observer.disconnect();
  };
}

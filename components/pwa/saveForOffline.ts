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

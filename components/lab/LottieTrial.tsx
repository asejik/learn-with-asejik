"use client";

import { useEffect, useRef, useState } from "react";
import { Clapperboard, Download, Pause, Play, RotateCcw } from "lucide-react";
import type { AnimationItem } from "lottie-web";

// Trial only (lab page): plays the card swap as a Lottie animation, to
// compare with the scene player. The player and the animation download only
// after the learner taps, and the real downloaded size is shown afterwards.

const ANIMATION_URL = "/lab/card-swap.json";
const LOAD_TIMEOUT_MS = 15_000;
// shortcut: estimate measured on 2026-12-03 (lottie-web light build 46 KB + animation 2 KB, compressed); the page shows the real figure after loading
const ESTIMATED_KB = 50;

type Marker = { tm: number; cm: string; dr: number };
type Status = "idle" | "loading" | "ready" | "error";

function downloadedKb(since: number): number {
  const bytes = performance
    .getEntriesByType("resource")
    .filter((entry) => entry.startTime >= since)
    .reduce((sum, entry) => sum + ((entry as PerformanceResourceTiming).transferSize || 0), 0);
  return Math.round(bytes / 1024);
}

export default function LottieTrial({ captions }: { captions: string[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const animation = useRef<AnimationItem | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [sizeKb, setSizeKb] = useState<number | null>(null);
  const [caption, setCaption] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => animation.current?.destroy(), []);

  const load = async () => {
    if (!stage.current) return;
    setStatus("loading");
    setError("");
    const started = performance.now();
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), LOAD_TIMEOUT_MS);
    try {
      const [{ default: lottie }, response] = await Promise.all([
        import("lottie-web/build/player/lottie_light"),
        fetch(ANIMATION_URL, { signal: abort.signal }),
      ]);
      if (!response.ok) throw new Error(`The animation file did not load (status ${response.status}).`);
      const data = await response.json();
      const markers: Marker[] = Array.isArray(data.markers) ? data.markers : [];
      if (markers.length !== captions.length) {
        throw new Error(`The animation has ${markers.length} caption points but there are ${captions.length} captions.`);
      }
      const anim = lottie.loadAnimation({
        container: stage.current,
        renderer: "svg",
        loop: false,
        autoplay: true,
        animationData: data,
      });
      anim.addEventListener("enterFrame", () => {
        const frame = anim.currentFrame;
        setCaption(markers.reduce((found, m, i) => (frame >= m.tm ? i : found), 0));
      });
      anim.addEventListener("complete", () => setPlaying(false));
      animation.current = anim;
      setPlaying(true);
      setStatus("ready");
      // Let the browser finish recording the downloads before adding them up
      setTimeout(() => setSizeKb(downloadedKb(started)), 500);
    } catch (problem) {
      setStatus("error");
      setError(
        abort.signal.aborted
          ? "The download took too long. Check your connection and try again."
          : problem instanceof Error
            ? problem.message
            : "The animation could not load."
      );
    } finally {
      clearTimeout(timer);
    }
  };

  const toggle = () => {
    const anim = animation.current;
    if (!anim) return;
    if (playing) {
      anim.pause();
      setPlaying(false);
    } else if (anim.currentFrame >= anim.totalFrames - 1) {
      anim.goToAndPlay(0, true);
      setPlaying(true);
    } else {
      anim.play();
      setPlaying(true);
    }
  };

  const finished = status === "ready" && !playing && caption === captions.length - 1;
  const button =
    "min-h-tap px-4 rounded-full border border-slate-300 bg-white text-sm font-bold text-slate-800 shadow-2xs transition hover:border-brand-600 hover:bg-brand-50 flex items-center justify-center gap-1.5";

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Clapperboard className="w-4 h-4 text-brand-600" aria-hidden="true" />
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Watch how it happens</span>
      </div>

      <div className="relative rounded-2xl bg-surface-read p-2">
        {/* Lottie draws its SVG here */}
        <div ref={stage} className="aspect-[360/262] w-full" aria-hidden="true" />
        {status !== "ready" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
            {status === "error" && (
              <p className="text-sm font-semibold text-amber-900" role="alert">
                {error}
              </p>
            )}
            <button type="button" className={button} onClick={load} disabled={status === "loading"}>
              <Download className="w-4 h-4" aria-hidden="true" />
              {status === "loading"
                ? "Loading…"
                : status === "error"
                  ? "Try again"
                  : `Play animation (about ${ESTIMATED_KB} KB)`}
            </button>
          </div>
        )}
      </div>

      {status === "ready" && (
        <>
          <p className="min-h-[3.5rem] text-base sm:text-lg leading-relaxed text-slate-900" aria-live="polite">
            <span className="font-bold">
              {caption + 1} of {captions.length}.
            </span>{" "}
            {captions[caption]}
          </p>
          <button type="button" className={`${button} w-full`} onClick={toggle}>
            {playing ? (
              <>
                <Pause className="w-4 h-4" aria-hidden="true" /> Pause
              </>
            ) : finished ? (
              <>
                <RotateCcw className="w-4 h-4" aria-hidden="true" /> Watch again
              </>
            ) : (
              <>
                <Play className="w-4 h-4" aria-hidden="true" /> Play
              </>
            )}
          </button>
          {sizeKb !== null && (
            <p className="text-sm text-slate-600">
              Downloaded for this animation: {sizeKb} KB{sizeKb === 0 ? " (already saved on this device)" : ""}.
            </p>
          )}
        </>
      )}
    </div>
  );
}

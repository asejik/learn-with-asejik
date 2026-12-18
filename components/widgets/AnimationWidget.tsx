"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clapperboard, Download, Pause, Play, RotateCcw } from "lucide-react";
import type { AnimationItem } from "lottie-web";
import type { AnimationWidgetData } from "@/lib/schema";
import { LOTTIE_PLAYER_KB, loadLottiePlayer, readingSeconds } from "@/lib/animation";
import { saveThisPageForOffline } from "@/components/pwa/saveForOffline";
import type { BaseWidgetProps, ExploredHandler } from "./types";

const LOAD_TIMEOUT_MS = 15_000;

type Status = "idle" | "loading" | "ready" | "error";

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

// A short Lottie animation with captions. The opening picture shows first; the
// player downloads only when the learner taps (its size is on the button) and
// is then kept for offline use. Arrows jump between the captioned moments,
// with or without the player.
// Reaching the end finishes the screen with an Info outcome: nothing to get wrong.
export default function AnimationWidget({
  data,
  onExplored,
}: BaseWidgetProps<AnimationWidgetData> & { onExplored: ExploredHandler }) {
  const stage = useRef<HTMLDivElement>(null);
  const animation = useRef<AnimationItem | null>(null);
  const finished = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [caption, setCaption] = useState(0);
  const [playing, setPlaying] = useState(false);

  const markers = data.animation.markers;
  const last = markers.length - 1;

  useEffect(() => () => animation.current?.destroy(), []);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onExplored({ heading: "All steps seen", explanation: data.explanation, bonusFact: data.bonusFact });
  }, [onExplored, data.explanation, data.bonusFact]);

  // Shows moment i as a still: its last frame, when its action is complete
  const show = useCallback(
    (i: number) => {
      const moment = markers[i];
      animation.current?.goToAndStop(moment.tm + moment.dr - 1, true);
      setCaption(i);
      if (i === last) finish();
    },
    [markers, last, finish]
  );

  // Reduced motion: Play steps through the moments as still pictures, each long enough to read its caption
  const stepping = status === "ready" && reducedMotion && playing && caption < last;
  useEffect(() => {
    if (!stepping) return;
    const timer = setTimeout(() => show(caption + 1), readingSeconds(data.captions[caption]) * 1000);
    return () => clearTimeout(timer);
  }, [stepping, caption, show, data.captions]);

  const load = async () => {
    if (!stage.current || status === "loading") return;
    setStatus("loading");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      const lottie = await withTimeout(loadLottiePlayer(), LOAD_TIMEOUT_MS);
      const anim = lottie.loadAnimation({
        container: stage.current,
        renderer: "svg",
        loop: false,
        autoplay: !reduced,
        // The player changes the data it is given, so it gets its own copy
        animationData: structuredClone(data.animation),
      });
      // A moment shorter than its caption's reading time plays slower, so the caption can be read
      const speeds = markers.map((m, i) => Math.min(1, m.dr / data.animation.fr / readingSeconds(data.captions[i])));
      anim.addEventListener("enterFrame", () => {
        const frame = anim.currentFrame;
        const moment = markers.reduce((found, m, i) => (frame >= m.tm ? i : found), 0);
        if (anim.playSpeed !== speeds[moment]) anim.setSpeed(speeds[moment]);
        setCaption(moment);
      });
      anim.addEventListener("complete", () => {
        setPlaying(false);
        finish();
      });
      animation.current = anim;
      setReducedMotion(reduced);
      if (reduced) anim.goToAndStop(markers[0].tm + markers[0].dr - 1, true);
      setPlaying(true);
      setStatus("ready");
      // Keep the player with this lesson for offline use
      saveThisPageForOffline(window.location.pathname).catch((err) =>
        console.warn("[Animation] Could not keep the player for offline use:", err)
      );
    } catch (err) {
      console.warn("[Animation] The player did not load:", err);
      setStatus("error");
    }
  };

  const atEnd = caption === last && !playing;

  const toggle = () => {
    const anim = animation.current;
    if (!anim) return;
    if (playing) {
      if (!reducedMotion) anim.pause();
      setPlaying(false);
      return;
    }
    if (atEnd) {
      if (reducedMotion) show(0);
      else anim.goToAndPlay(0, true);
    } else if (!reducedMotion) {
      anim.play();
    }
    setPlaying(true);
  };

  const step = (by: number) => {
    if (!reducedMotion) animation.current?.pause();
    setPlaying(false);
    show(Math.min(Math.max(caption + by, 0), last));
  };

  const button =
    "min-h-tap min-w-tap px-4 rounded-full border-2 border-slate-900 bg-white text-sm font-bold text-slate-800 shadow-pop-sm transition hover:bg-brand-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5";

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Clapperboard className="w-4 h-4 text-brand-600" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Watch how it happens</span>
        </div>
        <p className="text-sm font-semibold text-slate-700">{data.instruction}</p>
      </div>

      <div className="rounded-2xl bg-surface-read p-2">
        {/* The opening picture keeps the box its size; the player draws over it. The caption carries the meaning. */}
        {/* Same cap as diagrams, so on wide screens the controls stay in view */}
        <div className="relative max-w-md mx-auto" aria-hidden="true">
          <div className={status === "ready" ? "invisible" : ""} dangerouslySetInnerHTML={{ __html: data.poster }} />
          <div ref={stage} className="absolute inset-0" />
        </div>
      </div>

      <p className="min-h-[3.5rem] text-base sm:text-lg leading-relaxed text-slate-900" aria-live="polite">
        <span className="font-bold">
          {caption + 1} of {markers.length}.
        </span>{" "}
        {data.captions[caption]}
      </p>

      {status === "error" && (
        <p className="text-sm font-semibold text-amber-900" role="alert">
          The animation could not download. Check your connection and try again.
        </p>
      )}

      {/* The arrows work before the player downloads too: they step through the captions,
          so a learner who is offline or saving data can still read every moment and finish */}
      <div className="flex items-center gap-2">
        <button type="button" className={button} onClick={() => step(-1)} disabled={caption === 0} aria-label="Previous moment">
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        {status !== "ready" ? (
          <button type="button" className={`${button} flex-1`} onClick={load} disabled={status === "loading"}>
            <Download className="w-4 h-4" aria-hidden="true" />
            {status === "loading"
              ? "Downloading…"
              : status === "error"
                ? "Try again"
                : `Play animation (${LOTTIE_PLAYER_KB} KB)`}
          </button>
        ) : (
          <button type="button" className={`${button} flex-1`} onClick={toggle}>
            {playing ? (
              <>
                <Pause className="w-4 h-4" aria-hidden="true" /> Pause
              </>
            ) : atEnd ? (
              <>
                <RotateCcw className="w-4 h-4" aria-hidden="true" /> Watch again
              </>
            ) : (
              <>
                <Play className="w-4 h-4" aria-hidden="true" /> Play
              </>
            )}
          </button>
        )}
        <button type="button" className={button} onClick={() => step(1)} disabled={caption === last} aria-label="Next moment">
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

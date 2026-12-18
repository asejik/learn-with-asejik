"use client";

import { useEffect, useRef, useState } from "react";
import { Clapperboard, ChevronLeft, ChevronRight, Play, RotateCcw } from "lucide-react";
import type { SceneWidgetData } from "@/lib/schema";
import { readingSeconds } from "@/lib/animation";
import type { BaseWidgetProps, ExploredHandler } from "./types";

// A short story in still pictures. Each picture fades into the next (the fade
// switches off under reduced motion). Play moves on by itself; Back and Next
// step through by hand. Reaching the last picture finishes the screen with an
// Info outcome, like exploring a diagram: there is nothing to get wrong.
export default function SceneWidget({
  data,
  onExplored,
}: BaseWidgetProps<SceneWidgetData> & { onExplored: ExploredHandler }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const finished = useRef(false);
  const last = data.scenes.length - 1;

  useEffect(() => {
    if (index === last && !finished.current) {
      finished.current = true;
      onExplored({ heading: "Scene finished", explanation: data.explanation, bonusFact: data.bonusFact });
    }
  }, [index, last, onExplored, data.explanation, data.bonusFact]);

  // Playback stops by itself on the last picture
  const isPlaying = playing && index < last;

  useEffect(() => {
    if (!isPlaying) return;
    // Each picture stays long enough to read its caption
    const timer = setTimeout(() => setIndex((i) => Math.min(i + 1, last)), readingSeconds(data.scenes[index].caption) * 1000);
    return () => clearTimeout(timer);
  }, [isPlaying, index, last, data.scenes]);

  const play = () => {
    if (index === last) setIndex(0);
    setPlaying(true);
  };
  const step = (by: number) => {
    setPlaying(false);
    setIndex((i) => Math.min(Math.max(i + by, 0), last));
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

      {/* Pictures stacked in one cell; only the current one is visible. The caption carries the meaning. */}
      <div className="grid rounded-2xl bg-surface-read p-2" aria-hidden="true">
        {data.scenes.map((scene, i) => (
          <div
            key={scene.id}
            className={`col-start-1 row-start-1 w-full max-w-md justify-self-center transition-opacity duration-500 ${i === index ? "opacity-100" : "opacity-0"}`}
            dangerouslySetInnerHTML={{ __html: scene.svg }}
          />
        ))}
      </div>

      <p className="min-h-[3.5rem] text-base sm:text-lg leading-relaxed text-slate-900" aria-live="polite">
        <span className="font-bold">
          {index + 1} of {data.scenes.length}.
        </span>{" "}
        {data.scenes[index].caption}
      </p>

      <div className="flex items-center gap-2">
        <button type="button" className={button} onClick={() => step(-1)} disabled={index === 0} aria-label="Previous moment">
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${button} flex-1`}
          onClick={isPlaying ? () => setPlaying(false) : play}
        >
          {isPlaying ? (
            "Pause"
          ) : index === last ? (
            <>
              <RotateCcw className="w-4 h-4" aria-hidden="true" /> Watch again
            </>
          ) : (
            <>
              <Play className="w-4 h-4" aria-hidden="true" /> {index === 0 ? "Play" : "Play from here"}
            </>
          )}
        </button>
        <button type="button" className={button} onClick={() => step(1)} disabled={index === last} aria-label="Next moment">
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

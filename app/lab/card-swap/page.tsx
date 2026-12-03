import type { Metadata } from "next";
import LottieTrial from "@/components/lab/LottieTrial";
import SceneTrial from "@/components/lab/SceneTrial";
import { getLesson } from "@/lib/content";

// Trial page, not linked from the site: compares a Lottie animation with the
// scene player for the card swap in Spot Scams lesson 5. Remove both lab
// components, this page, public/lab and lottie-web once the owner decides.

export const metadata: Metadata = {
  title: "Trial: card swap animation",
  robots: { index: false, follow: false },
};

const COURSE = "spot-scams";
const LESSON = "05-buying-selling-paying";
const SCREEN = "l5-s6b";

export default function CardSwapTrialPage() {
  const screen = getLesson(COURSE, LESSON).screens.find((s) => s.id === SCREEN);
  if (!screen || screen.widgetType !== "scene") {
    throw new Error(`Screen ${SCREEN} in ${COURSE}/${LESSON} is missing or is not a scene.`);
  }
  const data = screen.widgetData;
  const sceneKb = Math.round(new TextEncoder().encode(JSON.stringify(data)).length / 1024);

  return (
    <main className="max-w-2xl w-full mx-auto px-4 py-8 space-y-10">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Trial page, not linked anywhere</p>
        <h1 className="font-display text-3xl font-bold text-slate-900">{screen.title}: two ways</h1>
        <p className="text-base leading-relaxed text-slate-700">
          The same story told twice. Compare how clear and how smooth each one feels on your phone, and the data each one
          costs.
        </p>
      </header>

      <section className="space-y-3" aria-labelledby="lottie-heading">
        <h2 id="lottie-heading" className="text-lg font-bold text-slate-900">
          A. Lottie animation (moving drawings)
        </h2>
        <p className="text-sm text-slate-600">Downloads its player and the animation only when you tap.</p>
        <LottieTrial captions={data.scenes.map((s) => s.caption)} />
      </section>

      <section className="space-y-3" aria-labelledby="scene-heading">
        <h2 id="scene-heading" className="text-lg font-bold text-slate-900">
          B. Scene player (in lesson 5 now)
        </h2>
        <p className="text-sm text-slate-600">
          Still pictures that fade into each other. About {sceneKb} KB, already part of the lesson.
        </p>
        <SceneTrial screenId={screen.id} data={data} />
      </section>
    </main>
  );
}

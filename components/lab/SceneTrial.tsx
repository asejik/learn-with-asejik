"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import SceneWidget from "@/components/widgets/SceneWidget";
import type { SceneWidgetData } from "@/lib/schema";

// Trial only (lab page): the scene player as it runs in lesson 5, with its
// closing explanation shown underneath instead of in the feedback panel.
export default function SceneTrial({ screenId, data }: { screenId: string; data: SceneWidgetData }) {
  const [explanation, setExplanation] = useState("");
  const finish = (result: { explanation: string }) => setExplanation(result.explanation);

  return (
    <div className="space-y-4">
      <SceneWidget screenId={screenId} data={data} isAnswered={false} onSubmitAnswer={finish} onExplored={finish} />
      {explanation && (
        <p className="flex gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm leading-relaxed text-slate-800">
          <Info className="w-4 h-4 mt-0.5 shrink-0 text-sky-600" aria-hidden="true" />
          {explanation}
        </p>
      )}
    </div>
  );
}

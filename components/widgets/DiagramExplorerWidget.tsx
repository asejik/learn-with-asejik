"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Info, Compass, CheckCircle2 } from "lucide-react";
import { BaseWidgetProps, ExploredHandler } from "./types";
import { z } from "zod";
import { DiagramExplorerWidgetDataSchema } from "@/lib/schema";

type DiagramData = z.infer<typeof DiagramExplorerWidgetDataSchema>;

// Exploring is not a test, so finishing reports an Info outcome
// (onExplored), never a correct answer.
export default function DiagramExplorerWidget({
  data,
  onExplored,
  isAnswered,
}: BaseWidgetProps<DiagramData> & { onExplored: ExploredHandler }) {
  const [activeNodeId, setActiveNodeId] = useState<string>(
    data.nodes[0]?.id || ""
  );
  const [visitedNodeIds, setVisitedNodeIds] = useState<string[]>([
    data.nodes[0]?.id || "",
  ]);

  const activeNode =
    data.nodes.find((n) => n.id === activeNodeId) || data.nodes[0];
  const allNodesVisited = data.nodes.every((n) => visitedNodeIds.includes(n.id));
  const remaining = data.nodes.length - visitedNodeIds.length;

  // Highlight the shape of the chosen step in the diagram (see .diagram-canvas in globals.css).
  const canvasRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const shapes = canvas.querySelectorAll<SVGElement>("[data-node]");
    shapes.forEach((el) => el.classList.toggle("is-active", el.dataset.node === activeNode?.id));
    canvas.classList.toggle("has-active", shapes.length > 0);
  }, [activeNode?.id]);

  const handleSelectNode = (nodeId: string) => {
    setActiveNodeId(nodeId);
    if (!visitedNodeIds.includes(nodeId)) {
      const updated = [...visitedNodeIds, nodeId];
      setVisitedNodeIds(updated);

      // The final unexplored step completes the screen
      if (data.nodes.every((n) => updated.includes(n.id))) {
        onExplored({ heading: "All parts explored", explanation: data.completionMessage, bonusFact: data.completionBonusFact });
      }
    }
  };

  const handleCompleteManual = () => {
    if (!allNodesVisited || isAnswered) return;
    onExplored({ heading: "All parts explored", explanation: data.completionMessage, bonusFact: data.completionBonusFact });
  };

  return (
    <div className="space-y-5">
      {/* Header & Instruction */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-brand-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Interactive Diagram Explorer
            </span>
          </div>
          <span
            className={`text-xs font-extrabold px-2.5 py-1 rounded-full transition-colors ${
              allNodesVisited
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {visitedNodeIds.length} of {data.nodes.length} Inspected
          </span>
        </div>
      </div>

      {/* SVG Diagram Canvas */}
      {data.diagramSvg && (
        <div
          ref={canvasRef}
          className="diagram-canvas p-3 bg-surface-read rounded-2xl overflow-hidden"
          dangerouslySetInnerHTML={{
            __html: data.diagramSvg,
          }}
        />
      )}

      {/* Node Selection Tabs / Pills (Thumb Ergonomics >= 44x44px) */}
      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">
          {data.instruction}
        </p>
        {/* Four parts sit 2 by 2 so none is left alone on a row */}
        <div className={`grid grid-cols-1 gap-2 ${data.nodes.length % 3 === 0 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {data.nodes.map((node) => {
            const isActive = activeNodeId === node.id;
            const isVisited = visitedNodeIds.includes(node.id);

            return (
              <button
                key={node.id}
                type="button"
                onClick={() => handleSelectNode(node.id)}
                aria-pressed={isActive}
                className={`min-h-tap p-3 rounded-xl border-2 text-sm font-bold transition flex items-center justify-between gap-2 active:scale-98 text-left ${
                  isActive
                    ? "bg-brand-400 text-slate-900 border-slate-900 shadow-pop-sm"
                    : isVisited
                    ? "bg-brand-50 text-brand-900 border-slate-400 hover:bg-brand-100"
                    : "bg-white text-slate-700 border-slate-900 shadow-pop-sm hover:bg-brand-50"
                }`}
              >
                <span className="min-w-0 break-words">{node.label}</span>
                {isVisited ? (
                  <Check
                    className={`w-3.5 h-3.5 shrink-0 stroke-[3] ${
                      isActive ? "text-white" : "text-brand-600"
                    }`}
                  />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 animate-ping" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Node Inspector Detail Card */}
      {activeNode && (
        <div aria-live="polite" className="p-4 sm:p-5 bg-sky-50 rounded-2xl border border-sky-200 space-y-2.5 animate-fadeIn">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-sky-700" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900">
              {activeNode.title}
            </h3>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed font-normal">
            {activeNode.definition}
          </p>
          {activeNode.bonusFact && (
            <div className="p-2.5 bg-white/70 rounded-xl border border-sky-100 text-sm text-slate-700 font-medium">
              <span className="font-bold text-slate-800">Key Insight: </span>
              {activeNode.bonusFact}
            </div>
          )}
        </div>
      )}

      {/* Gated Unlocking State Action */}
      {!isAnswered && (
        <div className="pt-2">
          {allNodesVisited ? (
            <button
              type="button"
              onClick={handleCompleteManual}
              className="w-full min-h-tap px-4 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 bg-brand-400 hover:bg-brand-300 text-slate-900 transition cursor-pointer border-2 border-slate-900 shadow-pop active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Continue</span>
            </button>
          ) : (
            <div className="w-full min-h-tap p-3 rounded-full bg-slate-100 border border-slate-200 text-center flex items-center justify-center gap-2 text-sm font-semibold text-slate-700">
              <span>
                Tap the {remaining === 1 ? "last one" : `other ${remaining}`} above to
                unlock Continue.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

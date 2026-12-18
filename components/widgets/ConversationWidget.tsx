"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Bot, CheckCircle2, MessageCircle, Phone, Smartphone } from "lucide-react";
import type { ConversationWidgetData } from "@/lib/schema";
import { BaseWidgetProps, CardFeedbackHandler } from "./types";
import { shuffled } from "@/lib/shuffle";

const CHANNEL_ICONS = { call: Phone, message: MessageCircle, app: Smartphone, chatbot: Bot } as const;

/**
 * A call or chat, one message at a time: the learner picks a reply, gets
 * feedback, then sees the next message. A poor reply does not end it. The
 * screen is right only if every reply was the safest one.
 */
export default function ConversationWidget({
  data,
  onSubmitAnswer,
  onCardFeedback,
  isAnswered,
  revealAnswer = false,
}: BaseWidgetProps<ConversationWidgetData> & { onCardFeedback: CardFeedbackHandler }) {
  // Chosen reply ids, one per turn
  const [picks, setPicks] = useState<string[]>([]);
  const [turn, setTurn] = useState(0);
  // Each message's replies in a new order each time the chat is shown, so the best one moves around
  const [replyOrder] = useState(() => data.turns.map((t) => shuffled(t.replies)));
  const latest = useRef<HTMLLIElement>(null);
  const total = data.turns.length;
  const ChannelIcon = CHANNEL_ICONS[data.channel];

  useEffect(() => {
    if (turn > 0) latest.current?.scrollIntoView({ block: "nearest" });
  }, [turn]);

  const choose = (replyId: string) => {
    if (picks.length > turn) return;
    const all = [...picks, replyId];
    const reply = data.turns[turn].replies.find((r) => r.id === replyId);
    if (!reply) return;
    setPicks(all);
    const isLast = turn + 1 === total;

    onCardFeedback({
      isCorrect: reply.isBest,
      explanation: reply.feedback,
      continueLabel: isLast ? "Finish" : "Next",
      onContinue: () => {
        setTurn(turn + 1);
        if (!isLast) return;
        onSubmitAnswer({
          isCorrect: data.turns.every((t, i) => t.replies.find((r) => r.id === all[i])?.isBest),
          explanation: data.explanation,
          bonusFact: data.bonusFact,
          summary: {
            right: data.turns.filter((t, i) => t.replies.find((r) => r.id === all[i])?.isBest).length,
            total,
          },
        });
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <ChannelIcon className="w-4 h-4 text-brand-600" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">{data.caller}</span>
        </div>
        <p className="text-sm font-semibold text-slate-700">{data.instruction}</p>
      </div>

      <ol className="space-y-3" aria-live="polite">
        {data.turns.slice(0, turn + 1).map((t, i) => {
          const picked = t.replies.find((r) => r.id === picks[i]);
          // From the second miss, show the best reply under each reply that was not
          const best = revealAnswer && picked && !picked.isBest ? t.replies.find((r) => r.isBest) : undefined;
          return (
            <li key={t.id} ref={i === turn ? latest : undefined} className="space-y-3">
              <p className="mr-8 rounded-2xl rounded-tl-sm bg-surface-read p-4 text-base leading-relaxed text-slate-900">
                <span className="sr-only">{data.caller}: </span>
                {t.line}
              </p>
              {picked ? (
                <>
                <div
                  className={`ml-8 flex gap-2 rounded-2xl rounded-tr-sm border p-4 text-sm leading-relaxed ${
                    picked.isBest
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-amber-300 bg-amber-50 text-amber-900"
                  }`}
                >
                  {picked.isBest ? (
                    <CheckCircle2 className="mt-0.5 w-4 h-4 shrink-0" aria-label="Best reply" />
                  ) : (
                    <AlertTriangle className="mt-0.5 w-4 h-4 shrink-0" aria-label="Not the best reply" />
                  )}
                  <span>{picked.text}</span>
                </div>
                {best && (
                  <div className="ml-8 flex gap-2 rounded-2xl rounded-tr-sm border-2 border-dashed border-emerald-600 bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-900">
                    <CheckCircle2 className="mt-0.5 w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      <span className="font-bold">Best reply: </span>
                      {best.text}
                    </span>
                  </div>
                )}
                </>
              ) : (
                !isAnswered && (
                  <div className="space-y-2.5" role="group" aria-labelledby={`reply-${t.id}`}>
                    <p id={`reply-${t.id}`} className="pt-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                      Choose a reply
                    </p>
                    {replyOrder[i].map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => choose(r.id)}
                        className="w-full min-h-tap rounded-2xl border-2 border-slate-900 bg-white p-4 text-left text-sm font-semibold text-slate-800 shadow-pop-sm transition hover:bg-brand-50"
                      >
                        {r.text}
                      </button>
                    ))}
                  </div>
                )
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

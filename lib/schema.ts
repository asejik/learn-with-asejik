import { z } from "zod";
import { findCrowdedShapes, findLabelOverflows } from "./svgLabelFit";
import { lottieMomentSvgs } from "./lottieFrames";
import { unsafeSvgProblems } from "./svgSafety";
import { formattingProblems } from "./inlineFormat";

// URL-safe name used in addresses and file names
export const SlugSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lower-case letters, digits and single hyphens only");

// Reports each repeated value (ignoring case and spacing), so a copy-paste slip
// names the exact entry
function noDuplicates(
  values: string[],
  label: string,
  ctx: z.RefinementCtx,
  path: (string | number)[]
) {
  const seen = new Set<string>();
  values.forEach((value, i) => {
    const key = value.trim().toLowerCase();
    if (seen.has(key)) {
      ctx.addIssue({ code: "custom", path: [...path, i], message: `Duplicate ${label}: "${value}"` });
    }
    seen.add(key);
  });
}

// Canonical tag normalizer
export const TagSchema = z
  .string()
  .trim()
  .min(1)
  .transform((tag) => tag.toLowerCase());

export const AITutorSchema = z.strictObject({
  recap: z.string().optional(),
  explain: z.string().optional(),
  review: z.string().optional(),
  /** A short worked example that makes the idea concrete */
  example: z.string().optional(),
  /** A step-by-step case: what happens, what goes wrong, and what to do instead */
  walkThrough: z
    .strictObject({
      title: z.string().min(1),
      steps: z.array(z.string().min(1)).min(3).max(6),
    })
    .optional(),
  /** A common mistake, or something easy to get wrong */
  watchOut: z.string().optional(),
  /** One small thing to try straight away */
  tryThis: z.string().optional(),
}).refine(
  // The drawer shows only one of these, so a second would silently disappear
  (t) => [t.recap, t.explain, t.review].filter((x) => x !== undefined).length <= 1,
  { message: "An aiTutor can have only one of recap, explain or review: the Tutor shows just one" }
);

export const GlossaryTermSchema = z.strictObject({
  term: z.string().min(1),
  definition: z.string().min(1),
  /** The term used in a real sentence or situation */
  example: z.string().optional(),
});

const GlossarySchema = z
  .array(GlossaryTermSchema)
  .superRefine((terms, ctx) =>
    noDuplicates(terms.map((t) => t.term), "glossary term", ctx, [])
  )
  .default([]);

// Lesson diagrams: every label must fit inside its shape with padding, and
// every box must keep a gap from the edge of the box it sits in
export const LessonSvgSchema = z
  .string()
  .min(1)
  .superRefine((svg, ctx) => {
    for (const problem of unsafeSvgProblems(svg)) {
      ctx.addIssue({ code: "custom", message: `Unsafe diagram markup: ${problem}` });
    }
    for (const problem of findLabelOverflows(svg)) {
      ctx.addIssue({ code: "custom", message: `Diagram label check: ${problem}` });
    }
    for (const problem of findCrowdedShapes(svg)) {
      ctx.addIssue({ code: "custom", message: `Diagram spacing check: ${problem}` });
    }
  });

// 1. Reading Widget
// Longest answer a phone shows comfortably (about five lines at 375px); keep most far shorter
const LONG_ANSWER = 160;
const CAPTION = 160;

export const ReadingWidgetDataSchema = z.strictObject({
  // Paragraphs may use "- " list lines and **bold** (lib/inlineFormat.ts), nothing else
  paragraphs: z.array(
    z.string().min(1).superRefine((p, ctx) => {
      for (const problem of formattingProblems(p)) ctx.addIssue({ code: "custom", message: `Formatting: ${problem}` });
    })
  ),
  svgIllustration: LessonSvgSchema.optional(),
  // A prompt for the learner to try in a chatbot, shown on a card with a Copy
  // button. Plain text exactly as copied: line breaks allowed, no formatting.
  prompt: z
    .string()
    .trim()
    .min(1)
    .max(600, "A prompt must be 600 characters or fewer")
    .refine((t) => !t.includes("**") && !t.includes("`"), {
      message: "A prompt is copied as plain text, so it cannot use ** or backticks",
    })
    .optional(),
  // Learner enters measurements and sees results (lib/measurementCalc.ts).
  // Each result is numbers only: measurements times a number, plus fixed cm.
  // Nothing from a lesson file is ever run as code.
  calculator: z
    .strictObject({
      sampleName: z.string().trim().min(1).max(30),
      fields: z
        .array(
          z.strictObject({
            id: z.string().regex(/^[a-z][a-z0-9-]*$/, "A measurement id is lower-case letters, numbers and dashes"),
            label: z.string().trim().min(1).max(40),
            minCm: z.number().positive(),
            maxCm: z.number().max(300),
            sampleCm: z.number(),
          })
        )
        .min(1)
        .max(12, "At most 12 measurements fit a phone screen comfortably"),
      results: z
        .array(
          z.strictObject({
            label: z.string().trim().min(1).max(60),
            add: z.array(z.strictObject({ field: z.string(), times: z.number().min(-2).max(2) })).min(1).max(6),
            plusCm: z.number().min(-100).max(200),
          })
        )
        .min(1)
        .max(8, "At most 8 results fit a phone screen comfortably"),
    })
    .superRefine((calc, ctx) => {
      const ids = new Set<string>();
      calc.fields.forEach((f, i) => {
        if (ids.has(f.id)) ctx.addIssue({ code: "custom", path: ["fields", i, "id"], message: `Two measurements use the id "${f.id}"` });
        ids.add(f.id);
        if (f.minCm >= f.maxCm) {
          ctx.addIssue({ code: "custom", path: ["fields", i], message: "The smallest value must be below the largest" });
        } else if (f.sampleCm < f.minCm || f.sampleCm > f.maxCm) {
          ctx.addIssue({ code: "custom", path: ["fields", i, "sampleCm"], message: "The sample value must be inside the range" });
        }
      });
      calc.results.forEach((r, i) => {
        for (const { field } of r.add) {
          if (!ids.has(field)) {
            ctx.addIssue({
              code: "custom",
              path: ["results", i],
              message: `"${r.label}" uses "${field}", which is not one of the measurements`,
            });
          }
        }
      });
    })
    .optional(),
});

// Answer explanations are shown whether the learner was right or wrong; the
// feedback panel heading gives the verdict. So they must not open with one.
// A verdict is the word followed by punctuation ("Correct!", "Not quite:"),
// so sentences like "Wrong credentials return 401" are still allowed.
// Swipe cards show "True"/"False" as the verdict, so those count too.
const VERDICT_OPENING =
  /^\s*(correct|incorrect|exactly|wrong|true|false|spot\s+on|well\s+done|not\s+quite|that['’]s\s+right|that['’]s\s+wrong)\s*[!.,:;—–-]/i;

export const AnswerExplanationSchema = z
  .string()
  .min(1)
  .refine((text) => !VERDICT_OPENING.test(text), {
    message:
      'Answer explanations must not start with a verdict such as "Correct!": the same text is shown after a wrong answer.',
  });

// 2. Cloze Widget (Fill-in-the-blank)
export const ClozeWidgetDataSchema = z.strictObject({
  prompt: z.string().min(1),
  template: z.string().min(1), // e.g. "An API acts as a {blank} between two applications."
  // Words sit two to a row on a phone
  options: z.array(z.string().min(1).max(24, "A fill-in word must be 24 characters or fewer")).min(2).max(6),
  correctAnswer: z.string().min(1),
  explanation: AnswerExplanationSchema,
  bonusFact: z.string().optional(),
}).superRefine((d, ctx) => {
  const blanks = d.template.split("{blank}").length - 1;
  if (blanks !== 1) {
    ctx.addIssue({
      code: "custom",
      path: ["template"],
      message: `template must contain exactly one {blank} (found ${blanks})`,
    });
  }
  noDuplicates(d.options, "option", ctx, ["options"]);
  const answer = d.correctAnswer.trim().toLowerCase();
  if (!d.options.some((o) => o.trim().toLowerCase() === answer)) {
    ctx.addIssue({
      code: "custom",
      path: ["correctAnswer"],
      message: `correctAnswer "${d.correctAnswer}" is not one of the options`,
    });
  }
});

// 3. Choice Widget (Scenario check)
export const ChoiceWidgetDataSchema = z.strictObject({
  question: z.string().min(1),
  isMultiSelect: z.boolean().default(false),
  options: z
    .array(
      z.strictObject({
        id: z.string().min(1),
        text: z.string().min(1).max(LONG_ANSWER, `An option must be ${LONG_ANSWER} characters or fewer`),
        // Shown above the words, about 275px wide on a phone: too small for readable text, so none is allowed
        svg: LessonSvgSchema.refine((svg) => !/<\s*text[\s>]/i.test(svg), {
          message: "An option picture must have no words in it: say it in the option's text instead",
        }).optional(),
      })
    )
    .min(2)
    .max(6),
  correctOptionIds: z.array(z.string().min(1)).min(1),
  explanation: AnswerExplanationSchema,
  bonusFact: z.string().optional(),
}).superRefine((d, ctx) => {
  const ids = d.options.map((o) => o.id);
  noDuplicates(ids, "option id", ctx, ["options"]);
  noDuplicates(d.correctOptionIds, "correct option id", ctx, ["correctOptionIds"]);
  d.correctOptionIds.forEach((id, i) => {
    if (!ids.includes(id)) {
      ctx.addIssue({
        code: "custom",
        path: ["correctOptionIds", i],
        message: `correct option "${id}" is not one of the options`,
      });
    }
  });
  if (!d.isMultiSelect && d.correctOptionIds.length !== 1) {
    ctx.addIssue({
      code: "custom",
      path: ["correctOptionIds"],
      message: "a single-select question needs exactly one correct option",
    });
  }
  // One picture alone would mark that option out and make the list uneven
  const withPicture = d.options.filter((o) => o.svg).length;
  if (withPicture > 0 && withPicture < d.options.length) {
    ctx.addIssue({ code: "custom", path: ["options"], message: "Give every option a picture, or none" });
  }
});

// 4. Swipe Deck Widget (True/False cards)
export const SwipeCardSchema = z.strictObject({
  id: z.string().min(1),
  statement: z.string().min(1).max(LONG_ANSWER, `A statement must be ${LONG_ANSWER} characters or fewer`),
  isTrue: z.boolean(),
  explanation: AnswerExplanationSchema,
  // Shown with "Spot on" when the learner gets this card right
  bonusFact: z.string().min(1),
});

export const SwipeDeckWidgetDataSchema = z.strictObject({
  instruction: z.string().min(1),
  cards: z.array(SwipeCardSchema).min(1).max(8),
}).superRefine((d, ctx) =>
  noDuplicates(d.cards.map((c) => c.id), "card id", ctx, ["cards"])
);

// 5. Diagram Explorer Widget
export const DiagramNodeSchema = z.strictObject({
  id: z.string().min(1),
  // A button under the drawing, two or three to a row
  label: z.string().min(1).max(28, "A diagram label must be 28 characters or fewer"),
  title: z.string().min(1),
  definition: z.string().min(1),
  bonusFact: z.string().optional(),
});

export const DiagramExplorerWidgetDataSchema = z.strictObject({
  instruction: z.string().min(1),
  diagramSvg: LessonSvgSchema,
  nodes: z.array(DiagramNodeSchema).min(1).max(6),
  /** Shown in the blue Info panel once every step has been explored */
  completionMessage: z.string().min(1),
  completionBonusFact: z.string().optional(),
}).superRefine((d, ctx) => {
  noDuplicates(d.nodes.map((n) => n.id), "node id", ctx, ["nodes"]);
  // Tapping a step highlights its shape, so every step needs one: <g data-node='node-id'>
  for (const n of d.nodes) {
    if (![`data-node='${n.id}'`, `data-node="${n.id}"`].some((attr) => d.diagramSvg.includes(attr))) {
      ctx.addIssue({ code: "custom", path: ["diagramSvg"], message: `No shape with data-node='${n.id}' in the diagram` });
    }
  }
});

// 6. Match Pairs Widget
export const MatchPairSchema = z.strictObject({
  id: z.string().min(1),
  left: z.string().min(1).max(60, "A match item must be 60 characters or fewer"),
  right: z.string().min(1).max(60, "A match item must be 60 characters or fewer"),
});

export const MatchPairsWidgetDataSchema = z.strictObject({
  instruction: z.string().min(1),
  pairs: z.array(MatchPairSchema).min(2).max(6),
  explanation: AnswerExplanationSchema,
  // Shown once every pair is matched
  bonusFact: z.string().min(1),
}).superRefine((d, ctx) => {
  noDuplicates(d.pairs.map((p) => p.id), "pair id", ctx, ["pairs"]);
  // A repeated side makes the match ambiguous
  noDuplicates(d.pairs.map((p) => p.left), "left item", ctx, ["pairs"]);
  noDuplicates(d.pairs.map((p) => p.right), "right item", ctx, ["pairs"]);
});

// 7. Conversation Widget (a call or chat with chosen replies)
export const ConversationTurnSchema = z.strictObject({
  id: z.string().min(1),
  line: z.string().min(1),
  replies: z
    .array(
      z.strictObject({
        id: z.string().min(1),
        text: z.string().min(1).max(LONG_ANSWER, `A reply must be ${LONG_ANSWER} characters or fewer`),
        isBest: z.boolean(),
        feedback: AnswerExplanationSchema,
      })
    )
    .min(2)
    .max(3),
}).superRefine((turn, ctx) => {
  noDuplicates(turn.replies.map((r) => r.id), "reply id", ctx, ["replies"]);
  if (turn.replies.filter((r) => r.isBest).length !== 1) {
    ctx.addIssue({ code: "custom", path: ["replies"], message: "each turn needs exactly one best reply" });
  }
});

export const ConversationWidgetDataSchema = z.strictObject({
  instruction: z.string().min(1),
  /** Who is speaking, e.g. "Incoming call" */
  caller: z.string().min(1),
  /** Sets the header icon: a phone call, text messages, an app screen or an AI chatbot */
  channel: z.enum(["call", "message", "app", "chatbot"]),
  turns: z.array(ConversationTurnSchema).min(2),
  explanation: AnswerExplanationSchema,
  bonusFact: z.string().min(1),
}).superRefine((d, ctx) =>
  noDuplicates(d.turns.map((t) => t.id), "turn id", ctx, ["turns"])
);

// 8. Scene Widget: a short story told in still pictures that fade from one to
// the next, each with a caption. For a trick too quick to describe in words.
export const SceneFrameSchema = z.strictObject({
  id: z.string().min(1),
  svg: LessonSvgSchema,
  caption: z.string().min(1).max(CAPTION, `A caption must be ${CAPTION} characters or fewer`),
});

// Animation: a Lottie file (content/courses/<course>/animations/), attached by
// the content loader. Only the fields the player relies on are checked.
const LottieMarkerSchema = z.looseObject({ tm: z.number().min(0), cm: z.string(), dr: z.number().positive() });
export const LottieAnimationSchema = z
  .looseObject({
    v: z.string().min(1),
    fr: z.number().positive(),
    ip: z.number().min(0),
    op: z.number().positive(),
    w: z.number().positive(),
    h: z.number().positive(),
    layers: z.array(z.looseObject({ ty: z.number() })).min(1),
    // One marker per caption, in order: captions switch on these frames
    markers: z.array(LottieMarkerSchema).min(1),
  })
  .superRefine((a, ctx) => {
    if (a.markers[0].tm !== a.ip) {
      ctx.addIssue({ code: "custom", message: "The first marker must start on the animation's first frame", path: ["markers"] });
    }
    a.markers.forEach((m, i) => {
      if (i > 0 && m.tm <= a.markers[i - 1].tm) {
        ctx.addIssue({ code: "custom", message: "Markers must be in time order", path: ["markers", i] });
      }
      if (m.tm + m.dr > a.op) {
        ctx.addIssue({ code: "custom", message: "A marker runs past the end of the animation", path: ["markers", i] });
      }
    });
    // The same label and spacing checks as lesson diagrams, on each moment's settled frame
    const { svgs, problems } = lottieMomentSvgs(a);
    for (const problem of problems) ctx.addIssue({ code: "custom", message: `Animation drawing check: ${problem}`, path: ["layers"] });
    svgs.forEach((svg, i) => {
      for (const problem of [...findLabelOverflows(svg), ...findCrowdedShapes(svg)]) {
        ctx.addIssue({ code: "custom", message: `Animation moment ${i + 1}: ${problem}`, path: ["markers", i] });
      }
    });
  });

export const AnimationWidgetDataSchema = z
  .strictObject({
    instruction: z.string().min(1),
    // Shown before the player downloads: the opening picture of the animation
    poster: LessonSvgSchema,
    animationFile: z.string().regex(/^[a-z0-9-]+\.json$/, "Animation file must be a plain name such as card-swap.json"),
    animation: LottieAnimationSchema,
    captions: z.array(z.string().min(1).max(CAPTION, `A caption must be ${CAPTION} characters or fewer`)).min(2).max(8),
    explanation: z.string().min(1),
    bonusFact: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.animation.markers.length !== d.captions.length) {
      ctx.addIssue({
        code: "custom",
        message: `The animation has ${d.animation.markers.length} markers but there are ${d.captions.length} captions`,
        path: ["captions"],
      });
    }
    const viewBox = /viewBox='([^']*)'|viewBox="([^"]*)"/.exec(d.poster);
    const expected = `0 0 ${d.animation.w} ${d.animation.h}`;
    if (!viewBox || (viewBox[1] ?? viewBox[2]) !== expected) {
      ctx.addIssue({ code: "custom", message: `The poster's viewBox must be "${expected}", the animation's size`, path: ["poster"] });
    }
  });

export const SceneWidgetDataSchema = z.strictObject({
  instruction: z.string().min(1),
  scenes: z.array(SceneFrameSchema).min(2).max(8),
  /** Shown in the blue Info panel once the learner reaches the last scene */
  explanation: z.string().min(1),
  bonusFact: z.string().optional(),
}).superRefine((d, ctx) =>
  noDuplicates(d.scenes.map((s) => s.id), "scene id", ctx, ["scenes"])
);

// One screen shape per widget type, so widgetData must match widgetType
function screenOf<T extends string, D extends z.ZodType>(
  widgetType: T,
  widgetData: D
) {
  return z.strictObject({
    id: z.string().min(1),
    title: z.string().min(1),
    widgetType: z.literal(widgetType),
    aiTutor: AITutorSchema.optional(),
    glossary: GlossarySchema,
    widgetData,
  });
}

export const ScreenSchema = z.discriminatedUnion("widgetType", [
  screenOf("reading", ReadingWidgetDataSchema),
  screenOf("cloze", ClozeWidgetDataSchema),
  screenOf("choice", ChoiceWidgetDataSchema),
  screenOf("swipeDeck", SwipeDeckWidgetDataSchema),
  screenOf("diagramExplorer", DiagramExplorerWidgetDataSchema),
  screenOf("matchPairs", MatchPairsWidgetDataSchema),
  screenOf("conversation", ConversationWidgetDataSchema),
  screenOf("scene", SceneWidgetDataSchema),
  screenOf("animation", AnimationWidgetDataSchema),
]);

// Lesson Schema
export const LessonSchema = z.strictObject({
  slug: SlugSchema,
  title: z.string().min(1),
  chapterId: z.string().optional(),
  keyTerms: z.array(z.string()).default([]),
  /** Opening card: what this lesson covers and what the learner will do */
  intro: z.string().min(1).max(240, "Lesson intro must be 240 characters or fewer"),
  /** Closing card: the main points to take away */
  recap: z.array(z.string().min(1)).min(2).max(5),
  screens: z
    .array(ScreenSchema)
    .min(1)
    .refine(
      (screens) => {
        const ids = screens.map((s) => s.id);
        return new Set(ids).size === ids.length;
      },
      { message: "All screen IDs within a lesson must be unique" }
    ),
}).superRefine((lesson, ctx) => rawMarkProblems(lesson, [], ctx));

// Only reading paragraphs turn **bold** into bold; everywhere else the marks would show as typed
const RAW_MARKS = /\*\*|`/;
function rawMarkProblems(value: unknown, path: (string | number)[], ctx: z.RefinementCtx): void {
  if (typeof value === "string") {
    if (RAW_MARKS.test(value) && !value.trimStart().startsWith("<svg")) {
      ctx.addIssue({ code: "custom", path, message: "Only reading paragraphs support **bold**; here the ** or ` would show as typed" });
    }
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => rawMarkProblems(v, [...path, i], ctx));
  } else if (value && typeof value === "object") {
    for (const [key, v] of Object.entries(value)) {
      if (key !== "paragraphs" && key !== "animation") rawMarkProblems(v, [...path, key], ctx);
    }
  }
}

// Chapter Schema
export const ChapterSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().min(1),
  lessons: z
    .array(
      z.strictObject({
        slug: SlugSchema,
        title: z.string().min(1),
      })
    )
    .min(1),
});

// Course Schema
export const CourseSchema = z.strictObject({
  slug: SlugSchema,
  title: z.string().min(1),
  summary: z
    .string()
    .max(140, "Course summary must be 140 characters or fewer to prevent truncation"),
  mode: z.enum(["tutorial", "course"]),
  estimatedMinutes: z.number().int().positive(),
  approxKbSize: z.number().int().positive(),
  canonicalTags: z
    .array(TagSchema)
    .min(1)
    .refine(
      (tags) => new Set(tags).size === tags.length,
      { message: "Duplicate canonical tags are not permitted" }
    ),
  /** Opening card on the first lesson */
  overview: z.strictObject({
    about: z.string().min(1),
    youWillLearn: z.array(z.string().min(1)).min(2).max(5),
  }),
  /** Closing card on the last lesson */
  finish: z.strictObject({
    recap: z.array(z.string().min(1)).min(2).max(6),
    actionPoints: z.array(z.string().min(1)).min(2).max(5),
    nextSteps: z.string().min(1),
    /** Slug of a course to suggest next; checked against the real courses */
    relatedCourse: SlugSchema.optional(),
  }),
  chapters: z.array(ChapterSchema).min(1),
}).superRefine((course, ctx) => {
  rawMarkProblems(course, [], ctx);
  noDuplicates(course.chapters.map((c) => c.id), "chapter id", ctx, ["chapters"]);
  // Lesson addresses are /courses/<course>/<lesson>, so a repeat would hide a lesson
  noDuplicates(
    course.chapters.flatMap((c) => c.lessons.map((l) => l.slug)),
    "lesson slug",
    ctx,
    ["chapters"]
  );
});

// Exported TypeScript Types inferred from Zod schemas
export type Course = z.infer<typeof CourseSchema>;
export type Chapter = z.infer<typeof ChapterSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type Screen = z.infer<typeof ScreenSchema>;
export type WidgetType = Screen["widgetType"];

export type ReadingWidgetData = z.infer<typeof ReadingWidgetDataSchema>;
export type ClozeWidgetData = z.infer<typeof ClozeWidgetDataSchema>;
export type ChoiceWidgetData = z.infer<typeof ChoiceWidgetDataSchema>;
export type SwipeDeckWidgetData = z.infer<typeof SwipeDeckWidgetDataSchema>;
export type DiagramExplorerWidgetData = z.infer<typeof DiagramExplorerWidgetDataSchema>;
export type MatchPairsWidgetData = z.infer<typeof MatchPairsWidgetDataSchema>;
export type ConversationWidgetData = z.infer<typeof ConversationWidgetDataSchema>;
export type SceneWidgetData = z.infer<typeof SceneWidgetDataSchema>;
export type AnimationWidgetData = z.infer<typeof AnimationWidgetDataSchema>;
export type AITutorNotes = z.infer<typeof AITutorSchema>;
export type GlossaryTerm = z.infer<typeof GlossaryTermSchema>;

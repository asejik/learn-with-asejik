import fs from "fs";
import path from "path";
import { describe, it, expect } from "vitest";
import { AITutorSchema, CourseSchema, LessonSchema, ChoiceWidgetDataSchema, ConversationWidgetDataSchema, AnimationWidgetDataSchema, ReadingWidgetDataSchema } from "./schema";
import { getLesson } from "./content";

// Guards the content rules so a library upgrade cannot quietly loosen them.

const COURSE_DIR = path.join(process.cwd(), "content", "courses", "how-apis-work");

function readJson(file: string) {
  return JSON.parse(fs.readFileSync(path.join(COURSE_DIR, file), "utf-8"));
}

const course = readJson("course.json");
const lesson = readJson("lessons/01-what-is-an-api.json");

// A copy of a parsed JSON object with one field removed.
function without(source: Record<string, unknown>, field: string) {
  const copy = { ...source };
  delete copy[field];
  return copy;
}

function issueMessages(result: { success: boolean; error?: { issues: { message: string }[] } }) {
  return result.success ? [] : (result.error?.issues ?? []).map((i) => i.message);
}

describe("content schema", () => {
  it("accepts the real course and lesson files", () => {
    expect(CourseSchema.safeParse(course).success).toBe(true);
    expect(LessonSchema.safeParse(lesson).success).toBe(true);
  });

  it("rejects a course summary over 140 characters", () => {
    const result = CourseSchema.safeParse({ ...course, summary: "x".repeat(141) });
    expect(result.success).toBe(false);
    expect(issueMessages(result)).toContain(
      "Course summary must be 140 characters or fewer to prevent truncation"
    );
  });

  it("rejects duplicate tag variants after normalising them", () => {
    const result = CourseSchema.safeParse({ ...course, canonicalTags: ["Web Apps", " web apps "] });
    expect(result.success).toBe(false);
    expect(issueMessages(result)).toContain("Duplicate canonical tags are not permitted");
  });

  it("normalises tags to trimmed lower case", () => {
    const result = CourseSchema.parse({ ...course, canonicalTags: ["  Web Apps "] });
    expect(result.canonicalTags).toEqual(["web apps"]);
  });

  it("rejects duplicate screen IDs in a lesson", () => {
    const duplicate = { ...lesson.screens[1], id: lesson.screens[0].id };
    const result = LessonSchema.safeParse({ ...lesson, screens: [lesson.screens[0], duplicate] });
    expect(result.success).toBe(false);
    expect(issueMessages(result)).toContain("All screen IDs within a lesson must be unique");
  });

  it("rejects a lesson missing a required field", () => {
    expect(LessonSchema.safeParse(without(lesson, "title")).success).toBe(false);
  });

  it("rejects **bold** or backticks outside reading paragraphs, where they would show as typed", () => {
    const copy = structuredClone(lesson);
    const cloze = copy.screens.find((s: { widgetType: string }) => s.widgetType === "cloze");
    cloze.widgetData.explanation = "An API is an agreed **contract** between two apps.";
    expect(issueMessages(LessonSchema.safeParse(copy))).toContain(
      "Only reading paragraphs support **bold**; here the ** or ` would show as typed"
    );
  });

  it("limits the text and number of answers that must fit on a phone", () => {
    const copy = structuredClone(lesson);
    const choice = copy.screens.find((s: { widgetType: string }) => s.widgetType === "choice");
    choice.widgetData.options[0].text = "x".repeat(161);
    expect(issueMessages(LessonSchema.safeParse(copy))).toContain("An option must be 160 characters or fewer");
    const many = structuredClone(lesson);
    const cloze = many.screens.find((s: { widgetType: string }) => s.widgetType === "cloze");
    cloze.widgetData.options = ["contract", "cable", "database", "firewall", "router", "server", "cookie"];
    expect(LessonSchema.safeParse(many).success).toBe(false);
    const diagram = structuredClone(lesson);
    diagram.screens.find((s: { widgetType: string }) => s.widgetType === "diagramExplorer").widgetData.nodes[0].label = "x".repeat(29);
    expect(issueMessages(LessonSchema.safeParse(diagram))).toContain("A diagram label must be 28 characters or fewer");
  });

  it("rejects a lesson with no screens", () => {
    expect(LessonSchema.safeParse({ ...lesson, screens: [] }).success).toBe(false);
  });

  it("rejects an answer explanation that opens with a verdict", () => {
    const clozeIndex = lesson.screens.findIndex((s: { widgetType: string }) => s.widgetType === "cloze");
    for (const verdict of ["Correct! ", "Exactly! ", "Wrong. ", "spot  on - ", "Not quite: ", "That’s right! "]) {
      const screens = structuredClone(lesson.screens);
      screens[clozeIndex].widgetData.explanation = verdict + screens[clozeIndex].widgetData.explanation;
      const result = LessonSchema.safeParse({ ...lesson, screens });
      expect(result.success).toBe(false);
      expect(issueMessages(result).join(" ")).toContain("must not start with a verdict");
    }
  });

  it("rejects a swipe card explanation that opens with True or False", () => {
    const swipeIndex = lesson.screens.findIndex((s: { widgetType: string }) => s.widgetType === "swipeDeck");
    for (const verdict of ["True! ", "False. ", "true, "]) {
      const screens = structuredClone(lesson.screens);
      const card = screens[swipeIndex].widgetData.cards[0];
      card.explanation = verdict + card.explanation;
      const result = LessonSchema.safeParse({ ...lesson, screens });
      expect(result.success).toBe(false);
      expect(issueMessages(result).join(" ")).toContain("must not start with a verdict");
    }
  });

  it("allows explanations that merely contain or start near those words", () => {
    const clozeIndex = lesson.screens.findIndex((s: { widgetType: string }) => s.widgetType === "cloze");
    for (const text of [
      "Correctness matters here.",
      "An API returns the correct data.",
      "Exactly how an API answers depends on the request.",
      "Wrong credentials return a 401 status.",
      "Truthful answers come from checked sources.",
      "False alarms still need checking.",
    ]) {
      const screens = structuredClone(lesson.screens);
      screens[clozeIndex].widgetData.explanation = text;
      expect(LessonSchema.safeParse({ ...lesson, screens }).success).toBe(true);
    }
  });

  it("requires the diagram explorer's completion message", () => {
    const diagramIndex = lesson.screens.findIndex(
      (s: { widgetType: string }) => s.widgetType === "diagramExplorer"
    );
    const screens = structuredClone(lesson.screens);
    screens[diagramIndex].widgetData = without(screens[diagramIndex].widgetData, "completionMessage");
    expect(LessonSchema.safeParse({ ...lesson, screens }).success).toBe(false);
  });

  it("rejects a lesson diagram whose label touches its shape", () => {
    const diagramIndex = lesson.screens.findIndex(
      (s: { widgetType: string }) => s.widgetType === "diagramExplorer"
    );
    const screens = structuredClone(lesson.screens);
    screens[diagramIndex].widgetData.diagramSvg =
      "<svg viewBox='0 0 500 120'><circle cx='430' cy='60' r='35' stroke-width='2'/>" +
      "<text x='430' y='65' font-size='12' text-anchor='middle'>3. Response</text></svg>";
    const result = LessonSchema.safeParse({ ...lesson, screens });
    expect(result.success).toBe(false);
    expect(issueMessages(result).join(" ")).toContain("Diagram label check");
  });

  it("rejects a diagram step that has no shape to highlight", () => {
    const diagramIndex = lesson.screens.findIndex(
      (s: { widgetType: string }) => s.widgetType === "diagramExplorer"
    );
    const screens = structuredClone(lesson.screens);
    const data = screens[diagramIndex].widgetData;
    const id = data.nodes[0].id;
    data.diagramSvg = data.diagramSvg.replace(`data-node='${id}'`, "");
    const result = LessonSchema.safeParse({ ...lesson, screens });
    expect(result.success).toBe(false);
    expect(issueMessages(result).join(" ")).toContain(`data-node='${id}'`);
  });

  it("still applies defaults", () => {
    const choice = lesson.screens.find((s: { widgetType: string }) => s.widgetType === "choice");
    const choiceData = without(choice.widgetData, "isMultiSelect");
    expect(ChoiceWidgetDataSchema.parse(choiceData).isMultiSelect).toBe(false);

    const screenWithoutGlossary = without(lesson.screens[0], "glossary");
    const parsed = LessonSchema.parse({ ...lesson, screens: [screenWithoutGlossary] });
    expect(parsed.screens[0].glossary).toEqual([]);
  });
});

// Each case breaks one rule in an otherwise valid lesson and names the message it must give.
// get/set walk a dotted path such as "widgetData.options.0.id" through parsed JSON.
function get(root: unknown, path: string): unknown {
  return path.split(".").filter(Boolean).reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], root);
}

function set(root: unknown, path: string, value: unknown) {
  const keys = path.split(".");
  const last = keys.pop() as string;
  (get(root, keys.join(".") || ".") as Record<string, unknown>)[last] = value;
}

function lessonIssues(widgetType: string, edit: (screen: unknown) => void) {
  const copy = structuredClone(lesson);
  edit(copy.screens.find((s: { widgetType: string }) => s.widgetType === widgetType));
  return issueMessages(LessonSchema.safeParse(copy)).join(" | ");
}

describe("strict content rules", () => {
  const cases: Array<[string, string, (s: unknown) => void, string]> = [
    ["an unknown field on a screen", "cloze", (s) => set(s, "explaination", "typo"), "Unrecognized key"],
    ["an unknown field in widget data", "cloze", (s) => set(s, "widgetData.bonusFct", "typo"), "Unrecognized key"],
    ["widget data of another type", "cloze", (s) => set(s, "widgetData", { paragraphs: ["x"] }), "Unrecognized key"],
    ["an unknown widget type", "cloze", (s) => set(s, "widgetType", "videoPlayer"), "Invalid discriminator value"],
    ["a cloze without a blank", "cloze", (s) => set(s, "widgetData.template", "No gap here."), "exactly one {blank}"],
    ["a cloze answer that is not an option", "cloze", (s) => set(s, "widgetData.correctAnswer", "zzz"), "not one of the options"],
    ["a repeated cloze option", "cloze", (s) => set(s, "widgetData.options.1", get(s, "widgetData.options.0")), "Duplicate option"],
    ["a correct id that is not an option", "choice", (s) => set(s, "widgetData.correctOptionIds", ["nope"]), "is not one of the options"],
    ["a repeated option id", "choice", (s) => set(s, "widgetData.options.1.id", get(s, "widgetData.options.0.id")), "Duplicate option id"],
    ["two answers on a single-select question", "choice", (s) =>
      set(s, "widgetData.correctOptionIds", [get(s, "widgetData.options.0.id"), get(s, "widgetData.options.1.id")]), "exactly one correct"],
    ["a repeated card id", "swipeDeck", (s) => set(s, "widgetData.cards.1.id", get(s, "widgetData.cards.0.id")), "Duplicate card id"],
    ["a repeated node id", "diagramExplorer", (s) => set(s, "widgetData.nodes.1.id", get(s, "widgetData.nodes.0.id")), "Duplicate node id"],
    ["a matching screen without a bonus fact", "matchPairs", (s) => set(s, "widgetData.bonusFact", undefined), "expected string"],
    ["a repeated left item", "matchPairs", (s) => set(s, "widgetData.pairs.1.left", get(s, "widgetData.pairs.0.left")), "Duplicate left item"],
    ["a repeated right item", "matchPairs", (s) => set(s, "widgetData.pairs.1.right", get(s, "widgetData.pairs.0.right")), "Duplicate right item"],
    ["a repeated glossary term", "reading", (s) =>
      set(s, "glossary", [{ term: "A", definition: "x" }, { term: "a", definition: "y" }]), "Duplicate glossary term"],
  ];

  it.each(cases)("rejects %s", (_name, type, edit, message) => {
    expect(lessonIssues(type, edit)).toContain(message);
  });

  it("checks a conversation has one best reply per turn", () => {
    const reply = (id: string, isBest: boolean) => ({ id, text: id, isBest, feedback: "Because." });
    const data = {
      instruction: "Reply.",
      caller: "Call",
      channel: "call",
      turns: ["one", "two"].map((id) => ({ id, line: id, replies: [reply("a", true), reply("b", false)] })),
      explanation: "Hang up.",
      bonusFact: "Call back.",
    };
    expect(ConversationWidgetDataSchema.safeParse(data).success).toBe(true);
    expect(ConversationWidgetDataSchema.safeParse({ ...data, channel: "letter" }).success).toBe(false);
    expect(ConversationWidgetDataSchema.safeParse({ ...data, channel: undefined }).success).toBe(false);
    data.turns[1].replies[0].isBest = false;
    expect(issueMessages(ConversationWidgetDataSchema.safeParse(data)).join()).toContain("exactly one best reply");
  });

  it("rejects a swipe card with no bonus tip (shown with Spot on)", () => {
    expect(lessonIssues("swipeDeck", (s) => set(s, "widgetData.cards.0.bonusFact", undefined))).not.toBe("");
    expect(lessonIssues("swipeDeck", (s) => set(s, "widgetData.cards.0.bonusFact", ""))).not.toBe("");
  });

  it("requires the opening and closing cards", () => {
    expect(LessonSchema.safeParse(without(lesson, "intro")).success).toBe(false);
    expect(LessonSchema.safeParse(without(lesson, "recap")).success).toBe(false);
    expect(LessonSchema.safeParse({ ...lesson, recap: ["only one point"] }).success).toBe(false);
    expect(LessonSchema.safeParse({ ...lesson, intro: "x".repeat(241) }).success).toBe(false);
    expect(CourseSchema.safeParse(without(course, "overview")).success).toBe(false);
    expect(CourseSchema.safeParse(without(course, "finish")).success).toBe(false);
    expect(
      CourseSchema.safeParse({ ...course, finish: { ...course.finish, relatedCourse: "Not A Slug" } }).success
    ).toBe(false);
  });

  it("rejects an unknown field on a lesson, a course and a chapter", () => {
    expect(issueMessages(LessonSchema.safeParse({ ...lesson, extra: 1 })).join()).toContain("Unrecognized key");
    expect(issueMessages(CourseSchema.safeParse({ ...course, extra: 1 })).join()).toContain("Unrecognized key");
    const chapters = structuredClone(course.chapters);
    chapters[0].extra = 1;
    expect(issueMessages(CourseSchema.safeParse({ ...course, chapters })).join()).toContain("Unrecognized key");
  });

  it("rejects slugs that are not URL-safe", () => {
    for (const slug of ["Has Space", "UPPER", "-lead", "trail-", "a--b", "a/b"]) {
      expect(CourseSchema.safeParse({ ...course, slug }).success, slug).toBe(false);
      expect(LessonSchema.safeParse({ ...lesson, slug }).success, slug).toBe(false);
    }
  });

  it("rejects repeated chapter ids and lesson slugs in a course", () => {
    const chapter = course.chapters[0];
    const messages = issueMessages(CourseSchema.safeParse({ ...course, chapters: [chapter, chapter] })).join(" | ");
    expect(messages).toContain("Duplicate chapter id");
    expect(messages).toContain("Duplicate lesson slug");
  });
});

describe("animation screens", () => {
  const screen = getLesson("spot-scams", "05-buying-selling-paying").screens.find((s) => s.widgetType === "animation");
  if (!screen || screen.widgetType !== "animation") throw new Error("Lesson 5 has no animation screen");
  const data = screen.widgetData;

  it("accepts the real card swap animation", () => {
    expect(AnimationWidgetDataSchema.safeParse(data).success).toBe(true);
  });

  it("rejects captions that do not match the animation's markers", () => {
    const messages = issueMessages(AnimationWidgetDataSchema.safeParse({ ...data, captions: data.captions.slice(1) }));
    expect(messages.join(" | ")).toContain("markers but there are 4 captions");
  });

  it("rejects a poster that is not the animation's size", () => {
    const poster = data.poster.replace("viewBox='0 0 360 262'", "viewBox='0 0 380 262'");
    expect(issueMessages(AnimationWidgetDataSchema.safeParse({ ...data, poster })).join(" | ")).toContain("poster's viewBox");
  });

  it("rejects an animation file name that is a path", () => {
    expect(AnimationWidgetDataSchema.safeParse({ ...data, animationFile: "../secret.json" }).success).toBe(false);
  });
});

describe("prompt cards on reading screens", () => {
  const reading = (prompt?: string) => ReadingWidgetDataSchema.safeParse({ paragraphs: ["Try this."], prompt });

  it("accepts a plain prompt with brackets and line breaks, and no prompt at all", () => {
    expect(reading("Explain [topic] in simple words.\nThen quiz me with three questions.").success).toBe(true);
    expect(reading().success).toBe(true);
  });

  it("rejects an audio clip: there is no audio player yet, so a Play button would do nothing", () => {
    const withAudio = ReadingWidgetDataSchema.safeParse({
      paragraphs: ["Listen."],
      audioClip: { url: "/audio/a.opus", label: "Hear it" },
    });
    expect(withAudio.success).toBe(false);
  });

  it("rejects an empty, overlong or formatted prompt", () => {
    expect(reading("   ").success).toBe(false);
    expect(reading("x".repeat(601)).success).toBe(false);
    expect(reading("Explain **this** simply.").success).toBe(false);
    expect(reading("Explain `this` simply.").success).toBe(false);
  });
});

describe("pictures in answer options", () => {
  // A small curve drawing with no words in it, as an option picture must be
  const curve = (d: string) =>
    `<svg viewBox='0 0 200 120' xmlns='http://www.w3.org/2000/svg'><path d='${d}' fill='none' stroke='#1b1612' stroke-width='2.5'/></svg>`;
  const question = (options: { id: string; text: string; svg?: string }[]) =>
    ChoiceWidgetDataSchema.safeParse({
      question: "Which back armhole is right?",
      options,
      correctOptionIds: ["a"],
      explanation: "A gentle curve that flattens near the back line lets the arm move.",
    });
  const a = { id: "a", text: "A gentle curve that flattens near the back line", svg: curve("M40 10 C 60 80 120 110 180 110") };
  const b = { id: "b", text: "A deep scoop at the underarm", svg: curve("M40 10 C 40 110 150 60 180 110") };

  it("accepts a picture on every option, and on none", () => {
    expect(question([a, b]).success).toBe(true);
    expect(question([{ id: "a", text: a.text }, { id: "b", text: b.text }]).success).toBe(true);
  });

  it("rejects words inside an option picture, which would be too small to read", () => {
    const withWords = { ...b, svg: b.svg.replace("</svg>", "<text x='20' y='60' font-size='14'>UP</text></svg>") };
    expect(issueMessages(question([a, withWords])).join(" ")).toContain(
      "An option picture must have no words in it"
    );
  });

  it("rejects unsafe markup in an option picture", () => {
    const unsafe = { ...b, svg: b.svg.replace("</svg>", "<script>alert(1)</script></svg>") };
    expect(issueMessages(question([a, unsafe])).join(" ")).toContain("<script> is not allowed");
  });

  it("rejects pictures on only some options, which would give the answer away", () => {
    expect(issueMessages(question([a, { id: "b", text: b.text }])).join(" ")).toContain(
      "Give every option a picture, or none"
    );
  });
});

describe("measurement calculator on a reading screen", () => {
  const field = (id: string, minCm = 70, maxCm = 150, sampleCm = 92) => ({ id, label: id, minCm, maxCm, sampleCm });
  const calculator = {
    sampleName: "Amina",
    fields: [field("bust"), field("waist", 50, 140, 74)],
    results: [{ label: "Waist reduction", add: [{ field: "bust", times: 0.5 }, { field: "waist", times: -0.5 }], plusCm: 3 }],
  };
  const reading = (calc: unknown) => ReadingWidgetDataSchema.safeParse({ paragraphs: ["Enter your numbers."], calculator: calc });

  it("accepts a calculator whose results use only its own measurements", () => {
    expect(reading(calculator).success).toBe(true);
  });

  it("rejects two measurements with the same id", () => {
    expect(issueMessages(reading({ ...calculator, fields: [field("bust"), field("bust")] })).join(" ")).toContain(
      'Two measurements use the id "bust"'
    );
  });

  it("rejects a result that uses a measurement the calculator does not ask for", () => {
    const results = [{ label: "Hip line", add: [{ field: "hips", times: 0.5 }], plusCm: 0 }];
    expect(issueMessages(reading({ ...calculator, results })).join(" ")).toContain(
      'uses "hips", which is not one of the measurements'
    );
  });

  it("rejects a range that is back to front, and a sample outside its range", () => {
    expect(issueMessages(reading({ ...calculator, fields: [field("bust", 150, 70, 92), field("waist", 50, 140, 74)] })).join(" ")).toContain(
      "The smallest value must be below the largest"
    );
    expect(issueMessages(reading({ ...calculator, fields: [field("bust", 70, 150, 200), field("waist", 50, 140, 74)] })).join(" ")).toContain(
      "The sample value must be inside the range"
    );
  });

  it("rejects multipliers and added numbers far outside what a draft needs", () => {
    const results = [{ label: "Odd", add: [{ field: "bust", times: 5 }], plusCm: 0 }];
    expect(reading({ ...calculator, results }).success).toBe(false);
    const big = [{ label: "Odd", add: [{ field: "bust", times: 0.5 }], plusCm: 500 }];
    expect(reading({ ...calculator, results: big }).success).toBe(false);
  });

  it("rejects formulas written as text: only numbers are allowed", () => {
    const results = [{ label: "Odd", add: [{ field: "bust", times: "0.5" }], plusCm: 0 }];
    expect(reading({ ...calculator, results }).success).toBe(false);
    expect(reading({ ...calculator, formula: "bust / 2" }).success).toBe(false);
  });

  it("rejects a calculator with too many measurements or results for a phone", () => {
    const fields = Array.from({ length: 13 }, (_, i) => field(`m${i}`));
    expect(reading({ ...calculator, fields, results: [{ label: "R", add: [{ field: "m0", times: 1 }], plusCm: 0 }] }).success).toBe(false);
    expect(reading({ ...calculator, results: Array(9).fill(calculator.results[0]) }).success).toBe(false);
  });
});

describe("AITutorSchema", () => {
  it("accepts one main note with the extras", () => {
    expect(AITutorSchema.safeParse({ explain: "Why it works", watchOut: "A trap" }).success).toBe(true);
  });

  it("rejects two main notes: the Tutor shows only one, so the other would disappear", () => {
    const result = AITutorSchema.safeParse({ explain: "Why it works", review: "What you learned" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toMatch(/only one of recap, explain or review/);
  });
});

import { describe, it, expect } from "vitest";
import { getAllCourses, getAllLessonParams, getLesson } from "./content";

// Rules from docs/COURSE_CHECKLIST.md that a test can check, so they stay true
// in every course, including new ones.
type Lesson = ReturnType<typeof getLesson>;

const SWIPE_INSTRUCTION = "Is each statement true or false?";
// A hint that opens with the instruction tells the learner nothing new
const REPEATS_INSTRUCTION = /^(Decide whether|Match each|Tap each|Tap the|Pick the|Choose the|Select the|Finish the|Fill in|Complete the|Evaluate)\b/i;

function readingText(lesson: Lesson): string {
  return lesson.screens
    .map((s) => (s.widgetType === "reading" ? s.widgetData.paragraphs.join(" ") : ""))
    .join(" ");
}

/** Key terms that break the rule: 2 to 5, sentence case, each in the lesson's glossary */
function keyTermProblems(lesson: Lesson): string[] {
  const problems: string[] = [];
  const terms = lesson.keyTerms;
  if (terms.length < 2 || terms.length > 5) problems.push(`${terms.length} key terms (2 to 5)`);
  const glossary = new Set(lesson.screens.flatMap((s) => s.glossary.map((g) => g.term.toLowerCase())));
  const text = readingText(lesson);
  for (const term of terms) {
    const [first, ...rest] = term.split(" ");
    // Later words are lower case, an acronym, or a name written that way in the lesson
    const titleCase = rest.some((w) => /^[A-Z]/.test(w) && w !== w.toUpperCase() && !text.includes(w));
    if (!/^[A-Z0-9]/.test(first) || titleCase) problems.push(`"${term}" is not sentence case`);
    if (!glossary.has(term.toLowerCase())) problems.push(`"${term}" is not in the glossary`);
  }
  return problems;
}

/** Screen ids whose hint, swipe instruction or recap break the checklist */
function screenProblems(lesson: Lesson): string[] {
  const problems: string[] = [];
  if (!lesson.recap[lesson.recap.length - 1].startsWith("Try this today:")) {
    problems.push("last recap line does not start \"Try this today:\"");
  }
  for (const s of lesson.screens) {
    if (s.widgetType === "swipeDeck" && s.widgetData.instruction !== SWIPE_INSTRUCTION) {
      problems.push(`${s.id}: swipe instruction`);
    }
    if (s.widgetType !== "reading" && s.aiTutor) {
      for (const hint of [s.aiTutor.explain, s.aiTutor.review]) {
        if (hint && REPEATS_INSTRUCTION.test(hint)) problems.push(`${s.id}: hint repeats the instruction`);
      }
    }
  }
  return problems;
}

/** Every bonusFact anywhere in a lesson (they sit on cards, options and diagram parts) */
function bonusFacts(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(bonusFacts);
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => (k === "bonusFact" && typeof v === "string" ? [v] : bonusFacts(v)));
  }
  return [];
}

describe("course checklist rules in the real lessons", () => {
  getAllCourses(); // fails early if content is invalid
  const params = getAllLessonParams();
  for (const { courseSlug, lessonSlug } of params) {
    it(`${courseSlug}/${lessonSlug}`, () => {
      const lesson = getLesson(courseSlug, lessonSlug);
      expect([...keyTermProblems(lesson), ...screenProblems(lesson)]).toEqual([]);
    });
  }

  for (const courseSlug of Array.from(new Set(params.map((p) => p.courseSlug)))) {
    it(`${courseSlug}: no bonus fact is used twice`, () => {
      const facts = params
        .filter((p) => p.courseSlug === courseSlug)
        .flatMap((p) => bonusFacts(getLesson(p.courseSlug, p.lessonSlug).screens));
      const repeated = facts.filter((f, i) => facts.indexOf(f) !== i);
      expect(repeated).toEqual([]);
    });
  }
});

describe("the checklist checks catch what they should", () => {
  const lesson = (over: Partial<Lesson>) =>
    ({
      keyTerms: ["Phishing", "Web address"],
      recap: ["One.", "Try this today: check one link."],
      screens: [
        {
          id: "r1",
          widgetType: "reading",
          widgetData: { paragraphs: ["Phishing hides a bad web address."] },
          glossary: [
            { term: "Phishing", definition: "x" },
            { term: "Web address", definition: "x" },
          ],
        },
      ],
      ...over,
    }) as unknown as Lesson;

  it("passes a lesson that follows the rules", () => {
    expect([...keyTermProblems(lesson({})), ...screenProblems(lesson({}))]).toEqual([]);
  });

  it("catches title-case and missing key terms", () => {
    expect(keyTermProblems(lesson({ keyTerms: ["Phishing", "Web Address", "Spoofing"] }))).toEqual([
      '"Web Address" is not sentence case',
      '"Spoofing" is not in the glossary',
    ]);
  });

  it("catches a hint that repeats the instruction, a non-standard swipe and the old recap label", () => {
    const screens = [
      {
        id: "s1",
        widgetType: "swipeDeck",
        widgetData: { instruction: "True means OK." },
        glossary: [],
        aiTutor: { explain: "Decide whether each statement is true or false." },
      },
    ];
    expect(screenProblems(lesson({ screens, recap: ["One.", "Do this today: x"] } as unknown as Partial<Lesson>))).toEqual([
      'last recap line does not start "Try this today:"',
      "s1: swipe instruction",
      "s1: hint repeats the instruction",
    ]);
  });
});

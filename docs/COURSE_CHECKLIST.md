# Course checklist

Use this for every new course or lesson, and when editing one. Each item comes from a real mistake or from pilot feedback. Add to it when new feedback arrives.

## Before writing

- [ ] Course content is drafted first (what the learner needs to know and be able to do).
- [ ] Then the delivery is planned for this course: which screens and activities suit it. The standard format is the base, not a rigid template; adjust and be creative.
- [ ] Every course keeps recaps.

## Teaching

- [ ] Every word and idea is taught on a lesson screen before a question needs it. Tutor hints and the glossary do not count, because learners may never open them.
- [ ] Plain words. Any technical term is explained where it first appears.
- [ ] No screen is long enough to feel like a wall of text: a reading screen has 120 words or fewer (lib/pacingContent.test.ts). Split it in two if it is longer.
- [ ] Every question has been read as a first-time learner would read it. The automated test only covers fill-in-the-blank answers.
- [ ] No more than two question screens in a row without some teaching. Reading, diagram, scene and animation screens count as teaching. A test checks every lesson (lib/pacingContent.test.ts).
- [ ] Questions are practice, not a test: the lesson says so, and the number of questions suits the amount of teaching.
- [ ] Facts are checked. No statistic without a source. Check the free-plan limits of any tool or workflow the lesson shows (for example, whether the free plan allows the number of steps or the webhooks used), and keep simplified stories realistic about security (for example, a secret key never sits inside an app on a customer's phone).
- [ ] Written for Nigerian learners first, readable anywhere: when naming a Nigerian body, code or number, add "or the equivalent in your country".
- [ ] Phone menus differ by model and version: name the setting (for example "Linked devices", "two-step verification"), not the taps to reach it.
- [ ] A prompt the learner should try in a chatbot goes in the reading screen's `prompt` field (shown on a card with a Copy button), not in a paragraph, so nobody has to retype it on a phone. Use [brackets] for the parts the learner fills in.
- [ ] A step that works out numbers from the learner's own measurements uses the reading screen's `calculator` field: each measurement (`id`, `label`, the smallest and largest sensible value in cm, and the sample person's value) and each result (a `label`, the measurements it adds, each times a number, plus a fixed number of cm). Up to 12 measurements and 8 results. Name the sample person in `sampleName`, and give results the same names the lesson text uses. The schema checks every result uses only listed measurements and every sample value is inside its range. The learner can switch to inches; results round to 0.5 cm or ¼ inch.

## Questions and feedback

- [ ] Every answer has a clear explanation, and its bonus tip belongs to that lesson's topic.
- [ ] A choice explanation says why the right answer is right and why the most tempting wrong answer fails, in two or more sentences.
- [ ] A bonus fact (`bonusFact`) is one new true thing: a fact or a practical tip. Never a repeat of the explanation, the end of the story, or the same text used elsewhere in the course. It shows only after a right answer.
- [ ] Options and replies are similar in length, so the longest is not a giveaway, and short: aim for under 100 characters. The schema allows 160 at most for options, replies and swipe statements, 24 for a fill-in word, 28 for a diagram label and 60 for a match item, with at most 6 options, pairs or diagram parts.
- [ ] Chat turns have three replies where a third plausible one exists; two is a coin toss.
- [ ] Feedback is written in full sentences that make sense on their own. No shorthand such as "You can still stop": say what can be stopped and how. Name the thing instead of writing "it" or "this" when the reader could be unsure.
- [ ] When a reading paragraph lists three or more things (steps, signs, options), put each on its own line starting with "- ". For steps that must be done in order, use "1. ", "2. " instead, which shows a numbered list. Give labelled items a bold label: `- **Contact:** a call, text or friend request.` Only reading paragraphs support this; other fields stay plain text, and the schema rejects ** or backticks there.
- [ ] Explanations do not start with "True!" or "False!" where the screen already shows the verdict.
- [ ] Every question screen stands on its own. It never says "from the last screen" or relies on text or data the learner can no longer see, because a missed question comes back later, after other screens.
- [ ] A screen's title matches its answer buttons. No either/or title ("Safe or Risky?") above True/False buttons; use a topic title such as "Keys and Permissions: True or False?". A yes/no title is fine.
- [ ] Wrong options sound plausible to someone who skipped the reading: on choice and chat screens, in fill-in-the-blank word banks and in swipe statements. No option is wrong just because it is silly.
- [ ] Answers are shown in a new random order each time (choice options, fill-in words, chat replies, the right column of a match), so write them in any order. No answer may point at another by place ("all of the above", "both of these", "option B"), and explanations, feedback and hints name an answer by what it says ("the prompt with her real prices"), never by place ("the second prompt"); lib/shuffle.test.ts checks both.
- [ ] A choice question may show a small drawing on each option (the option's `svg`), for answers that are shapes, such as two armhole curves. Give every option a picture or none, and put no words inside a picture (it is about 275px wide on a phone, too small to read); the schema checks both. Draw them wide and short (about 2 to 1, such as viewBox 0 0 200 100) so a list of options fits on a phone. The option's text still names the shape for screen readers, so describe it without giving the answer away ("A gentle curve that flattens near the back line", not "The right armhole").
- [ ] No course-specific wording is written into the app's code. Headings, labels and tips either come from the lesson file or make sense for every course.

## Tutor hints (the Explain button)

- [ ] On a question screen, `explain` is a question or a pointer that makes the learner think ("Who chose this route, you or the stranger?"). It does not repeat the instruction.
- [ ] A hint never contains the answer. For fill-in screens a test checks this (lib/hintsContent.test.ts); check choice, match and swipe hints by reading them.
- [ ] Each hint field is one or two sentences, and a screen uses two or three fields at most (`explain` plus one of `watchOut`, `tryThis`, `example`). Use only one of `recap`, `explain` or `review` on a screen: the drawer shows only one.

## Lesson shape

- [ ] A diagram, scene or animation that teaches something comes before the questions about it.
- [ ] The lesson ends with a one-line rule as a fill-in screen, where the topic allows.
- [ ] Standard instructions, so every course reads the same:
  - Swipe: "Is each statement true or false?" (True always means the statement is true.)
  - Scene or animation: "Tap Play to watch. Use the arrows to go through it one moment at a time."
  - Diagram: says what the drawing is, then "Tap each part:" (for example "This fake text message has four parts. Tap each one:")
  - Match: "Match each [thing] with its [thing]:"
  - Chat: says the story is made up, then "Tap your reply." (for example "These messages are made up. Tap your reply.")
- [ ] Key terms (`keyTerms`) are 2 to 5 real terms in sentence case ("Seam allowance", not "Getting Started"), each taught on a reading screen in that lesson and in the glossary.
- [ ] The glossary holds the new technical terms of each lesson, not everyday words.
- [ ] The last recap line starts "Try this today:".
- [ ] lib/checklistContent.test.ts checks the swipe instruction, hints that repeat the instruction, key terms (count, sentence case, glossary), the last recap line and repeated bonus facts. Read the rest yourself.

## Course details

- [ ] Fix the lesson order before naming lesson slugs; slugs start with the lesson's number and never change afterwards (renaming resets learners' progress).
- [ ] Screen ids use one style for the whole course: `<lesson letter or number>-s<n>`, for example `f1-s1`.
- [ ] Refer to other lessons by title, not by number.

- [ ] Topic tags describe this course. Read each one aloud against the title.
- [ ] The summary is 140 characters or fewer.
- [ ] The time estimate matches how long the course really takes: about 1 minute per screen.
- [ ] Course text speaks only to the learner about the subject. Never mention how or why the course was made: no "pilot learners asked for this", "by popular request", feedback, the platform's plans or its owner.

## Visuals and media

- [ ] Diagrams are inline SVG, with their contents centred in their box both ways and no large empty area.
- [ ] Nothing touches an edge: every box, bubble or dot keeps at least 6 units of space from the edge of the box it sits in (a chat bubble inside a phone screen, a row inside a card), and every label keeps 4 units inside its shape. Matching items line up and sit the same distance from both sides: in a chat, the learner's messages sit as far in from the right as the replies sit from the left. Only a header bar spanning the full width may sit flush against an edge. The build checks this for lesson drawings and for every moment of an animation (lib/svgLabelFit.ts, lib/lottieFrames.ts); still look at each picture zoomed in, because the check cannot see paths or overlapping shapes.
- [ ] Diagram text shows at 12px or more on a 375px phone: font-size × 317 ÷ viewBox width ≥ 12 (for a 380-wide viewBox, use font-size 15 or more). 317px is the narrowest drawing on a phone, inside a reading card; lib/textSize.test.ts checks it.
- [ ] In an interactive diagram, each step's shape and its text sit in `<g data-node='node-id'>` so tapping the step highlights it. Dashed arrows get `class='flow'` only where the direction is the lesson.
- [ ] Words in a diagram box contrast at least 4.5:1 with the box, also when the box fades because another step is picked (use the -800 shade for text on a -100 fill, e.g. green `#166534` on `#dcfce7`). A test checks every diagram (lib/diagramContrast.test.ts).
- [ ] Each interactive screen has one instruction, placed directly above the thing to tap. A picture that cannot be tapped is not described as tappable.
- [ ] Each lesson has at least one visual (diagram, scene or animation) where it helps understanding. Any animation is light and respects the phone's reduced-motion setting.
- [ ] Video, if any, is WebM, under 60 seconds, loads only when the learner taps play, and shows its size first. The lesson makes sense without it.
- [ ] Do not use animated WebP for video: it is heavy and has no sound.

## Before publishing

- [ ] Viewed at 375px and 1280px: no cut-off text, no sideways scrolling, and nothing touching or crossing an edge. Zoom in on every drawing and every moment of an animation.
- [ ] A lesson stays under 200 KB, not counting optional media. The build fails if a lesson file plus its animation files is over the limit.
- [ ] Adding, removing or renaming a screen id restarts anyone part-way through that lesson. Decide this is acceptable. Reordering screens, or changing a screen's text while keeping its id, keeps their place (they finish in the old order).
- [ ] Type check, lint, build and tests pass.
- [ ] Do not promise learners something the app does not do. For example, a rating kept on the phone never reaches the owner.

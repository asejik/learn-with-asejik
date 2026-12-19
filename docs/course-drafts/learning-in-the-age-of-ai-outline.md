# Learning How to Learn in the Age of AI: course outline

Status: v2 (2026-12-19), the owner's proposal combined with the first draft and checked against lib/schema.ts, the content tests and docs/COURSE_CHECKLIST.md. Approved by the owner. All three chapters written on the course branch (PRs 192, 193 and Chapter 3).

**Goal:** the learner knows why smooth answers (rereading, highlighting, clean AI summaries) feel like learning but fade, uses the habits with the strongest evidence (testing yourself, spacing, mixing, explaining in your own words), turns any free chatbot into a strict study coach that gives hints instead of answers, and proves what they know with the chat closed.

**Scope boundary:** no chatbot setup, privacy settings walkthroughs or workplace templates. Those live in Use AI Tools Well and Use AI at Work; this course recaps an idea in one sentence where it is needed (for example "keep private files out of free chats") and links to Use AI Tools Well from its finish card.

**Learners** (names not used in any other course):
- **Amaka**, SS3 in Enugu, preparing for WAEC and JAMB (under-18s may read lessons; nothing here collects data).
- **Sadiq**, a junior office worker learning Excel and basic coding on his phone.
- **Chioma**, a nursing graduate preparing for her licensing exam (the Nursing and Midwifery Council of Nigeria exam, or the equivalent in your country).

Nigerian study realities throughout: mobile data limits, power cuts, WAEC, JAMB and university past questions, textbook cross-checks, short phone study sessions. Plain British English: "practice" is the noun, "practise" the verb.

**Shape:** 3 chapters, 8 lessons, 6 or 7 screens each (51 screens as written, 50 minutes at about one minute per screen). Type "course".

## Course file (`course.json`)

| Field | Value |
|---|---|
| `slug` | `learning-in-the-age-of-ai` |
| `title` | Learning How to Learn in the Age of AI |
| `summary` | Use free AI tools to build real memory and skill: test yourself, space your study, and prove what you know without AI. (118 characters) |
| `mode` | `course` |
| `estimatedMinutes` | 50 (measure after writing) |
| `approxKbSize` | measured after writing |
| `canonicalTags` | `artificial intelligence`, `learning skills`, `productivity` |
| `overview` | `about` plus 2 to 5 `youWillLearn` points |
| `finish` | `recap` (2 to 6), `actionPoints` (2 to 5), `nextSteps`, `relatedCourse: "use-ai-well"` |

Title note (owner's decision, kept): "Learning How to Learn" is also the name of a well-known free Coursera course. Our content is our own; the title stays.

## Rules every lesson follows

- Each lesson has an `intro` (240 characters or fewer). From lesson 2 on, the intro starts with a recall prompt about an earlier lesson ("Before you start: without looking back, name the three study traps."). It has no right or wrong answer and adds no screen, so a learner who skipped a lesson is never quizzed on it.
- 2 to 5 key terms in sentence case, each taught on a reading screen of that lesson and in its glossary (lib/checklistContent.test.ts). The terms below are drafts.
- The recap has 2 to 5 lines; the last starts "Try this today:" and is the lesson's off-screen action.
- At most two question screens in a row; every idea taught on a screen before a question needs it; each question stands on its own.
- Swipe instruction "Is each statement true or false?" under a topic title ending ": True or False?" (no either/or titles).
- Each lesson ends with its one-line rule as a fill-in.
- The lessons talk to the learner about learning, never about how the platform or course was made. "The questions after each short reading are the method itself" is fine; "this platform's retry queue" is not.
- Research is stated with its size and place ("a study of about a thousand secondary school maths students in Turkey"), never as a universal law. A rule of thumb with no study behind it, such as "try for three to five minutes first", is called a rule of thumb.
- A prompt helps a free chatbot act like a tutor, but it is not the same as a tutor built by teachers. The lessons never promise the results of the tutor studies.

## Chapter 1: How memory works when AI is in the room

### 1. Why smooth answers fool your brain (`01-the-illusion-of-knowing`)
- **Story:** Amaka reads an AI summary of her biology notes twice the night before a test. It feels clear; in the hall she blanks.
- **Teaches:** familiar is not the same as known; recall (bringing it back without looking) is the real test; rereading, highlighting and reading clean AI summaries feel productive but fade fast; matching lessons to a "learning style" has no good evidence (preferences are real, but using words and pictures helps everyone).
- **Screens (6):** reading (story), reading with drawing (familiarity vs recall; the myth), swipe "Fluency and Memory: True or False?" (one card on learning styles), diagram (three traps: highlighting, rereading, reading AI summaries), choice (why Amaka forgot what looked clear), fill-in (recall beats rereading).
- **Key terms (draft):** Recall, Fluency.
- **Try this today:** after reading one page, close it and write three points from memory before you look back.

### 2. The AI crutch (`02-the-ai-crutch`)
- **Story:** Sadiq copies AI-written Excel formulas all week and freezes in a short test at work.
- **Teaches:** scores while AI helps are not your own skill (Bastani study); AI help can raise the quality of the work without raising what you learned (Fan study); the Brain First rule: try on paper first (a rule of thumb: three to five minutes), then ask.
- **Screens (6):** reading (story), reading with a still bar drawing (practice with AI vs exam without it, from the Bastani study), choice (what went wrong in Sadiq's week), reading (Brain First), match (AI habits to "builds skill" or "becomes a crutch"), fill-in (attempt first).
- **Key terms (draft):** Assisted practice, Brain first.
- **Try this today:** before your next AI question, write your own rough attempt or guesses on paper for three minutes.

### 3. Struggle, spacing and mixing topics (`03-desirable-difficulties`)
- **Story:** Chioma crams pharmacology in one night, then tries the same hours spread over a week.
- **Teaches:** some difficulty helps (desirable difficulty) and some only confuses; beginners learn best from worked examples first, then move to recall (worked-example research); spacing beats cramming for the same time; mixing related question types teaches you to choose the method.
- **Screens (7):** reading (story; spacing), animation (`cram-vs-spaced`: one cram night vs three spaced sessions, Lottie bars, marked as a picture of the idea), reading (desirable difficulty; worked examples first), swipe "Study Effort: True or False?", reading (mixed practice), choice (the best plan for Chioma's week), fill-in (spacing beats cramming).
- **Key terms (draft):** Desirable difficulty, Spacing, Mixed practice, Worked example.
- **Try this today:** split one 60-minute study block into three 20-minute sessions on three different days.

## Chapter 2: Turning a chatbot into a strict tutor

### 4. The strict tutor (`04-the-strict-tutor`)
- **Story:** Amaka's chatbot solves a whole maths question when she only wanted a nudge.
- **Teaches:** chatbots are built to be helpful, so by default they hand over full answers; tutors that give hints and wait did better in the Bastani and Kestin studies (both were built by teachers; a prompt is the closest a free chatbot gets); three rules: no full answer, one hint at a time, wait for my attempt; when truly stuck, ask for a smaller hint or one worked example.
- **Screens (6):** reading (why default chatbots ruin practice), reading with drawing of the three rules and Prompt 1 on the copy card, conversation (Amaka stops a chatbot that dumps a full solution; three replies per turn), reading (smaller hint or a worked example when stuck), choice (the prompt that keeps you thinking), fill-in (hints first, then your attempt).
- **Key terms:** Guardrail, Hints-only prompt.
- **Try this today:** paste Prompt 1 with one hard question and solve it with hints only.

### 5. Recall and wrong-answer debugging (`05-recall-and-debugging`)
- **Story:** Chioma turns her syllabus topics into closed-book quizzes and studies the questions she gets wrong.
- **Teaches:** closed-book quizzes one question at a time; a wrong answer followed by feedback still builds memory (credited to research on unsuccessful retrieval, not Roediger and Karpicke, whose tests had no feedback); find the exact step where the thinking broke.
- **Screens (7):** reading (quizzing, Prompt 2), reading (debugging, Prompt 3), diagram (four parts of an error check: my attempt, the wrong step, the true rule, a fresh question), choice (best move after a wrong practice answer), reading (which recall move fits which goal), match (study goals to recall moves), fill-in (wrong answers plus feedback build memory).
- **Key terms:** Retrieval practice, Error check.
- **Try this today:** take one question you got wrong recently and run Prompt 3 on it.

### 6. Teach-back and mixed practice (`06-teach-back-and-mixing`)
- **Story:** Sadiq explains a spreadsheet formula from memory; the chatbot finds the missing link.
- **Teaches:** explaining in plain words shows the gaps you cannot see by reading; asking a chatbot to find what is missing; asking for a mixed set of related questions.
- **Screens (6):** reading (teach-back, Prompt 4), scene (3 moments: Sadiq explains, the AI flags one missing link, Sadiq fixes it), conversation (Chioma answers "why" questions from the chatbot), reading (asking for a mixed set of three related topics, Prompt 5), swipe "Teach-Back and Mixing: True or False?", fill-in (explaining reveals gaps).
- **Key terms:** Self-explanation, Teach-back.
- **Try this today:** close your notes, explain one idea in five sentences to a chatbot, and ask what you missed.

## Chapter 3: Checking your learning without AI

### 7. The solo check (`07-the-solo-check`)
- **Story:** Amaka checks an AI study note against her textbook and finds a wrong formula.
- **Teaches:** assisted scores hide gaps; the 24-hour solo check on paper; check AI notes against your textbook, syllabus and past papers (the exam marks the syllabus); follow your school's rules on AI, and using AI in an exam is exam malpractice; keep private school or personal files out of free chats (one sentence, from Use AI Tools Well).
- **Screens (6):** reading (the 24-hour solo check; school rules and exam malpractice), scene (4 moments: Amaka catches the wrong formula in her textbook), swipe "Solo Checks: True or False?", diagram (three proof signs: explain it simply, solve a new twist, spot a bad answer), choice (is Sadiq ready for his test at work?), fill-in (real proof happens with the chat closed).
- **Key terms:** Solo check, Exam malpractice.
- **Try this today:** 24 hours after your next AI study session, solve two fresh problems on paper with your phone in another room.

### 8. Your weekly study loop (`08-your-study-system`)
- **Story:** Amaka, Sadiq and Chioma each plan a week.
- **Teaches:** the three-step loop (Brain First, AI Coach, Solo Check); when to keep AI closed (timed mock exams, marked homework and assignments unless the school allows AI, first drafts of your own writing; core facts are left out because lesson 5 uses chatbot quizzes for them); phone out of reach in short focused sessions, and sleep, which helps keep what you learned; real limits (study when the light is on, download notes when data is cheap); saving tested prompts in a phone note.
- **Screens (7):** reading with drawing of the loop, reading (when to keep AI closed), match (study situations to Brain First, AI Coach, Solo Check or No AI), reading (focus, phones and sleep), reading (saved prompts and low-data tips), choice (fix a weak week plan), fill-in (the course rule).
- **Key terms:** Study loop, Focus session.
- **Try this today:** save your two favourite prompts in a phone note and run one full loop this week.

## Pictures

| Lesson | Picture | Kind |
|---|---|---|
| 1 | Familiarity vs recall | Reading drawing |
| 1 | Three traps | Diagram |
| 2 | Practice with AI vs exam without it (bars, from the Bastani study) | Reading drawing (still: nothing needs to move) |
| 3 | One cram night vs three spaced recalls | Lottie animation `cram-vs-spaced` (memory bars: the kit draws rectangles, not curves), built with scripts/animations/lottie_kit.py, respects reduced motion |
| 4 | The three tutor rules | Reading drawing |
| 5 | Four parts of an error check | Diagram |
| 6 | Explain, gap found, fixed | Scene (3 moments) |
| 7 | Catching a wrong formula | Scene (4 moments) |
| 7 | Three proof signs | Diagram |
| 8 | The study loop | Reading drawing |

All drawings follow the checklist: text 12px or more on a phone, nothing touching an edge, 4.5:1 contrast. Each lesson stays under 200 KB with its animation.

## Prompts (copy cards)

All five are plain text, under 600 characters, with straight quotes and [brackets].

1. **Hints-only tutor** (lesson 4): `I am studying [topic]. Act as a strict tutor. Do not give me the final answer or solve the whole problem, even if I ask. First, ask to see my own attempt. Then give me one small hint about the next step only, and wait for my reply. If my answer is wrong, ask a question that helps me spot the mistake myself.`
2. **Closed-book quizzer** (lesson 5): `Quiz me on [topic] at a [secondary school / university / beginner work] level. Ask one short question at a time and wait for my answer. Do not show hints unless I ask. After I answer, tell me what was right, what was missing, and why. Mix practical examples with short "why" questions. Stop after five questions.`
3. **Wrong-answer debugger** (lesson 5): `Here is a practice question on [topic]: [paste question, no private names]. Here is my attempt: [paste your attempt]. Do not write the full correct solution yet. Tell me the exact step where my reasoning went off track, explain the single rule I missed in plain words, and give me one similar question to try myself.`
4. **Teach-back critic** (lesson 6): `I am going to explain [topic] from memory in my own words. Listen like a careful teacher. After I send my explanation, tell me: 1) which parts are accurate, 2) any step that is vague, wrong, or missing, and 3) two tricky follow-up questions that test whether I truly understand it. Wait for my explanation first.`
5. **Mixed quiz** (lesson 6): `Give me [number] practice questions that mix [topic A], [topic B] and [topic C] in random order. Do not say which topic each question is from. Ask one question at a time and wait for my answer. After each answer, tell me if I was right and explain any mistake in plain words.`

## Sources

| Study | What the lessons may say | Status |
|---|---|---|
| [Dunlosky et al. 2013](https://pubmed.ncbi.nlm.nih.gov/26173288/), Psychological Science in the Public Interest | Testing yourself and spaced practice rated most useful of ten techniques; rereading and highlighting rated low | Checked |
| [Roediger and Karpicke 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/), Psychological Science | Rereading wins on a test 5 minutes later; recall practice wins after 2 days and a week; rereading made students more confident than it should have. Tests had no feedback | Checked (the 61% vs 40% figures are from a press release: do not quote) |
| [Bastani et al. 2025](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html), PNAS | About 1,000 secondary school maths students, one school in Turkey, 2023: plain chatbot +48% in practice, 17% worse on the exam without it; hint-giving tutor +127% in practice, about level with students who had no AI on the exam | Checked |
| [Fan et al. 2025](https://arxiv.org/abs/2412.09315v1), British Journal of Educational Technology | 117 university students: ChatGPT help raised essay scores but not knowledge or transfer; the authors suggest it may encourage "metacognitive laziness" | Checked (preprint 2024, journal 2025) |
| [Kestin et al. 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/), Scientific Reports | 316 Harvard introductory physics students: a tutor carefully built by the teachers beat an active-learning class (median 4.5 vs 3.5 after a 2.75 start) | Checked; say "built by the teachers" every time |
| Kalyuga et al. 2003 and [Kalyuga 2007](https://www.doi.org/10.1007/S10648-007-9054-3) (expertise reversal) | Worked examples help beginners most; less as skill grows | Checked (credit here, not to Bjork) |
| [Bjork and Bjork 2011](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf) | Desirable difficulties: harder practice now, better memory later | Checked (2026-12-19) |
| [Kornell, Hays and Bjork 2009](https://doi.org/10.1037/a0015729), JEP: Learning, Memory, and Cognition | A failed recall attempt followed straight away by the answer still helps memory (word pairs and trivia) | Checked (2026-12-19) |
| [Chi et al. 1994](https://doi.org/10.1207/s15516709cog1803_3), Cognitive Science | 24 US eighth graders reading a text about the heart: those prompted to explain each line understood it better than those who read it twice | Checked (2026-12-19); say "small" |
| [Bisra et al. 2018](https://doi.org/10.1007/s10648-018-9434-x), Educational Psychology Review | A meta-analysis of many studies found self-explanation helps learning | Checked |
| [Cepeda et al. 2006](https://pubmed.ncbi.nlm.nih.gov/16719566/) | Spacing beats cramming across many studies | Checked (2026-12-19) |
| [Rohrer and Taylor 2007](https://doi.org/10.1007/S11251-007-9015-8) | Mixing problem types helps maths practice | Checked (2026-12-19) |
| [Rasch and Born 2013](https://pmc.ncbi.nlm.nih.gov/articles/3768102), Physiological Reviews | Sleep after learning helps keep new memories | Checked (2026-12-19) |
| [Newbury et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8893218/), Psychological Bulletin | Losing a night's sleep after learning makes memory somewhat worse (a small effect) | Checked (2026-12-19); say "somewhat" |
| [WAEC Nigeria FAQ](https://waecnigeria.org/index.php/faq) | WAEC cancels the results of candidates found guilty of examination malpractice | Checked (2026-12-19); no fines or prison terms in lessons |
| [Pashler et al. 2008](https://pubmed.ncbi.nlm.nih.gov/26162104/) | No good evidence that matching teaching to learning styles helps | Checked |
| [Kosmyna et al. 2025](https://arxiv.org/abs/2506.08872v1), MIT preprint | Not peer reviewed; 54 people, 18 in the last session | Left out of core teaching. At most one sentence calling it "an early, small study"; "cognitive debt" is not a key term |

No statistic goes into a lesson without its source checked.

## Build order

1. This outline (docs only, to main).
2. Course branch `course/learning-in-the-age-of-ai`, so a half-built course never goes live:
   - Chapter 1 PR: `course.json`, lessons 1 to 3, the `cram-vs-spaced` animation and the bar drawing.
   - Chapter 2 PR: lessons 4 to 6.
   - Chapter 3 PR: lessons 7 and 8 and the finish card.
   - Each PR: content check, type check, lint, unit and browser tests, and a look at 375px and 1280px.
3. Course branch to main after a full read-through, a fact pass against the sources table and the owner's review.

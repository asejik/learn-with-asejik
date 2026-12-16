# Use AI Tools Well: animation plan

Status: approved by the owner (2026-12-04), stills approved (drawn by use-ai-well-stills.py; the HTML it writes was removed 2026-12-16, rerun the script to see them). Built: A (scripts/animations/next-word.py), D (scene in lesson 7), C (scene in lesson 5), B (scripts/animations/chat-remembers.py), E (scene in lesson 8), F (scene in lesson 2). All six built.

## The two tools we already have

| | Scene | Lottie animation |
|---|---|---|
| What it is | 2 to 8 still drawings that fade into each other, each with a caption | Real movement (things slide, type, appear), with captions at key moments |
| Download | None: drawn in the lesson file, a few KB each | The player is 46 KB, downloaded only when the learner taps Play, then kept offline. Learners who already played the card swap have it. Each animation file adds about 20 to 35 KB to its lesson |
| Best for | A short story told in steps | When the movement itself is the lesson |
| Effort | Small | Large: each one is drawn in code (as `scripts/animations/card-swap.py`) |

Both count as teaching screens, respect the phone's reduced-motion setting, and never autoplay.

## Recommendation: 2 Lottie animations, 4 scenes

### Lottie (the movement teaches the idea)

**A. "Guess the next word" (lesson 1, What an AI Chatbot Is).** A question appears: "The capital of Nigeria is...". Three candidate words rise with bars showing how likely each is (Abuja tall, Lagos short, Kano shorter); the tallest is picked and the sentence grows word by word. Then a second question about a small town's population: the bars are all short, but the chatbot still picks one and writes it confidently, and a "made up" stamp appears. Captions: (1) It looks at your words. (2) It scores the likely next words. (3) It picks one and repeats. (4) When nothing is likely, it still picks something, which is how hallucinations happen. About 16 seconds. This is the one idea the whole course rests on, and motion shows it better than words.

**B. "The chat remembers" (lesson 4, Keep the Conversation Going).** Mama Ngozi's chat: her first request, a long draft; her follow-up "Shorter and friendlier" makes the draft shrink and change in place. Then she types about her son's homework in the same chat, and a fabric word slides into the maths answer (old context leaking). She taps "New chat": the screen clears and the maths answer comes back clean. Captions: (1) A vague request gets a long draft. (2) A clear follow-up changes it. (3) A new topic in an old chat picks up old words. (4) A new chat starts clean. About 16 seconds.

### Scenes (a short story in steps)

**C. "Cover it first" (lesson 5, Everyday Jobs).** 4 pictures: a council letter with name, NIN and phone visible; Mama Ngozi lays a strip of paper over them; the phone camera frame shows only the letter's words; the chatbot's plain-words answer, with "confirm with the council office".

**D. "The voice on the phone" (lesson 7, Using AI Safely).** 4 pictures: a short voice note posted online; a laptop copies the voice; a call "from your brother" asking for money urgently; you hang up and call him back on his saved number, and he is fine.

**E. "The meal plan that did not fit" (lesson 8, Honest and Fair).** 3 pictures: a plan full of foods costly or hard to find in her market; Mama Ngozi adds her city, budget and market foods; a new plan with beans, garri and vegetables.

**F. "Where did this app come from?" (lesson 2, Setting Up a Tool).** 3 pictures: a forwarded link to "AI Chat Pro Free"; the fake app asking for her Google and WhatsApp details; Tolu instead searching the official app store and checking the maker's name.

### Not animated (already have a strong visual)
- Lesson 3 (Asking Well): the Context, Goal, Format diagram.
- Lesson 6 (Checking the Answer): the new tap-to-inspect chatbot reply.

## Size check

- Scenes: about 3 to 6 KB each in the lesson file.
- Lottie: lesson 1 and lesson 4 would each grow by about 20 to 35 KB, and stay well under the 200 KB lesson limit. The 46 KB player stays optional (tap to download).

## How we would build it

1. I draw the still pictures first for all six (for A and B, the key frames). You approve or change them, as with the card swap.
2. Then I build the four scenes, then the two Lottie animations, one pull request each, checked at 375px and 1280px and with reduced motion on.
3. Order by value: A, D, C, B, E, F.

## Decisions for the owner

1. Approve 2 Lottie and 4 scenes, or change the mix (for example, all scenes to keep it lighter, or make D a Lottie).
2. Any picture ideas to change before I draw the stills.

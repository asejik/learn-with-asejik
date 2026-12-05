# How APIs Work: expanded course outline

Status: v1 approved by the owner (2026-12-05) and written into content/courses/how-apis-work/. Lesson 1 kept its screens (text edit: a try-today line in its recap). Browser tests that relied on lesson 1 ending the course were updated with the owner's approval; the course-end checks moved to the last lesson.

**Goal:** the learner can explain what an API is, read a simple request and reply without writing code, tell from a status code which side went wrong, keep API keys and app permissions safe, and connect two services with a no-code tool.

**Who it is for:** curious phone users, small business owners who sell online, and people thinking about tech careers. No coding at any point: learners read short requests and replies, they never write them.

**Shape:** 6 lessons in 3 chapters, about 5 to 7 minutes each (about 35 minutes in total, to be measured after writing; today it is 1 lesson, 8 minutes). The current lesson stays; 5 are new. The course changes from "tutorial" to "course", so it moves up the catalog next to the other two courses.

## How every lesson runs

1. A short made-up story. Kemi sells shoes online from Lagos; her cousin Dayo is learning to build apps. They appear through the course.
2. Teaching in small pieces, each term explained before any question uses it.
3. One main activity based on a real situation, a different kind in each lesson where it suits. Only screen types the app already has; no new code.
4. No more than two question screens in a row.
5. A recap, and one thing to try today on your own phone.

## Chapter 1: What an API is

### 1. Understanding APIs (kept)
- **Address:** `01-what-is-an-api` (unchanged)
- **Habit:** picture the waiter: a go-between with a menu (the contract).
- **Teaches (as now):** API, contract, client and server, request and response, JSON, the codes 200, 401, 404 and 500.
- **Change:** screens stay as they are, so nobody part-way through restarts and the browser tests that use this lesson stay valid. Text edits only: a "Try today" line in the recap, and a closing line that points to lesson 2.
- **Try today:** open an app that shows live information and name what it must be asking for.

### 2. APIs hiding in your day (new)
- **Address:** `02-apis-in-your-day`
- **Habit:** one app is often several services working together.
- **Teaches:**
  - One tap can trigger several API calls. Kemi's customer pays on her shop page: the shop asks a payment service (such as Paystack or Flutterwave, or the equivalent in your country), the payment service asks the customer's bank, and the answer comes back to the shop.
  - Other everyday examples: "Sign in with Google", a delivery map, buying airtime inside a bank app.
  - Why companies offer APIs: they earn from them, or more people use their service. Many charge per request after a free amount.
- **Main activity:** scene, tapped through in order: "A Payment, Step by Step" (shop, payment service, bank, back to the shop, receipt).
- **Then:** choice: which services does a food delivery app probably ask? (maps, payments, text messages; not "it builds its own map").
- **Try today:** find "Sign in with Google" or a similar button in one app you use, and name the two services talking.

## Chapter 2: Inside a request and a reply

### 3. Reading a request (new)
- **Address:** `03-reading-a-request`
- **Habit:** every request says where, what action, and who is asking.
- **Teaches:**
  - **Address (endpoint):** the web address of one thing the API offers, for example `/orders`. Extra details after a `?`, such as `?city=Lagos`, narrow the request.
  - **Method:** the action. GET reads, POST creates, PUT or PATCH changes, DELETE removes.
  - **Headers:** extra notes on the envelope, such as the app's key.
  - **Body:** what is being sent, for example the new order, as JSON.
- **Main activity:** tap-to-inspect: Dayo's request to place an order, drawn as a card; tap the method, address, key header and body. Built with the tap-the-diagram screen.
- **Then:** match each shop action to its method (see my orders, place an order, change my delivery address, cancel an order).
- **Try today:** look at a web address in your browser and spot any part after a `?`.

### 4. Reading a reply (new)
- **Address:** `04-reading-a-reply`
- **Habit:** read the first digit of the code, then the message.
- **Teaches:**
  - Code families: 2 means it worked, 3 means look somewhere else, 4 means the request had a problem, 5 means the server had one.
  - New codes beside lesson 1's: 400 (the request was badly formed), 403 (you are known but not allowed), 429 (too many requests, slow down), 503 (the server is busy or down for now).
  - Reading JSON: names and values, lists in square brackets, and groups inside groups. A short order reply with the status "paid", an amount and a list of items.
- **Main activity:** conversation: Kemi's checkout keeps failing; Dayo reads her the codes, and the learner picks what each code means and who should act (Kemi, her customer, or the payment service).
- **Then:** cloze on a JSON reply ("The order total is {blank}").
- **Try today:** when an app shows an error number, read the first digit and decide which side it points to.

## Chapter 3: Use APIs safely and well

### 5. Keys and permissions (new)
- **Address:** `05-keys-and-permissions`
- **Habit:** an API key is a password; an app permission is a key you lend.
- **Teaches:**
  - An API key lets an app use a service in your name, and with payments, spend your money. Never post it in a chat, a screenshot, a public code page or a support message.
  - Many services give a test key and a live key: build with the test one; keep the live one secret.
  - If a key leaks: make a new one in the service's dashboard and switch the old one off ("roll" or "revoke" the key).
  - "Sign in with Google" and permission screens: you let an app see some things without giving it your password. Read what it asks for. Remove apps you no longer use (the setting is called "Third-party apps and services" or similar in your Google account; the name can change).
  - Limits: services cap how many requests you can send (the 429 from lesson 4) to stay fair and safe.
- **Main activity:** swipe cards, safe or risky: pasting a live key into a WhatsApp group to get help; a test key in a practice project; an app asking for your contacts when it only shows the weather; removing an old quiz app's access.
- **Try today:** open your Google account's list of connected apps and remove one you no longer use.

### 6. Connect apps without code (new)
- **Address:** `06-connect-without-code`
- **Habit:** describe the job as "when this happens, do that".
- **Teaches:**
  - Trigger and action: the "when" and the "do".
  - Webhooks in plain words: instead of your app asking again and again "has she paid yet?", the payment service calls your app the moment the payment arrives.
  - No-code tools such as Zapier and Make connect services this way; they have free plans with a monthly limit (no figures, since plans change).
  - Reading a service's developer page: what it offers, what key it needs, its limits and prices.
  - Kemi's flow: when a payment succeeds, add a row to her sales sheet and email her the order.
- **Main activity:** match each "when" to a sensible "do", then a choice to put Kemi's flow in order.
- **Try today:** write one "when this happens, do that" for a task you repeat every week.
- **Course wrap-up** comes here.

## Delivery notes

- Every lesson keeps a recap; the course finish card is rewritten for 6 lessons, with a related course link to Use AI Tools Well.
- One drawing per new lesson, built to the spacing rule. No new animation for now; lesson 2's payment scene could become one later if you want.
- Short request and JSON examples are shown as drawings or inline code, in a size readable at 375px. They are read, never typed.
- Summary, tags and time estimate updated; summary stays within 140 characters. The summary keeps "code-free".
- **Addresses frozen:** lesson 1 keeps its address and screens. New lessons get new addresses.
- **Progress impact:** none for lesson 1. Learners who finished the tutorial see 5 new lessons unlocked after it.
- **Tests:** lesson 1 tests now expect a Next lesson link; the course finish card is tested on lesson 6.

## Facts to check before writing

| Claim | Source to check |
|---|---|
| Method meanings, the codes 400, 403, 429, 503, 3xx | MDN HTTP reference, RFC 9110, RFC 6585 (429) |
| Paystack and Flutterwave offer test and live keys and webhooks | Their developer docs |
| Google's connected-apps setting name | Google Account help |
| Zapier and Make have free plans | Their pricing pages (no figures in the lesson) |

# Axel's Remix of Drivee Today

# Drivee AI — Module 1: Today

## Build a calm, modern, action-first dealership workspace

You are designing and building **Drivee AI**, an AI smart assistant for dealership lead management.

This screen is called **Today**.

Today is the first screen a dealership user opens in the morning. It should immediately tell them:

1. what matters right now

2. what needs action first

3. what Drivee AI recommends next

4. how to take action without leaving the page

This is **not** a reporting dashboard.

This is **not** a traditional CRM.

This is an **AI work surface**.

The product should feel like:

- **Linear** in polish

- **Superhuman** in speed and clarity

- **Attio** in modern structure

- but still warm, automotive, and easy for dealership teams to use

The UI should feel:

- calm

- premium

- fast

- highly interactive

- never cluttered

- not overly “SaaS generic”

- not corporate boring

- not noisy

---

## Core Product Goal

The user should understand their day in under 10 seconds and complete the next best action in under 30 seconds.

This page should make users feel:

- “I know exactly what needs my attention”

- “The AI is helping me, not replacing me”

- “This is easy and actually useful”

- “I want to keep using this all day”

---

## Primary Design Principles

1. **Action over information**

   Every major card should lead to action, not just display data.

2. **One dominant focal point**

   Each role should have one clear primary work area.

   Do not create competing visual centers.

3. **AI should feel helpful, not noisy**

   Show AI suggestions with confidence, but avoid over-explaining everything.

4. **Modern but human**

   The UI should feel smart and polished, but never cold or robotic.

5. **Reward progress**

   Use subtle delight when users complete meaningful work:

   - confetti

   - check animations

   - tiny success pulses

   - lightweight toasts

6. **Role-specific, not cosmetic**

   BDC Agent, Sales Manager, and GM/Owner should feel genuinely different in priorities and layout.

7. **Reduce cognitive load**

   Fewer cards, stronger hierarchy, clearer spacing, better grouping.

---

## Tech Stack

- React

- Vite

- TypeScript

- Tailwind CSS

- shadcn/ui

- Lucide React

- Framer Motion

- canvas-confetti

- Recharts only if truly needed

- Inter for UI

- JetBrains Mono only for key metrics / numbers

---

## Overall Layout

Top navigation stays consistent across roles.

Structure:

1. Sticky top nav

2. Greeting + AI morning brief

3. Compact hero metrics row

4. One dominant primary work area

5. Secondary support cards underneath

The page should feel clean and breathable.

Avoid dense enterprise dashboard energy.

---

## Top Nav

Include:

- Drivee logo

- Tabs: Today, Leads, Conversations, Appointments, Workflows, Coach, Insights, Admin

- Role switcher

- Notifications

- User avatar

- Dark mode toggle

Behavior:

- sticky on scroll

- translucent background with blur

- subtle border

- premium hover states

Role switching should animate smoothly with a soft fade / content transition, not a harsh snap.

---

## Greeting Block

Large greeting with time-of-day logic.

Examples:

- Good morning, Sarah.

- Good afternoon, Mike.

Under it, show a one-line AI brief summarizing the day by role.

Keep it sharp, high-value, and readable in one glance.

Do not make this section too tall.

---

# ROLE 1: BDC AGENT

## Mental model:

“I need to know who to respond to, who needs follow-up, and how to move deals forward fast.”

This should be the default view.

### Hero metrics

Show 4 compact cards:

- Priority conversations

- Appointments today

- Avg response time

- Streak / momentum

These should be compact, elegant, and clickable.

Each card should lead somewhere or filter the primary work area.

### Primary work area: Priority Queue

This is the heart of the page.

Show 5–7 AI-ranked queue cards only.

Do not overload with too many cards.

Each queue card should include:

- priority badge

- customer name

- vehicle of interest

- wait time

- latest inbound message

- AI drafted reply preview

- short “why this is priority” explanation

- subtle AI confidence label such as:

  - Ready to send

  - Needs review

  - High-value lead

Actions:

- Send reply

- Edit

- Book appointment

- Open conversation

- Take over

- More menu

Important:

The queue card must feel very usable and very satisfying.

The AI reply block should look special but not flashy.

Use a soft highlighted treatment, not a heavy gradient gimmick.

### Queue card interaction behavior

When Send Reply is clicked:

- button animates to success

- a subtle success pulse happens

- card collapses into a completed state

- card slides away

- next card moves up smoothly

When the queue is fully cleared:

- trigger tasteful confetti

- show a satisfying “queue cleared” state

- then suggest the next best action, such as:

  - revive cold leads

  - confirm appointments

  - review at-risk leads

### Secondary cards for BDC

Use a 2-column grid below the queue.

Include:

1. Today’s Appointments

2. Follow-ups Due

3. Wins Feed

4. Slipping Leads

5. Next Best Action

Keep these tighter and more compact than the queue.

The Wins Feed should feel live and rewarding.

The Slipping Leads card should feel helpful, not alarming.

The Next Best Action card should feel smart and AI-native.

---

# ROLE 2: SALES MANAGER

## Mental model:

“Where is my team slipping, who needs help, and what should I intervene on?”

### Hero metrics

Show 4:

- Team pace

- Appointments at risk

- Coaching flags

- SLA breach rate

### Primary work area: Team Board

This should be the dominant section.

Show rep rows/cards that are easy to scan.

Each rep should show:

- response time

- queue size

- appointments today

- replies sent

- current status

Actions:

- View

- Message

- Reassign leads

This should not feel like a boring table.

It should feel like a calm operational board.

### Secondary cards

1. Coaching Queue

2. Appointments at Risk

3. Team Wins Feed

4. Manager Next Best Action

Keep manager view focused on oversight and intervention, not deep analytics.

---

# ROLE 3: GM / OWNER

## Mental model:

“Is the store healthy, where are we leaking, and what needs executive attention?”

### Hero metrics

Show 4:

- Store health score

- Appointments today

- Deals at risk

- Lead volume trend

### Primary work area: Store Health Panel

This should feel executive, clean, and high-signal.

Left side:

- appointment / lead funnel with simple, beautiful visualization

Right side:

- deals at risk

- exposed pipeline

- recommended intervention

Do not make this analytics-heavy.

Keep it strategic and readable.

### Secondary cards

1. Source ROI Snapshot

2. Team Performance Summary

3. Alerts & Anomalies

4. Executive Next Best Action

The owner view should feel more strategic and less operational than the other two.

---

## Interaction Quality

This matters a lot.

Use tasteful motion and feedback throughout:

- hover lift

- border glow shift

- count-up metrics

- fade-slide content transitions

- subtle success states

- confetti only for meaningful wins

Use toasts sparingly and elegantly.

Avoid:

- too many animations firing at once

- overly playful motion

- gamification overload

- flashy gradients everywhere

This should feel premium, not gimmicky.

---

## Visual Style

Use a warm light background and excellent spacing.

Design tone:

- premium

- light

- structured

- calm

- soft shadows

- rounded corners

- subtle borders

- polished typography

- modern card hierarchy

Do not make it look like:

- Salesforce

- a dense CRM

- a generic admin dashboard

- a crypto app

- a neon futuristic concept mockup

---

## UX Priorities

Please optimize for:

1. immediate readability

2. fast action-taking

3. emotional satisfaction after completing work

4. strong hierarchy

5. low visual clutter

6. role clarity

---

## Mock Data

Generate realistic dealership mock data:

- customers

- reps

- active conversations

- appointments

- wins

- at-risk leads

Vehicle mix should feel realistic:

Toyota, Honda, Ford, Chevy, Tesla, etc.

All mock conversations should feel believable and dealership-specific.

---

## Routes / future connections

Stub routes only:

- /conversations/:id

- /leads/:id

- /appointments/:id

- /coach/flag/:id

- /insights

For now, use polished placeholders for future modules.

---

## Constraints

Do NOT overbuild this module.

Do not include:

- full conversation thread views

- admin settings

- heavy analytics pages

- advanced workflow builders

- too many charts

- too many competing sections

- weather widgets

- power-user keyboard shortcut systems for v1

This screen should stay focused.

---

## Most important outcome

When I open this page, I should immediately feel:

“This is my dealership command center for today.”

“It helps me work.”

“It feels modern and alive.”

“It makes me want to click around.”

“It is actually easier than my CRM.”

Build the highest-quality version of this experience.

Be opinionated.

Prefer fewer, better components over more components.

Prioritize usability, delight, and strong visual hierarchy.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://drivee-today-hq.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ad628afe-e25d-4fad-b93d-d62ae8d2859a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `feat/visual-hierarchy` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

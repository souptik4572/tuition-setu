---
version: alpha
name: TuitionSetu
description: "Paper and ink for everything a teacher reads, one bright key for the next step. Joins the app's own look (sky keys that press down, green for WhatsApp, rounded Baloo headlines) with the warm paper, near-black ink and thin lines of CLAUDE_DESIGN.md. Phone first, English by default, Bengali and Hindi drawn properly."
colors:
  primary: "#1CB0F6"
  on-primary: "#141413"
  light:
    paper: "#FAF9F5"
    clay: "#F0EEE6"
    tan: "#E3DACC"
    notebook: "#FFFFFF"
    ink: "#141413"
    soft-ink: "#5E5D59"
    hairline: "#D1CFC5"
    edge: "#87867F"
    sky: "#1CB0F6"
    sky-lip: "#1899D6"
    green: "#58CC02"
    green-lip: "#46A302"
    ocean: "#0A6FA8"
    orange-band: "#FFE9CC"
    orange-mark: "#FFD199"
    orange-text: "#7A3E00"
    orange: "#FF9600"
    red: "#C62F2F"
    rule: "#CDE7F4"
    margin-line: "#FFB65C"
    bubble: "#DCF5C9"
    on-key: "#141413"
  dark:
    paper: "#141413"
    clay: "#262523"
    tan: "#3D3D3A"
    notebook: "#1F1E1C"
    ink: "#FAF9F5"
    soft-ink: "#B0AEA5"
    hairline: "#3D3D3A"
    edge: "#87867F"
    sky: "#49C0F8"
    sky-lip: "#2A8FC4"
    green: "#58CC02"
    green-lip: "#3F8F02"
    ocean: "#7FD3FA"
    orange-band: "#3D2A10"
    orange-mark: "#6B4210"
    orange-text: "#FFE6C4"
    orange: "#FFB54D"
    red: "#FF8A80"
    rule: "#2E3B42"
    margin-line: "#8A5A22"
    bubble: "#24411A"
    on-key: "#141413"
typography:
  headline: { fontFamily: "Baloo Da 2", fontSize: 35px, fontWeight: 700, lineHeight: 40px, letterSpacing: -0.3px }
  headline-bengali: { fontFamily: "Baloo Da 2", fontSize: 35px, fontWeight: 700, lineHeight: 42px }
  title: { fontFamily: "Baloo Da 2", fontSize: 30px, fontWeight: 700, lineHeight: 34px, letterSpacing: -0.3px }
  title-bengali: { fontFamily: "Baloo Da 2", fontSize: 30px, fontWeight: 700, lineHeight: 38px }
  section: { fontFamily: "Baloo Da 2", fontSize: 20px, fontWeight: 700, lineHeight: 28px }
  key: { fontFamily: "Baloo Da 2", fontSize: 20px, fontWeight: 700, lineHeight: 28px }
  key-small: { fontFamily: "Baloo Da 2", fontSize: 17px, fontWeight: 600, lineHeight: 25px }
  row: { fontFamily: "Hind Siliguri", fontSize: 18px, fontWeight: 600, lineHeight: 26px }
  body: { fontFamily: "Hind Siliguri", fontSize: 16px, fontWeight: 400, lineHeight: 24px }
  label: { fontFamily: "Hind Siliguri", fontSize: 16px, fontWeight: 600, lineHeight: 24px }
  second-line: { fontFamily: "Hind Siliguri", fontSize: 15px, fontWeight: 400, lineHeight: 22px }
  tab: { fontFamily: "Hind Siliguri", fontSize: 14px, fontWeight: 500, lineHeight: 20px }
  notebook: { fontFamily: "Tiro Bangla", fontSize: 22px, fontWeight: 400, lineHeight: 42px }
  quote: { fontFamily: "Tiro Bangla", fontSize: 18px, fontWeight: 400, lineHeight: 32px }
  message: { fontFamily: "Tiro Bangla", fontSize: 17px, fontWeight: 400, lineHeight: 28px }
  score: { fontFamily: "Baloo Da 2", fontSize: 76px, fontWeight: 700, lineHeight: 80px }
rounded:
  sm: 10px
  md: 12px
  lg: 14px
  xl: 16px
  2xl: 24px
spacing:
  edge: 20px
  group: 24px
  row-gap: 12px
  key-gap: 10px
  choice-gap: 8px
  touch: 44px
  top-bar: 48px
  tab-bar: 80px
motion:
  press: { duration: 90ms, timingFunction: ease-out }
  switch: { duration: 150ms, timingFunction: ease }
  sheet: { duration: 160ms, timingFunction: ease-out }
  strand: { duration: 550ms, timingFunction: "cubic-bezier(0.2, 0.9, 0.3, 1.15)" }
  arch: { duration: 1000ms, delay: 350ms, timingFunction: ease-out }
components:
  key-next: { backgroundColor: "{colors.light.sky}", textColor: "{colors.light.on-key}", typography: "{typography.key}", rounded: "{rounded.lg}", height: 56px, padding: 0 14px }
  key-whatsapp: { backgroundColor: "{colors.light.green}", textColor: "{colors.light.on-key}", typography: "{typography.key}", rounded: "{rounded.lg}", height: 56px, padding: 0 14px }
  key-outline: { backgroundColor: "{colors.light.paper}", textColor: "{colors.light.ink}", typography: "{typography.key-small}", rounded: "{rounded.sm}", height: 46px, padding: 0 14px }
  key-raised: { backgroundColor: "{colors.light.notebook}", textColor: "{colors.light.ink}", typography: "{typography.key-small}", rounded: "{rounded.sm}", height: 46px, padding: 0 14px }
  key-disabled: { backgroundColor: "{colors.light.clay}", textColor: "{colors.light.soft-ink}", rounded: "{rounded.lg}", height: 56px }
  key-delete: { backgroundColor: "{colors.light.red}", textColor: "{colors.light.notebook}", typography: "{typography.key}", rounded: "{rounded.lg}", height: 56px }
  text-link: { textColor: "{colors.light.ocean}", typography: "{typography.label}", height: 44px }
  choice: { textColor: "{colors.light.ink}", rounded: "{rounded.sm}", height: 44px, padding: 0 12px }
  choice-chosen: { backgroundColor: "{colors.light.ink}", textColor: "{colors.light.paper}", rounded: "{rounded.sm}", height: 44px, padding: 0 12px }
  text-field: { backgroundColor: "{colors.light.notebook}", textColor: "{colors.light.ink}", rounded: "{rounded.md}", height: 50px, padding: 0 14px }
  row-to-check: { backgroundColor: "{colors.light.orange-band}", textColor: "{colors.light.orange-text}", height: 64px, padding: 7px 20px }
  row-chosen: { backgroundColor: "{colors.light.clay}", textColor: "{colors.light.ink}", height: 68px, padding: 8px 20px }
  tile: { backgroundColor: "{colors.light.clay}", textColor: "{colors.light.ink}", rounded: "{rounded.sm}", size: 40px }
  tile-to-check: { backgroundColor: "{colors.light.orange-mark}", textColor: "{colors.light.ink}", rounded: "{rounded.sm}", size: 40px }
  tile-teacher: { backgroundColor: "{colors.light.tan}", textColor: "{colors.light.ink}", rounded: "{rounded.sm}", size: 56px }
  notebook-page: { backgroundColor: "{colors.light.notebook}", textColor: "{colors.light.ink}", typography: "{typography.notebook}" }
  message-bubble: { backgroundColor: "{colors.light.bubble}", textColor: "{colors.light.ink}", typography: "{typography.message}", rounded: "{rounded.xl}", padding: 14px 16px 16px }
  sheet: { backgroundColor: "{colors.light.paper}", textColor: "{colors.light.ink}", rounded: "{rounded.2xl}", padding: 12px 20px 18px }
---

# TuitionSetu: design system and build plan

## Overview

TuitionSetu is for private tutors in West Bengal, mostly 22 to 35, who teach in batches and talk to parents on WhatsApp. After class they note two lines ("Riya ch5 test 14/20, HW 2 din koreni"). On Sunday each parent gets a short message in their own language, and the teacher approves every one. They use the app one-handed between batches, so each screen asks one thing and offers one obvious next step.

**The rule: paper and ink for everything you read, one bright key for the next step.**

- **From the app today:** the sky key that presses down, green for WhatsApp, rounded Baloo headlines, the number check, orange for "look at this".
- **From CLAUDE_DESIGN.md:** warm paper and clay, near-black ink, 1px lines instead of boxes, ink for whatever is chosen, a serif for reading, almost no shadow.
- **New here:** ruled notebook paper, the bridge, and typefaces that draw Bengali and Hindi properly.

Three things make it TuitionSetu. Everything else stays plain.

1. **Ruled paper** holds the teacher's own words, wherever they appear.
2. **A green bubble** holds what the parent will read.
3. **The bridge** is the week. *Setu* means bridge: one strand for each student, notes on the left bank, messages on the right.

### How to use this file

1. Read down to "Reference Code" (line 599) before changing anything. The code and the Bengali list after it are for the steps that name them.
2. Follow "Build Plan" in order, one commit per step. Pass a step's check before starting the next.
3. This file decides how things look, what they say and how the phone screens connect. `SPEC.md` still decides data, privacy, the number check and roles. The front matter holds the exact values. `CLAUDE_DESIGN.md` isn't needed beside it: what this design takes from it is already here.
4. The target is the Next.js app in this repo, on phones (below Tailwind's `lg`). From `lg` up, keep today's layouts; they pick up the new colours, type and keys by themselves.
5. Boards are drawn 390 × 844. If `docs/design/` has their pictures, compare each screen with the board named beside it.
6. Two things hold at every step: the app opens in English, and nothing reaches a parent until the teacher sends it.

## Colors

| Name | Light | Dark | CSS variable | Used for |
|---|---|---|---|---|
| Paper | `#FAF9F5` | `#141413` | `--paper` | Behind every screen |
| Clay | `#F0EEE6` | `#262523` | `--field` | Initials, the chosen row, a disabled key |
| Tan | `#E3DACC` | `#3D3D3A` | `--tan` (new) | The teacher's own tile in Settings |
| Notebook | `#FFFFFF` | `#1F1E1C` | `--surface` | Ruled paper, text fields, white keys |
| Ink | `#141413` | `#FAF9F5` | `--ink` | Text, outlines, whatever is chosen |
| Soft ink | `#5E5D59` | `#B0AEA5` | `--muted-foreground` | Second lines, captions |
| Hairline | `#D1CFC5` | `#3D3D3A` | `--hairline` | Between rows |
| Edge | `#87867F` | `#87867F` | `--field-border` | Around fields and choices, a switch that is off |
| Sky | `#1CB0F6` | `#49C0F8` | `--sky` | The next step, one on a screen |
| Sky lip | `#1899D6` | `#2A8FC4` | `--sky-lip` | The 4px under it |
| Green | `#58CC02` | `#58CC02` | `--green` | Opens WhatsApp |
| Green lip | `#46A302` | `#3F8F02` | `--green-lip` | The 4px under it |
| Ocean | `#0A6FA8` | `#7FD3FA` | `--ocean` | Links, and what has been checked |
| Orange band | `#FFE9CC` | `#3D2A10` | `--orange-tint` | Behind something to check |
| Orange mark | `#FFD199` | `#6B4210` | `--highlight` | Behind the number that is off |
| Orange text | `#7A3E00` | `#FFE6C4` | `--on-highlight` | The reason, on the band |
| Orange | `#FF9600` | `#FFB54D` | `--orange` | The line under that number, the finished arch |
| Red | `#C62F2F` | `#FF8A80` | `--danger` | Deleting, a wrong PIN |
| Blue rule | `#CDE7F4` | `#2E3B42` | `--rule` (new) | The notebook's lines |
| Margin | `#FFB65C` | `#8A5A22` | `--margin-line` (new) | The notebook's margin |
| Message | `#DCF5C9` | `#24411A` | `--bubble` | What the parent will read |

- One sky key on a screen. If two things look equally next, the screen is asking two questions.
- Green means WhatsApp and nothing else: the send key, and the message itself.
- Orange means "look at this": a number that doesn't match, a reading the app isn't sure of. The one exception is the arch of a finished week.
- Ink fill means chosen. Ocean means a link, or something checked against the notes. Red is for deleting, and for a PIN or field that was wrong.
- Text is never sky, green or orange. Labels on sky and green stay #141413 in both themes.
- Never show a state by colour alone. Pair it with a word or an icon.
- Every text and background pair used here is at least 4.5:1 in both themes. Edge is at least 3:1 on paper, clay and notebook. Hairline separates rows and edges paper things; a field or a choice gets the stronger edge.

## Typography

Baloo Da 2 is the app talking: headlines and keys. Hind Siliguri gets you around: rows, labels, fields. Tiro Bangla is for reading: notes and messages. Each draws Latin and Bengali as one design, so "Riya" and "রিয়া" sit together. For Hindi, Baloo 2, Hind and Tiro Devanagari Hindi stand behind them in the same stacks.

| Role | Set in | Size on line | Where |
|---|---|---|---|
| `type-headline` | Baloo Da 2 bold | 35 on 40, Bengali 35 on 42 | Tab screens, questions, week done, a student's name |
| `type-title` | Baloo Da 2 bold | 30 on 34, Bengali 30 on 38 | Task screens |
| `type-section` | Baloo Da 2 bold | 20 on 28 | Group headings (22 on 30 on Today) |
| Key | Baloo Da 2 bold | 20 on 28 | Outline keys 18 semibold, small keys 17 semibold |
| `type-row` | Hind Siliguri semibold | 18 on 26 | The first line of a row |
| Body | Hind Siliguri regular | 16 on 24, or 17 on 26 | Explanations |
| Label | Hind Siliguri semibold | 16 on 24 | Above a field, text links |
| `type-second` | Hind Siliguri regular | 15 on 22, soft ink | The second line of a row, captions |
| Tab | Hind Siliguri medium, bold when current | 14 on 20 | Nothing on screen is smaller than this |
| Notebook | Tiro Bangla | 22 on 42 | The note being written |
| Quote | Tiro Bangla | 18 on 32, 20 on 38 on question screens | The note quoted back |
| Message | Tiro Bangla | 17 on 28 | What the parent reads; its title is Hind Siliguri bold 17 on 26 |
| Score | Baloo Da 2 bold | 76 on 80 | "12 / 15" on the total question |

- Digits are 0 to 9 in every language, so the marks a parent reads match the marks in the notebook. With `Intl`, use the `-u-nu-latn` locales, as `lib/util/dates.ts` already does.
- Sentence case everywhere. No uppercase labels, no letterspacing.
- Headlines run to two lines at most and balance themselves (`text-wrap: balance`).
- Text fields are never under 16px, or iPhones zoom in.
- Put `lang` on any text that isn't in the app's language: names of languages, notes, messages.

## Layout

- Drawn at 390 wide. It must work from 360 to 430. Screen edge 20, groups 24 apart, nothing you tap under 44 high.
- Rows run edge to edge and keep the 20 inside. Separate rows with one hairline and groups with space. Lists are never boxed.
- The boards leave 48px at the top for the phone's status bar. In a browser use `max(12px, env(safe-area-inset-top))`.
- **Tab screens** (Today, Messages, Students): a 48px line with a `type-second` text on the left and the profile tile on the right, the headline 4 to 8px under it, tabs at the bottom. The profile tile is 44px, clay, corners 12, initials in Baloo bold 18, and opens Settings.
- **Task screens** (everything else, `phoneNav={false}`): a 48px bar with a 44px icon key pulled 10px into the edge (back arrow, or × when leaving a note), then optional 16/24 soft-ink text beside it and at the right end. The title sits 2px under the bar.
- **The dock** holds the next step at the bottom of the screen: paper, a hairline on top, one 56px key, and at most one text link under it. On tab screens it rests on the tab line.
- `TabHeader`, `TaskBar` and `Dock` in `components/ts/screen.tsx` (Reference Code 8) are these three frames. Use them everywhere, so no screen has its own idea of where things sit.
- On short phones the page scrolls. The tabs and the dock stay.

### Responsive Behavior

Below `lg` is this design. On tablets and phones held sideways, keep the phone layout in a column 430 wide, centred. From `lg` up, today's two-column screens stay as they are. New screens (Settings, Language) use the same 430 column there.

## Elevation & Depth

Only keys have depth, and it is a solid lip, never a blur: 4px under sky, green and red keys, 3px under white ones. Pressing a key moves it down by its lip, and the lip disappears.

Only sheets cast a shadow: `0 -2px 2px #00000003, 0 -4px 4px #00000005, 0 -16px 24px #0000000A`, over a scrim of `rgba(20, 20, 19, 0.5)`. Everything else is flat.

## Shapes

| Radius | Used for |
|---|---|
| 10 (`rounded-sm`) | Choices, tiles, small keys, switches |
| 12 (`rounded-md`) | Text fields, quotes, PIN boxes, the profile tile |
| 14 (`rounded-lg`) | Big keys |
| 16 (`rounded-xl`) | The example note, reminder previews |
| 24 (`rounded-t-2xl`) | The top of a sheet |
| 16 4 16 16 | The message bubble: the small corner is top right, like any message you have sent |

## Motion & Micro-interaction

- Keys press in 90ms. Switches slide in 150ms. Sheets use the existing `animate-rise`.
- When a note is saved, its new strands grow up from the deck one after another, 550ms each.
- When the week is done, every strand rises, 28ms apart, while the orange arch draws itself in one second. This is the only celebration in the app.
- While a message is being written, a caret blinks at its end.
- Nothing moves on its own anywhere else. `globals.css` already stops all of it for `prefers-reduced-motion`.

## Voice & Content Strategy

- Headlines talk like a person: "How did the 5 PM batch go?", "17 students to go", "Did you send it to Mrs Sen?"
- Keys say exactly what will happen: "Save 12/15", "Add Sohini", "Read Riya's message". Never "Submit" or "OK".
- Use names and numbers from the teacher's own notes instead of general words.
- The app says "I" only when it is unsure or has a limit: "I can't see inside WhatsApp, so I'm asking before I tick Riya off."
- When something fails, say what happened and what to do. No apologies, no exclamation marks, no emoji.
- "AI" appears only in Settings and when the AI itself is the problem.

Use the new words at every width:

| Today's word | New word |
|---|---|
| Home | Today |
| Review, Weekly review | Messages |
| Needs you, to check | A question, 2 quick questions |
| Update | Message |
| Approve | Gone. Sending approves. |
| Flagged | The reason: "A number doesn't match your notes" |
| Out of date | "You added a note after this was written" |
| On your machine | On your laptop |

**Privacy wording follows where the AI runs.** Today that is the laptop, so say "Students' details stay on your laptop". The boards say "phone"; use that only once the AI runs on the phone.

**Bengali** is friendly Kolkata speech with আপনি. Keep the English words teachers already say: ব্যাচ, টেস্ট, নোট, মেসেজ.

## Components

### Keys (`components/ts/key.tsx`)

| Variant | Looks like | Used for |
|---|---|---|
| `primary` | Sky, ink label, 4px sky lip | The next step, one on a screen |
| `whatsapp` | Green, ink label, 4px green lip | Opening WhatsApp |
| `secondary` | 1px ink outline, no fill, no lip | Everything else you could do |
| `raised` (new) | White, hairline border, 3px lip | PIN pad, totals, rewrite choices |
| `text` | Ocean text, still 44 high | Small detours, one under a big key |
| `danger` | Red, white label, 4px red lip | The last step of deleting |

Sizes: `big` 56 high, corners 14. `default` 46 high, corners 10. `small` and `icon` 44. A disabled key turns clay with a soft-ink label and no lip, and says what's missing when it can ("Pick a total"). While something saves, the key says so ("Saving…") and is disabled.

### Choices, rows, switches and fields (`components/ts/field.tsx`)

- **Choice:** 44 high, corners 10, 1px edge. Chosen fills with ink and the label turns to paper. Used for class, batch, tone, language and names. A name found in the note also gets a 16px check.
- **Row:** at least 64 high, 40px initials tile, `type-row` over `type-second`, a 20px chevron. A long name wraps; it is never cut. A row that needs a look has the orange band behind it, a tile in orange mark, and its reason in orange text, semibold.
- **Group heading:** `type-section` on the left, the count in `type-second` on the right, 14px above and 8px below.
- **Radio row:** at least 68 high with a 26px ring and a 14px ink dot. The chosen row turns clay.
- **Switch:** 52 × 32, corners 10, with a 24px knob. Ink when on, edge when off. The whole row is the switch.
- **Field:** 50 high, corners 12, white, 1px edge, 18px text, label 6px above. Say what's missing underneath, in words, while they type: "3 more digits".

### Tabs (`components/ts/nav-links.tsx`)

Three: Today, Messages, Students. A 2px ink line on top; 24px icons (`House`, `MessageCircle`, `Users`) over 14px labels; the current one ink and bold, the others soft ink. The raised Capture key goes. The laptop keeps its own top bar.

### Screen frames (`components/ts/screen.tsx`, new)

`TabHeader` for the top of the three tab screens, `TaskBar` for the bar on every other screen, `Dock` for the next step. The column around them is `flex flex-col`, `min-h-[calc(100dvh-var(--nav))]` on tab screens and `min-h-dvh` on task screens, with the safe-area padding on top. The dock sticks to the bottom however long the page is.

### Ruled paper (`components/ts/ruled-paper.tsx`, new)

White with blue rules and an orange margin. The line height of the text equals the distance between the rules.

| Use | Step, shift, margin | Around it |
|---|---|---|
| Writing a note | 42, 6, 48 | Full width, at least 380 high, text inset 64 |
| Example on Today | 36, 6, 42 | 110 high, corners 16, text 19px soft ink, inset 56 |
| Quote (`NoteQuote`) | 32, 5, 32 | Corners 12, hairline, text 18px, inset 44, caption under it |
| Quote on a question | 38, 5, 32 | The same with 20px text |

Draw the rules as SVG strokes. Hairline CSS gradients disappear when a phone scales the page.

### The bridge (`components/ts/bridge.tsx`, new)

- One strand per active student. Done strands are sky, 4px wide, or 2px when there are more than 40. The rest are 2px hairlines.
- The arch is ink as far as the week has got, then hairline. When everyone is sent or skipped it turns orange and the parent's bubble fills with message green.
- Today counts students with notes. Messages counts messages sent.
- It stands on a 2px ink line: the tab line on Today (pull it down 2px so the line passes in front), or its own line elsewhere.
- Its `label` says the same thing in words, so a screen reader gets "19 of 28 have notes".

### The message (`components/ts/message-bubble.tsx`)

Full-width green bubble, padding 14px 16px 16px. Keep `segmentMessage` and its tests. The bold title line switches to Hind Siliguri bold; paragraphs sit 12px apart. A number that doesn't match is a `mark` in orange mark with a 3px orange line under it. On phones drop the clay panel, the "To …" header and the "Preview · not sent" line around it.

### Checked, or not

- **Checked:** one line under the bubble, 20px check, ocean, 16/24 semibold: "Every number matches your notes". On the right, an underlined ink "Show me" opens the note lines it was checked against.
- **Not checked:** a full-width orange band. `TriangleAlert` 22px and an 18/26 bold title ("18/25 isn't in your notes"), then "On Thursday you wrote:" and the quote.

### Sheets (`components/ts/modal.tsx` with `sheet`)

Paper, top corners 24, a 40 × 4 handle, padding 12px 20px 18px, Baloo bold 28/34 title. Rows inside a sheet run edge to edge. Closing it always leaves things as they were.

### PIN (`components/ts/pin-pad.tsx`)

Six boxes 46 × 56, corners 12, 8px apart, white; empty hairline, filled 1px ink with a 14px dot, the next one 2px ocean. `raised` keys 62 high, corners 14, 26/34 semibold.

### Toasts (`components/ts/toast.tsx`)

Keep today's: ink fill, paper text, Undo at the right end, gone after six seconds. On phones lift it above the dock: `bottom-[calc(var(--nav)+100px)]`.

## Do's and Don'ts

- Do put the next step at the bottom, where a thumb is.
- Do quote the teacher's line on ruled paper whenever you ask about it or check against it.
- Do let every mistake be undone from a toast instead of asking "Are you sure?" first. Deleting is the exception.
- Do write a language's name in its own script: English, বাংলা, हिन्दी.
- Don't show a key for something that isn't built yet.
- Don't put cards inside cards, or a list in a box.
- Don't add a second bright colour, a gradient, a stock illustration or a badge count.
- Don't use a status chip on phones. The group heading and the second line already say it.
- Don't read the phone's language to choose the app's.

## Screens

Phone layouts, each listed from top to bottom. "Also" covers states the boards don't show. Quoted words are the English to use. Home, Say it and A message also have dark boards; Home, Sunday's list, a message, Settings and Language have Bengali ones.

| Screen | Route | Board | Step |
|---|---|---|---|
| Today | `/` | Home, after class · Home, first day · Choose a batch | 4 |
| Type a note | `/capture` | Type it | 5 |
| The saved note | `/capture/[id]` | What the note became | 6 |
| A question | `/needs-you/[id]` | Question: who is this? · Question: out of how many? | 7 |
| Messages | `/cycles/[id]` | Sunday: the list | 8 |
| One message | `/cycles/[id]?student=` | A message, ready to send · A number that doesn't match · Back from WhatsApp | 9 |
| Week done | `/cycles/[id]/done` | The week is done | 10 |
| Students, one student, add | `/students…` | Students · One student · Add a student | 11 |
| Settings, language | `/settings`, `/settings/language` (new) | Settings · Settings: app language | 12 |
| Unlock, setup | `/login`, `/setup` | Unlock, with app lock on · Welcome · How messages sound | 13 |

### Today

`app/page.tsx` with a new `app/today.tsx`. Today is `lg:hidden`; what is there now goes inside `hidden lg:flex`.

1. "Thursday, 24 December" and the profile tile.
2. Headline from `batchJustTaught()`: "How did the 5 PM batch go?" With no class today that has had time to finish: "Tell me about your last class".
3. "Class 7 and 8, 6 students" and, on the right, the link "Change batch". It opens the sheet "Which batch?": one row per batch ("Tue, Thu 5 PM" over "Class 7 and 8, finished just now"), the current one clay with a check, and "Add a batch" at the end. Choosing one goes to `/?batch=…`, which wins over the clock.
4. The example note on ruled paper, always the same one. Tapping it starts a note.
5. One sky key, "Type a note" (`PenLine`), to `/capture?batch=…`. When voice and photo exist this row becomes a sky "Say it" that fills the width and outline "Type" and "Photo" keys beside it.
6. "2 quick questions": the first two from `loadNeedsYou`, and "See all 5" when there are more. No questions, no heading.
7. At the bottom of the page: "19 of 28 have notes", "Messages on Sunday" (from `reportDay`), and the bridge standing on the tab line. All of it links to Messages.

Also:
- No student has a note this week: in place of the questions, "This is your week" and "Each student you mention adds a strand to the bridge. When every strand is up, every parent has heard from you."
- No students yet: headline "Who do you teach?", the line "Add your first student, then tell me how class went.", one sky key "Add a student", no example and no bridge.
- The AI is off: an orange band under the first line, "The AI on your laptop is off. Notes still save, and I'll read them when it's back."
- The AI runs on another computer (`health.loopback` is false): the same band, "The AI runs on another computer, so students' details leave this laptop."
- "Sign out", the theme toggle and the AI pill leave this screen for Settings.

### Type a note

`app/capture/capture-form.tsx`.

1. Bar: × , "5 PM batch" (opens the batch sheet), and the class date on the right, "Thursday, 24 Dec" (opens today's date picker).
2. The note on full-width ruled paper with a hairline above and below. The field grows with the text instead of scrolling inside itself.
3. "3 of 6 students mentioned" and "Tap to add", then a choice for each student in the batch. Names found in the text are ink with a check: match first name, message name and nicknames with `normalizeName` and `wholeWord` from `lib/util/text.ts`. Tapping another name adds it on a new line and puts the cursor after it. Without a batch, leave this part out.
4. Dock: "English, বাংলা or Banglish, any way you like." over a sky "Save note", disabled while the note is empty.

`app/capture/page.tsx` reads `?batch=` and `?about=` (a student's id, whose name starts the note) and passes the students in. Keep `useNoteDraft`: closing never loses a note. Keep the "Can't reach your laptop" help, restyled as an orange band.

### The saved note

`app/capture/[id]/note-view.tsx`.

1. × and the title "Saved. Here's what I understood."
2. A row per student: the name, then each fact on its own line ("Chapter 5 test, 14/20", "Rushing in algebra, missed HW twice"). On the right: "Fix" on an auto-matched name (`undoResolve`, then its question), "Answer" on one waiting for the teacher, "Left out" on an ignored one.
3. "22 of 28 have notes", "3 more just now", and the bridge with the new strands growing, on its own ink line.
4. "Done" and, under it, "Add another note".

Also:
- Still reading: title "Saved. Reading it now." over the note on ruled paper, and "You can close the app. Anything unclear will wait for you on Today."
- Couldn't read it: title "Saved, but I couldn't read it." Keep today's four causes and their keys; the cause sits in an orange band.

### A question

`app/needs-you/screen.tsx` and `item.tsx`. On a phone every question is a task screen of its own: back arrow, "1 of 2", the question as a headline, the note line as a large quote with "From Tuesday's note, 5 PM batch" under it, then the answers, then the dock. Answering opens the next question, or Today after the last one.

| Type | Headline | Answers | Dock |
|---|---|---|---|
| `unmatched_name` | Who is 'Riyu'? | Radio rows: each candidate (the first marked "Most likely"), "Someone else" (search and pick), "A new student" (today's four fields, name filled in; not for assistants). Then the switch "Remember this nickname" over "Next time, 'Riyu' is Riya. I won't ask again." | "Yes, it's Riya", "Leave this line out" |
| `missing_total` | Kabir got 12. Out of how many? | The score, "12 / 15", its slash 64px medium in edge, with "That's 80%" under it. `raised` keys 15, 20, 25, 30, 50, 100 in three columns, 56 high, 22/30 bold; leave out any smaller than the score. The chosen one is ink, pressed down, no lip. "A different total" opens a number field. | "Save 12/15", "Leave this score out" |
| `impossible_score` | Riya got 25 out of 20. Is that right? | Two number fields, Score and Out of | "Save 15/20", "Leave this score out" |
| `unattributed` | Who is this about? | Search, then radio rows of students | "It's Riya", "Leave this line out" |
| `fee_prompt` | Is Riya's fee still due? | None | "Yes, add a reminder", outline "No" |
| `unsupported_entry` | I can't find this in your note | "Show my note" | "Leave it out" |

- Nothing is chosen for them on a total: until one is picked the score reads "12 / ?" and the key is disabled, "Pick a total". The board shows it after tapping 15.
- "Leave this line out" acts at once and offers Undo in the toast. No confirmation box on phones.
- `/needs-you` stays as the plain list behind "See all". A `failed_note` item opens its saved note.
- Change the titles where they are built, in `lib/pipeline/needs-you.ts`.

### Messages

`app/cycles/[id]/review.tsx` and `app/cycles/data.ts`.

1. The date and the profile tile. Headline "17 students to go": everyone not sent or skipped.
2. "11 of 28 sent" and "21–27 Dec", then the bridge on its own ink line.
3. Groups, in this order. Leave out empty ones.

| Group | `WeekStatus` | Second line |
|---|---|---|
| Check first, orange rows | `flagged` | From the first issue. G1 "A number doesn't match your notes", G2 "Riya's name is missing", G3 "Names another student", G4 "Not all in বাংলা", G6 "Mentions fees", G7 "Has stray AI text" |
| | `stale` | You added a note after this was written |
| | `needs_you` | One question to answer first |
| | `approved` | Opened in WhatsApp. Did it go? |
| Ready to read | `checked` | Mrs Sen, in বাংলা |
| To write | `notes`, `writing` | Notes saved · Writing… |
| No notes this week | `no_notes` | Add two lines, or skip this week |
| Sent | `sent`, `skipped` | Sent at 6:12 PM · Skipped |

4. The dock shows one key, the first that applies:
   1. While writing: outline "Stop".
   2. Rows with `canWrite`: "Write 14 messages".
   3. A `checked` row: "Read Riya's message".
   4. A row to check: "Check Tanmoy's message", or "Answer about Kabir" when it is a question.
   5. Only `no_notes` rows left: "Skip the last 2 and finish".

When the last student is sent or skipped, call `completeCycle` straight away; it leads to the finished week. `ReviewRow` needs `parentName`, `sentAt` and the first issue's rule. Without a parent's name the second line is "Riya's parent, in বাংলা".

Also: no week yet (`/cycles/current`), headline "No notes yet this week", "Your first note starts the week.", sky "Type a note".

### One message

The `?student=` half of `review.tsx`.

1. Back arrow, "12 of 28", and a chevron to the next message.
2. "Riya's message", then "To Mrs Sen, in বাংলা".
3. The bubble, then the checked line. "Show me" opens the quotes in `detail.sources` with "Your note on Thursday." and, when there is a `trendBasis`, "Before this, Riya's average was 58%."
4. Three equal outline keys: Edit, Rewrite, Skip.
5. Dock: green "Send on WhatsApp".

**Sending is one tap.** The green key opens `wa.me` and approves in the same tap (Reference Code 13). Coming back shows the sheet "Did you send it to Mrs Sen?" with "I can't see inside WhatsApp, so I'm asking before I tick Riya off.", then "Yes, next message", outline "Not yet", and the link "Open WhatsApp again". Yes goes to the next message to read, then to the ones to check, then finishes the week.

**Editing** happens inside the bubble, between the greeting and the sign-off: a white field with an ink border, 17/28. Dock: outline "Cancel" and sky "Save and check".

**A number that doesn't match** shows the orange band in place of the checked line.
- G1 and exactly one score in `facts.assessments`: sky "Change it to 17/25" puts that score in and saves with `editDraft`.
- Any other issue: sky "Fix the message" opens editing. The band's title is the reason.
- Under it: "Keep 18/25, it's right" (`dismissFlag`). After either, a checked line says what was done, with Undo (`restoreFlag`, or `editDraft` with the old text).

Also:
- `stale`: band "You added a note after this was written", sky "Write it again".
- `approved`: "Opened in WhatsApp. Did it go?", the green key again, and the link "Yes, it's sent".
- `sent`: "Sent on Sunday, 6:12 PM" and no keys. `skipped`: "Skipped this week" and outline "Undo skip".
- `needs_you`: "One question about Kabir first", sky "Answer it". `no_notes`: sky "Type a note", link "Skip this week".
- Being written: the text streams into the bubble with a caret, and the dock has outline "Stop".
- Rewriting an edited message still asks first, because it replaces the teacher's words.
- An assistant reads everything here with no keys, and "Only the owner and teachers can send messages."

### Week done

`app/cycles/[id]/done/page.tsx`. No tabs. The date, the headline "26 parents heard from you this week", and the bridge with `finale` on its own ink line. Then four lines with hairlines between, soft-ink label on the left and semibold value on the right: Skipped ("Sohini and Sayan"), You edited ("4 messages"), Time taken ("18 minutes"), Next week starts ("Monday, 28 December"). Leave out a line that is empty. Dock without a hairline: "Done".

### Students

`app/students/roster.tsx`, `data.ts`.

1. "5 batches" and the profile tile. Headline "28 students".
2. Search ("Name or nickname"), then batch choices that scroll sideways: All, then each batch.
3. A group per batch, students without one last under "No batch". Rows are 60 high: tile, name, "Class 7", and on the right the last mark ("14/20", 17/24 semibold) with a small trend icon when there is a trend: `TrendingUp` ocean, `TrendingDown` in orange text. Otherwise "No marks yet".
4. Dock on the tab line: "Add a student".

`RosterRow` needs `lastMark` and `trend`. Move the trend rule out of `computeFacts` in `lib/pipeline/facts.ts` into a function both can use. Archived students sit behind a text link at the end of the list, "3 archived students".

### One student

`app/students/profile.tsx`.

1. Back arrow, "Edit" on the right. The name as a headline, "Class 7, Tue and Thu 5 PM".
2. "Marks are going up", "Marks are steady" or "Marks are slipping", and "See as a list". The last six marks as a 2.5px ocean line, 112px tall, over rules at 25, 50, 75 and 100% (start at 0 if any mark is under 25), and above it the chosen mark: "Chapter 5 test, 14/20 on 24 Dec". Tapping a dot chooses it. With fewer than three marks show the list.
3. Lines with hairlines between, `type-second` label over a 17/24 medium value: the parent's number with outline icon keys for a call and WhatsApp, "Also called", "Remember for messages", "Last message".
4. Dock: "Add a note about Riya", to `/capture?about=…`.

Archive and Delete move to the end of the Edit screen. Assistants don't see Edit.

### Add a student

`app/students/student-form.tsx`. Five things: name, class (choices 5 to 12 in four columns, then "Other"), batch, parent's WhatsApp number, "Messages in". Then "Nicknames and other details can wait." The key names them: "Add Sohini".

- Under the number, while typing: "3 more digits", then a checked "Messages go to +91 90000 00007".
- `messageName` starts as the first name. Everything else (name in messages, subjects, parent's name, nicknames, notes, fees) is on Edit, under "More details".
- Remove the "Fields marked *" line and the stars. The key stays disabled until the five are there and says what's missing.

### Settings

`app/settings/page.tsx`, new. Rows 54 high: 22px icon, 17/24 medium label, the current value in soft ink, a chevron.

- **You:** a 56px tan tile, the name, "Signs off as Mita Ma'am". Opens name and sign-off (`updateMemberProfile`).
- **This app:** Language, Appearance (Same as phone, Light, Dark).
- **Messages:** Tone (Warm, Plain, Formal; Plain is `neutral`), Message day, Fee reminders (Ask each time, Off).
- **Your data:** AI runs on "Your laptop" (the model's name and whether it is running), Use on a phone (`/phone`), Sign out.

Add App lock, Reminders, Backup and Delete everything only when they work. Each value opens a task screen of radio rows that saves on tap. Use one owner-only action, `updateSettings(key, value)`, that checks the value with `WorkspaceSettings.shape[key]` and calls `updateWorkspace`; other roles see the rows without chevrons. Don't check it with `WorkspaceSettings.partial()`: in Zod 4 that fills in every default, so changing the tone would also empty the subjects and reset the time zone. "Same as phone" clears the saved theme in `lib/client/theme.ts`.

### Language

`app/settings/language/`, new. Title, then "This changes the words in the app. Parents still get messages in the language you chose for each student." Radio rows 72 high, the name in its own script at 20/28: English ("The default"), বাংলা ("Bengali"), हिन्दी ("Hindi", once it is translated). The key speaks the chosen language: "Keep English", "বাংলা চালু করুন". From Bengali, English reads "Switch to English", so there is always a way back.

### Unlock and setup

- **Unlock** (`app/login/login-screen.tsx`): the 60px mark, "Hello, Mita", "Enter your PIN", the boxes, the pad, "Forgot PIN?". Keep the tries, the pause and the passphrase as they are.
- **Welcome** (`app/setup/setup-wizard.tsx`): a notebook and a message in front of the finished bridge, "From your notebook to every parent", "Type two lines after class. On Sunday, every parent gets a message in their own language, and you approve each one.", "Students' details stay on your laptop", "Get started".
- **How messages sound:** "How should your messages sound?", your name, "What do students call you?" (choices made from the name: Mita di, Mita Ma'am, Mita Miss, and "Something else" for anyone who is da, Sir or anything besides), Tone, "Most parents read", and a green bubble that changes as they choose.
- Then the PIN, the AI check and the first students, as today, in the new look. "1 of 4" on the right of the bar.

### Anything not listed

Start from a task screen: one question or plain statement as the title, the teacher's words on ruled paper if there are any, the answers as rows, and the next step in the dock.

## Languages

- English is always the default, whatever language the phone is in. The choice is made in Settings and kept on that device in the `ts_locale` cookie.
- The app's language, the language of each parent's messages and the language of the notes are three separate things. Changing one never changes another.
- `lib/i18n/en.ts` is the source. `bn.ts` and `hi.ts` are typed against it, so a missing string fails the type check. Hindi joins `WORDS` when `hi.ts` is complete.
- Sentences are functions, not glued pieces: `haveNotes(19, 28)`. Bengali puts the numbers in a different order.
- Bengali joins endings to names and numbers. Use `possessiveBn` and `countBn` (Reference Code 12).
- "Bengali Strings" has the wording that is already drawn. Write the rest in the same voice and list new Bengali in the commit message so a fluent reader can check it.

## Build Plan

**Before step 1:** save this file as `DESIGN.md` in the repo root and add one line to `CLAUDE.md`: "Anything on screen follows DESIGN.md; SPEC.md decides data, privacy and roles." To see it on a phone, run `npm run dev:lan` and open the laptop's address on the same Wi-Fi.

**Test on sample students, never on the teacher's real ones.** Put `DATABASE_PATH=./data/design.db` in front of `npm run db:migrate`, then `db:seed`, `reset-pin` and `dev`. That is a separate database with six made-up students.

**Every step's check:** `npx next typegen && npx tsc --noEmit`, `npm run lint` and `npm test` pass; then look at the changed screens at 390 × 844 and 360 × 640, light and dark, beside their boards. If you can't open a browser, say so and ask for a look before moving on. Each step's "verify" says what else to look at. If a class you just added does nothing in `npm run dev`, save `globals.css` again or restart: while testing this file, new class names were sometimes missed until then.

### Part A: works now, over home Wi-Fi

1. **Colours, type and lines.** `app/globals.css`, `app/fonts.ts` and the font classes in `app/layout.tsx` (Reference Code 1 and 2). Then run the sweep once (3). → verify: every existing screen, at 390 and at 1280, on warm paper with thin lines and sentence-case labels, and nothing broken.
2. **Words.** `lib/i18n/`, `lib/util/bengali.ts` and the rest of the layout (2, 4 and 12). From here on, every string a step touches moves into `en.ts` and `bn.ts` together. → verify: with the browser set to Bengali, the app opens in English.
3. **Shared parts.** `key.tsx`, `field.tsx`, `nav-links.tsx`, `app-shell.tsx`, `screen.tsx`, `ruled-paper.tsx`, `bridge.tsx` (5 to 10), then the bubble, sheet, toast and PIN from "Components". Test `bridgePaths`: at 0, at all, and that the built arch ends where the unbuilt one starts. → verify: a temporary page with every part, beside the boards "Keys and controls" and "Notebook, bridge, message". Delete it afterwards.
4. **Today.** (11) Test `parseBatch` with "Tue/Thu 5 PM", "Tuesday, Thursday 6:30pm", "Sat 12 PM", "Morning batch" and "Sunday"; and `batchJustTaught` before the first class, after two classes, and on a free day. → verify: no students, no notes, five questions, the AI off.
5. **Type a note.** → verify: a 20-line note, and on a real Android phone the key staying above the keyboard. On an iPhone it comes back when the keyboard closes.
6. **The saved note.** → verify: reading, each of the four failures, a note about nobody.
7. **Questions.** → verify: all six types, and landing on Today after the last.
8. **Messages.** → verify: every group in the table, each dock key, and an assistant's view.
9. **One message.** (13) → verify: ready, then WhatsApp open, then sent, with no blocked window on a real phone; a flagged number fixed and undone.
10. **Week done.** → verify: with skipped students, and with reduced motion on.
11. **Students.** → verify: search by nickname, no batches, an archived student, an assistant's view.
12. **Settings and Language.** Sign out moves here. → verify: Bengali on, every tab, and back to English.
13. **Unlock and setup.** → verify: a wrong PIN, the pause, the passphrase, a fresh database.
14. **Finish.** Walk the whole week in Bengali and in dark. Add `possessiveBn` to the title in `lib/pipeline/assemble.ts` (its test expects the old "-এর") and spell Bengali months out in `formatRange`. Remove what nothing uses any more. → verify: keyboard focus on every control, and a screen reader through one full week.

### Part B: needs new server code first

15. **Photo of the register.** The schema and `transcribe` types are there, with no screen. A file input with `capture` opens the camera even over plain Wi-Fi. Then "Did I read this right?": the photo, each line in Tiro, an orange band with two keys for a number it isn't sure of ("Is that 12 or 17?"), "Retake" and "Save note".
16. **A fee reminder on one message.** A switch row under the checked line, "Add a polite fee reminder". Needs an action that sets it and assembles the message again.
17. **Rewrite, three ways.** Rewrite opens raised keys: Shorter, Warmer, More formal. `POST /api/drafts/generate` takes only a cycle and a student today.
18. **Fix any line of a saved note.** `undoResolve` reopens only ignored and auto-matched lines.
19. **Backup and Delete everything.**

### Part C: needs HTTPS or a phone app

Opened at `http://192.168…`, the app is not a secure context, so browsers switch off the microphone, notifications, fingerprint sign-in, the contact picker and installing as an app. Two ways out: finish the hosted version, or wrap the app for Android and iPhone. Until then the note field works with the microphone on the phone's own keyboard.

20. **Say it.** Live words on ruled paper, names underlined in sky as they are recognised, "Stop and save". The browser's own speech recognition may send audio to a server, which breaks the privacy promise, so use recognition that runs on the phone or the laptop.
21. **Parents from contacts.** "Saved as 'Riya r Ma'? I'll fill in Riya as the student." Chrome on Android only.
22. **Reminders.** Ten minutes after a batch ends, the evening before message day for students with no notes, and when messages are ready.
23. **Fingerprint unlock, and AI on the phone.** Only then does the wording change to "stay on your phone".

## Reference Code

This code was run in a copy of this repo at commit `c088752`: types and lint are clean, all 244 existing tests still pass, and the results were compared with the boards. Paste it, then adapt it where the repo has moved on.

### 1. `app/globals.css`

Replace the token block that opens the file (keep the shadcn variables under it, but set `--ring: var(--ink)`), and the whole dark block:

```css
/* Design tokens: DESIGN.md. */
:root {
  --paper: #faf9f5;
  --surface: #ffffff;
  --field: #f0eee6;
  --tan: #e3dacc;
  --hairline: #d1cfc5;
  --field-border: #87867f;
  --ink: #141413;
  --ink-strong: #141413;
  --muted-foreground: #5e5d59;

  --sky: #1cb0f6;
  --sky-lip: #1899d6;
  --on-sky: #141413;
  --ocean: #0a6fa8;
  --on-ocean: #ffffff;
  --sky-tint: #f0eee6;
  --on-sky-tint: #0a6fa8;

  --orange: #ff9600;
  --on-orange: #141413;
  --highlight: #ffd199;
  --on-highlight: #7a3e00;
  --on-mark: #141413;
  --orange-tint: #ffe9cc;

  --green: #58cc02;
  --green-lip: #46a302;
  --on-green: #141413;
  --bubble: #dcf5c9;
  --bubble-meta: #5e5d59;

  --rule: #cde7f4;
  --margin-line: #ffb65c;
  /* 2px line, 8px, 52px tabs, then the home indicator. */
  --nav: calc(62px + max(18px, env(safe-area-inset-bottom)));

  --caution: #ffe9cc;
  --on-caution: #7a3e00;
  --caution-border: #ffd199;
  --danger: #c62f2f;
  --danger-lip: #8e1f1f;
  --on-danger: #ffffff;
  --danger-tint: #ffe4e4;
  --on-danger-tint: #8e1f1f;
  --sent: #141413;
  --on-sent: #faf9f5;
  --skip-border: #87867f;

  /* shadcn/ui variables stay here */
}
```

```css
:root[data-theme="dark"] {
  --paper: #141413;
  --surface: #1f1e1c;
  --field: #262523;
  --tan: #3d3d3a;
  --hairline: #3d3d3a;
  --field-border: #87867f;
  --ink: #faf9f5;
  --ink-strong: #faf9f5;
  --muted-foreground: #b0aea5;

  --sky: #49c0f8;
  --sky-lip: #2a8fc4;
  --on-sky: #141413;
  --ocean: #7fd3fa;
  --on-ocean: #141413;
  --sky-tint: #262523;
  --on-sky-tint: #7fd3fa;

  --orange: #ffb54d;
  --on-orange: #141413;
  --highlight: #6b4210;
  --on-highlight: #ffe6c4;
  --on-mark: #ffe6c4;
  --orange-tint: #3d2a10;

  --green: #58cc02;
  --green-lip: #3f8f02;
  --on-green: #141413;
  --bubble: #24411a;
  --bubble-meta: #b0aea5;

  --rule: #2e3b42;
  --margin-line: #8a5a22;

  --caution: #3d2a10;
  --on-caution: #ffe6c4;
  --caution-border: #6b4210;
  --danger: #ff8a80;
  --danger-lip: #c25e56;
  --on-danger: #141413;
  --danger-tint: #3d1a1a;
  --on-danger-tint: #ffb4ab;
  --sent: #faf9f5;
  --on-sent: #141413;
  --skip-border: #87867f;
}
```

Inside `@theme inline`, add three colours and two animations, and replace the font and radius lines:

```css
--color-tan: var(--tan);
--color-rule: var(--rule);
--color-margin-line: var(--margin-line);

/* Each stack ends in a face with Devanagari, so Hindi falls through to it. */
--font-sans: var(--font-hind-siliguri), var(--font-hind), system-ui, sans-serif;
--font-display: var(--font-baloo-da), var(--font-baloo), sans-serif;
--font-reading: var(--font-tiro-bangla), var(--font-tiro-hindi), Georgia, serif;
--font-heading: var(--font-display);

/* 10 choices, tiles and small keys; 12 fields and the notebook; 14 big keys; 16 messages; 24 sheets. */
--radius-sm: 10px;
--radius-md: 12px;
--radius-lg: 14px;
--radius-xl: 16px;
--radius-2xl: 24px;
--radius-3xl: 24px;
--radius-4xl: 24px;

--animate-strand: strand 550ms cubic-bezier(0.2, 0.9, 0.3, 1.15) backwards;
--animate-arch: arch 1s ease-out 350ms backwards;

@keyframes strand {
  from {
    transform: scaleY(0);
  }
}
@keyframes arch {
  from {
    stroke-dashoffset: 1;
  }
}
```

In `@layer base`, set the body weight to 400, make the focus ring `2px solid var(--ink)`, and delete the three `[lang|=…]` font rules. At the end of the file add the type roles:

```css
@utility type-headline {
  font: 700 35px/40px var(--font-display);
  letter-spacing: -0.3px;
  text-wrap: balance;
  &:lang(bn),
  &:lang(hi) {
    line-height: 42px;
    letter-spacing: 0;
  }
}
@utility type-title {
  font: 700 30px/34px var(--font-display);
  letter-spacing: -0.3px;
  text-wrap: balance;
  &:lang(bn),
  &:lang(hi) {
    line-height: 38px;
    letter-spacing: 0;
  }
}
@utility type-section {
  font: 700 20px/28px var(--font-display);
}
@utility type-row {
  font: 600 18px/26px var(--font-sans);
}
@utility type-second {
  font: 400 15px/22px var(--font-sans);
  color: var(--muted-foreground);
}
```

### 2. `app/fonts.ts` and `app/layout.tsx`

```ts
import { Baloo_2, Baloo_Da_2, Hind, Hind_Siliguri, Tiro_Bangla, Tiro_Devanagari_Hindi } from "next/font/google";

export const balooDa = Baloo_Da_2({ subsets: ["latin", "bengali"], weight: ["500", "600", "700"], variable: "--font-baloo-da" });
export const hindSiliguri = Hind_Siliguri({ subsets: ["latin", "bengali"], weight: ["400", "500", "600", "700"], variable: "--font-hind-siliguri" });
export const tiroBangla = Tiro_Bangla({ subsets: ["latin", "bengali"], weight: "400", variable: "--font-tiro-bangla" });
// Hindi only, so these load when a page uses them.
export const baloo = Baloo_2({ subsets: ["devanagari"], weight: ["500", "600", "700"], variable: "--font-baloo", preload: false });
export const hind = Hind({ subsets: ["devanagari"], weight: ["400", "500", "600", "700"], variable: "--font-hind", preload: false });
export const tiroHindi = Tiro_Devanagari_Hindi({ subsets: ["devanagari"], weight: "400", variable: "--font-tiro-hindi", preload: false });
```

In the layout, keep the `Metadata` and `Viewport` types and the `metadata` export:

```tsx
import { ThemeSync } from "@/components/ts/theme-toggle";
import { THEME_SCRIPT } from "@/lib/client/theme";
import { LocaleProvider } from "@/lib/i18n/client";
import { getLocale } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";
import * as fonts from "./fonts";
import "./globals.css";

export const viewport: Viewport = {
  viewportFit: "cover",
  // Keeps the bottom key above the keyboard on Android.
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f5" },
    { media: "(prefers-color-scheme: dark)", color: "#141413" },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();
  return (
    // suppressHydrationWarning: THEME_SCRIPT sets data-theme on <html> before React hydrates.
    <html lang={locale} className={cn(...Object.values(fonts).map((f) => f.variable), "h-full antialiased")} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <ThemeSync />
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
```

### 3. The sweep

Retires the old heavy weights, uppercase labels and double borders in one go. Run it once, in step 1, before any of the new parts exist.

```bash
grep -rlE 'font-extrabold|uppercase|border(-[trbl])?-2|border-b-4' app components/ts --include='*.tsx' | xargs perl -pi -e '
  my $w = /font-display/ ? "font-bold" : "font-semibold"; s/\bfont-extrabold\b/$w/g;
  s/ ?(?:\w+:)*(?:uppercase|tracking-\[0\.[68]px\]|border-b-4)(?![\w-])//g; s/\bborder(-[trbl])?-2\b/"border" . ($1 \/\/ "")/ge;'
```

### 4. `lib/i18n/`

```ts
// en.ts: grows screen by screen
/** Every word on screen. bn.ts and hi.ts are typed against this file, so a missing string fails the type check. */
export const en = {
  tabs: { today: "Today", messages: "Messages", students: "Students", settings: "Settings" },
  today: {
    afterBatch: (clock: string) => `How did the ${clock} batch go?`,
    anyDay: "Tell me about your last class",
    questions: (n: number) => (n === 1 ? "1 quick question" : `${n} quick questions`),
    haveNotes: (n: number, total: number) => `${n} of ${total} have notes`,
    messagesOn: (weekday: string) => `Messages on ${weekday}`,
  },
  language: {
    title: "Language",
    help: "This changes the words in the app. Parents still get messages in the language you chose for each student.",
  },
};
export type Words = typeof en;
```

```ts
// bn.ts
import { countBn } from "@/lib/util/bengali";
import type { Words } from "./en";

export const bn: Words = {
  tabs: { today: "আজ", messages: "মেসেজ", students: "ছাত্রছাত্রী", settings: "সেটিংস" },
  today: {
    afterBatch: (clock) => {
      const time = clock.split(/\s/)[0];
      return `${time.includes(":") ? `${time}-এর` : `${countBn(Number(time))}র`} ব্যাচ কেমন হলো?`;
    },
    anyDay: "শেষ ক্লাসটা কেমন হলো?",
    questions: (n) => `${countBn(n)} ছোট প্রশ্ন`,
    haveNotes: (n, total) => `${total} জনের মধ্যে ${n} জনের নোট আছে`,
    messagesOn: (weekday) => `মেসেজ ${weekday}`,
  },
  language: {
    title: "ভাষা",
    help: "অ্যাপের লেখাগুলো এই ভাষায় দেখাবে। অভিভাবকদের মেসেজ আগের মতোই যাবে, যাঁর জন্য যে ভাষা বেছেছেন।",
  },
};
```

```ts
// index.ts
import type { Language } from "@/lib/schemas/common";
import { bn } from "./bn";
import { en, type Words } from "./en";

/** Hindi joins when hi.ts is complete. */
export const WORDS = { en, bn } satisfies Partial<Record<Language, Words>>;
export type Locale = keyof typeof WORDS;
export const LOCALE_COOKIE = "ts_locale";

/** English unless the teacher chose otherwise in Settings. The phone's own language is never used. */
export const parseLocale = (saved: string | undefined): Locale => (saved !== undefined && Object.hasOwn(WORDS, saved) ? (saved as Locale) : "en");
```

```ts
// server.ts
import "server-only";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, parseLocale, WORDS } from "./index";

export const getLocale = async () => parseLocale((await cookies()).get(LOCALE_COOKIE)?.value);
export const getWords = async () => WORDS[await getLocale()];
```

```tsx
// client.tsx
"use client";

import { createContext, use, type ReactNode } from "react";
import { WORDS, type Locale } from "./index";

const LocaleContext = createContext<Locale>("en");

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export const useWords = () => WORDS[use(LocaleContext)];
```

```ts
// app/settings/actions.ts, for step 12
"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LOCALE_COOKIE, parseLocale } from "@/lib/i18n";
import { requireMember } from "@/lib/auth/require-member";

/** Kept on this device, like the theme: two people can share a workspace and read different languages. */
export async function setLocale(choice: string): Promise<void> {
  await requireMember();
  (await cookies()).set(LOCALE_COOKIE, parseLocale(choice), { path: "/", sameSite: "lax", maxAge: 400 * 24 * 3600 });
  redirect("/settings");
}
```

### 5. `components/ts/key.tsx`

Replace the variants, sizes and classes; `Key` and `KeyLink` stay as they are.

```tsx
type Variant = "primary" | "secondary" | "raised" | "whatsapp" | "text" | "danger";
type Size = "big" | "default" | "small" | "icon";

// Depth is a lip, never a blur: pressing drops the key by the lip height and the lip disappears.
const variants: Record<Variant, string> = {
  primary: "bg-sky font-bold text-on-sky shadow-[0_4px_0_0_var(--sky-lip)] active:translate-y-1",
  whatsapp: "bg-green font-bold text-on-green shadow-[0_4px_0_0_var(--green-lip)] active:translate-y-1",
  secondary: "border border-ink bg-transparent font-semibold text-ink active:bg-field",
  raised: "border border-hairline bg-surface font-semibold text-ink shadow-[0_3px_0_0_var(--hairline)] active:translate-y-[3px]",
  text: "bg-transparent px-1 font-sans text-base font-semibold text-ocean",
  danger: "bg-danger font-bold text-on-danger shadow-[0_4px_0_0_var(--danger-lip)] active:translate-y-1",
};

const sizes: Record<Size, string> = {
  big: "h-14 rounded-lg px-3.5 text-xl",
  default: "h-[46px] rounded-sm px-3.5 text-[17px]",
  small: "h-11 rounded-sm px-3 text-base",
  icon: "size-11 rounded-md",
};

const base =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-display whitespace-nowrap no-underline transition-[transform,box-shadow] duration-[90ms] ease-out select-none active:shadow-none [&_svg]:size-5 [&_svg]:shrink-0";

const disabledStyle = "cursor-not-allowed border-0 bg-field font-semibold text-muted-foreground shadow-none active:translate-y-0";

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode };

function keyClass({ variant = "primary", size = "default", className }: Omit<Common, "children">, disabled?: boolean) {
  return cn(base, sizes[size], variant === "secondary" && size === "big" && "text-lg", variant === "text" && "h-11", disabled ? disabledStyle : variants[variant], className);
}
```

### 6. `components/ts/field.tsx`

```ts
export const labelClass = "text-base font-semibold text-ink";

export const inputClass = (invalid?: boolean) =>
  cn("h-[50px] w-full min-w-0 rounded-md border bg-surface px-3.5 text-lg text-ink placeholder:text-muted-foreground", invalid ? "border-danger" : "border-field-border");

/** Pick one or some: classes, batches, languages, names. Ink when chosen; pair with aria-pressed or a radio. */
export const choiceClass = (on: boolean) =>
  cn("flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-sm border px-3 text-[17px] font-medium whitespace-nowrap", on ? "border-ink bg-ink text-paper" : "border-field-border text-ink");

/** A list row, edge to edge. `check` is the orange one that needs a look. */
export const rowClass = (check?: boolean) => cn("flex min-h-16 w-full items-center gap-3 border-t border-hairline px-5 py-[7px] text-left text-ink no-underline active:bg-field", check && "bg-orange-tint");

/** The initials tile at the start of a row. */
export const tileClass = (check?: boolean) => cn("flex size-10 shrink-0 items-center justify-center rounded-sm font-display text-base font-bold", check ? "bg-highlight text-on-mark" : "bg-field text-ink");

/** A radio row and its ring; the dot is a 14px ink circle. */
export const radioRowClass = (on: boolean) => cn("flex min-h-[68px] w-full cursor-pointer items-center gap-3.5 border-t border-hairline px-5 py-2 text-left", on && "bg-field");
export const ringClass = (on: boolean) => cn("flex size-[26px] shrink-0 items-center justify-center rounded-full border-2", on ? "border-ink" : "border-field-border");

/** For radix Switch.Root and Switch.Thumb. */
export const switchClass = "relative h-8 w-[52px] shrink-0 cursor-pointer rounded-sm bg-field-border transition-colors duration-150 data-[state=checked]:bg-ink";
export const thumbClass = "absolute top-1 left-1 block size-6 rounded-[7px] bg-paper transition-[left] duration-150 data-[state=checked]:left-6";
```

### 7. `components/ts/nav-links.tsx`

Replaces the phone half. In `app-shell.tsx` the bottom padding of `<main>` becomes `pb-(--nav)`.

```tsx
const tabs = [
  { href: "/", label: "today", icon: House, match: (p: string) => p === "/" || p.startsWith("/needs-you") },
  { href: "/cycles/current", label: "messages", icon: MessageCircle, match: (p: string) => p.startsWith("/cycles") },
  { href: "/students", label: "students", icon: Users, match: (p: string) => p.startsWith("/students") },
] as const;

export function PhoneNav() {
  const path = usePathname();
  const { tabs: words } = useWords();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid h-(--nav) grid-cols-3 border-t-2 border-ink bg-paper px-3 pt-2 lg:hidden">
      {tabs.map(({ href, label, icon: Icon, match }) => {
        const current = match(path);
        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : undefined}
            className={cn("flex h-13 flex-col items-center gap-0.5 text-sm no-underline", current ? "font-bold text-ink" : "font-medium text-muted-foreground")}
          >
            <Icon aria-hidden className="size-6" strokeWidth={current ? 2.5 : 2} />
            {words[label]}
          </Link>
        );
      })}
    </nav>
  );
}
```

### 8. `components/ts/screen.tsx`

```tsx
import { ArrowLeft, X } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The top of Today, Messages and Students on a phone: a line of context, the way to Settings, and the headline. */
export function TabHeader({ line, initials, settingsLabel, title }: { line: ReactNode; initials: string; settingsLabel: string; title: ReactNode }) {
  return (
    <>
      <header className="flex h-12 items-center justify-between">
        <p className="type-second">{line}</p>
        <Link href="/settings" aria-label={settingsLabel} className="flex size-11 items-center justify-center rounded-md bg-field font-display text-lg font-bold text-ink no-underline">
          {initials}
        </Link>
      </header>
      <h1 className="mt-2 type-headline">{title}</h1>
    </>
  );
}

/** The bar on top of a task screen. `leave` shows × for a screen you close instead of going back from. */
export function TaskBar({ href, label, leave, children, end }: { href: string; label: string; leave?: boolean; children?: ReactNode; end?: ReactNode }) {
  const Icon = leave ? X : ArrowLeft;
  return (
    <header className="flex h-12 items-center gap-1">
      <Link href={href} aria-label={label} className="-ml-2.5 flex size-11 shrink-0 items-center justify-center rounded-md text-ink">
        <Icon aria-hidden className="size-6" strokeWidth={2.2} />
      </Link>
      <div className="min-w-0 flex-1 text-base text-muted-foreground">{children}</div>
      {end}
    </header>
  );
}

/** The next step, held at the bottom: one big key and at most one text key. `onTabs` rests it on the tab line. */
export function Dock({ onTabs, children }: { onTabs?: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "sticky z-30 mt-auto flex flex-col gap-1 border-t border-hairline bg-paper px-5",
        onTabs ? "bottom-(--nav) pt-3 pb-4" : "bottom-0 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))]",
      )}
    >
      {children}
    </div>
  );
}
```

### 9. `components/ts/ruled-paper.tsx`

```tsx
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Rules = { step: number; shift: number; margin?: number };

/** Exercise-book paper for the teacher's own words. Text inside must use a line height of `step`. */
export function RuledPaper({ step, shift, margin, className, style, children, ...props }: ComponentProps<"div"> & Rules) {
  const lines = Array.from({ length: 60 }, (_, i) => `M0 ${step * (i + 1) - shift - 0.5}H2000`).join("");
  return (
    <div className={cn("relative isolate overflow-hidden bg-surface font-reading", className)} style={{ lineHeight: `${step}px`, ...style }} {...props}>
      {/* Strokes, because hairline CSS gradients drop out when a phone scales the page. */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 -z-10 size-full" fill="none" strokeWidth="1.5">
        <path d={lines} className="stroke-rule" />
        {margin !== undefined && <path d={`M${margin + 0.5} 0V9999`} className="stroke-margin-line" />}
      </svg>
      {children}
    </div>
  );
}

/** The teacher's words quoted back, wherever the app explains itself. `large` is for question screens. */
export function NoteQuote({ children, caption, large, className }: { children: ReactNode; caption?: ReactNode; large?: boolean; className?: string }) {
  return (
    <figure className={cn("m-0", className)}>
      <RuledPaper step={large ? 38 : 32} shift={5} margin={32} className={cn("rounded-md border border-hairline pr-3.5 pl-11 text-ink", large ? "text-xl" : "text-lg")}>
        {children}
      </RuledPaper>
      {caption && <figcaption className="mt-1.5 text-[15px] leading-[22px] text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}
```

For the note field, put a `textarea` inside with `field-sizing-content block w-full resize-none bg-transparent pt-0.5 pr-5 pl-16 text-[22px] leading-[42px]`. Where `field-sizing` isn't supported, set its height from `scrollHeight` on input.

### 10. `components/ts/bridge.tsx`

```tsx
import { cn } from "@/lib/utils";

const WEEK = { x0: 44, x1: 346, deck: 96, control: -72 };
const FINALE = { x0: 62, x1: 326, deck: 154, control: -126 };

const r = (v: number) => Math.round(v * 10) / 10;

/** One strand per student under the arch, and the arch split where the week has got to. */
export function bridgePaths(total: number, done: number, { x0, x1, deck, control } = WEEK) {
  const mid = (x0 + x1) / 2;
  const at = (t: number) => ({ x: x0 + (x1 - x0) * t, y: deck * ((1 - t) ** 2 + t ** 2) + 2 * (1 - t) * t * control });
  const strands = Array.from({ length: total }, (_, i) => {
    const { x, y } = at((i + 1) / (total + 1));
    return `M${r(x)} ${r(Math.min(y + 5, deck))}V${deck}`;
  });
  const t = done <= 0 ? 0 : done >= total ? 1 : (done + 0.5) / (total + 1);
  const { x, y } = at(t);
  return {
    strands,
    built: t > 0 ? `M${x0} ${deck}Q${r(x0 + (mid - x0) * t)} ${r(deck + (control - deck) * t)} ${r(x)} ${r(y)}` : "",
    unbuilt: t < 1 ? `M${r(x)} ${r(y)}Q${r(mid + (x1 - mid) * t)} ${r(control + (deck - control) * t)} ${x1} ${deck}` : "",
  };
}

/**
 * The week: notes go in on the left, parents' messages come out on the right. `complete` also
 * covers a week with skipped students, `fresh` makes the newest strands grow, and `finale` is the
 * taller one on the finished week.
 */
export function Bridge({
  total,
  done,
  label,
  complete = total > 0 && done >= total,
  fresh = 0,
  finale = false,
  className,
}: {
  total: number;
  done: number;
  label: string;
  complete?: boolean;
  fresh?: number;
  finale?: boolean;
  className?: string;
}) {
  const { strands, built, unbuilt } = bridgePaths(total, complete ? total : done, finale ? FINALE : WEEK);
  const delay = (i: number) => (finale ? i * 28 : i < done && i >= done - fresh ? 250 + (i - done + fresh) * 150 : null);
  return (
    <svg role="img" aria-label={label} viewBox={finale ? "0 0 390 155" : "0 0 390 97"} fill="none" className={cn("block w-full", className)}>
      <path d={unbuilt} className="stroke-hairline" strokeWidth="4" />
      {strands.map((d, i) => {
        const wait = delay(i);
        return (
          <path
            key={i}
            d={d}
            className={cn(i < done ? "stroke-sky" : "stroke-hairline", wait !== null && "origin-bottom animate-strand [transform-box:fill-box]")}
            strokeWidth={i >= done || total > 40 ? 2 : finale ? 5 : 4}
            style={wait !== null ? { animationDelay: `${wait}ms` } : undefined}
          />
        );
      })}
      <path
        d={built}
        pathLength={1}
        className={cn(complete ? "stroke-orange" : "stroke-ink", finale && "animate-arch [stroke-dasharray:1]")}
        strokeWidth={finale ? 8 : complete ? 6 : 4}
        strokeLinecap="round"
      />
      <g transform={finale ? "translate(12 100) scale(1.66)" : "translate(11 62)"} className="fill-surface stroke-ink" strokeWidth={finale ? 1.5 : 2}>
        <rect width="24" height="32" rx="4" />
        <path d="M6.5 10h11M6.5 17h7.5" strokeLinecap="round" />
      </g>
      <path
        transform={finale ? "translate(335 104) scale(1.6)" : "translate(353 66)"}
        d="M4 0h20a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-1l4 6-11-6h-12a4 4 0 0 1-4-4v-14a4 4 0 0 1 4-4z"
        className={complete ? "fill-bubble stroke-ink" : "fill-surface stroke-field-border"}
        strokeWidth={finale ? 1.5 : 2}
        strokeLinejoin="round"
      />
    </svg>
  );
}
```

### 11. Class times, dates and Today

`lib/util/class-time.ts`:

```ts
import { hourIn, todayIn } from "./dates";

const DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** "Tue/Thu 5 PM" → Tuesday and Thursday, from 17:00. Batches are free text, so null when a day or a time is missing. */
export function parseBatch(label: string): { days: number[]; start: number; clock: string } | null {
  const days = [...label.matchAll(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*/gi)].map((m) => DAYS.indexOf(m[1].toLowerCase()));
  const time = /\b(1[0-2]|[1-9])(?::([0-5]\d))?\s*([ap])m\b/i.exec(label);
  if (!days.length || !time) return null;
  const [, hour, minute = "00", half] = time;
  return {
    days,
    start: ((Number(hour) % 12) + (half.toLowerCase() === "p" ? 12 : 0)) * 60 + Number(minute),
    clock: `${hour}${minute === "00" ? "" : `:${minute}`}\u00a0${half.toUpperCase()}M`,
  };
}

/** Today's batch to ask about: the latest one that started at least 45 minutes ago. */
export function batchJustTaught(labels: string[], timeZone: string, now = new Date()): { label: string; clock: string } | null {
  const [y, m, d] = todayIn(timeZone, now).split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const minute = Number(new Intl.DateTimeFormat("en-GB", { timeZone, minute: "numeric" }).format(now));
  const clockNow = hourIn(timeZone, now) * 60 + minute;
  const taught = labels
    .flatMap((label) => {
      const time = parseBatch(label);
      return time?.days.includes(weekday) && time.start + 45 <= clockNow ? [{ label, ...time }] : [];
    })
    .sort((a, b) => b.start - a.start);
  return taught[0] ?? null;
}
```

Add to `lib/util/dates.ts`:

```ts
/** "Thursday, 24 December": the line above each screen's headline. */
export function formatLongDay(ymd: string, lang: keyof typeof LOCALES = "en"): string {
  const parts = new Intl.DateTimeFormat(LOCALES[lang], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).formatToParts(toUtc(ymd));
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${part("weekday")}, ${part("day")} ${part("month")}`;
}
```

`app/today.tsx`, a whole tab screen put together from the parts. The batch sheet and the "Also" states are still to add, and its last few English words belong in `en.ts`:

```tsx
import { ChevronRight, PenLine } from "lucide-react";
import Link from "next/link";
import { Bridge } from "@/components/ts/bridge";
import { KeyLink } from "@/components/ts/key";
import { RuledPaper } from "@/components/ts/ruled-paper";
import { TabHeader } from "@/components/ts/screen";
import { getWords } from "@/lib/i18n/server";
import type { NeedsYouItem } from "@/lib/pipeline/needs-you";

type Props = {
  day: string;
  initials: string;
  batch: { label: string; clock: string } | null;
  /** "Class 7 and 8, 6 students" */
  about: string;
  questions: NeedsYouItem[];
  done: number;
  total: number;
  messageDay: string;
};

/** Home on a phone. */
export async function Today({ day, initials, batch, about, questions, done, total, messageDay }: Props) {
  const { today: words, tabs } = await getWords();
  const capture = batch ? `/capture?batch=${encodeURIComponent(batch.label)}` : "/capture";
  return (
    <div className="flex min-h-[calc(100dvh-var(--nav))] flex-col pt-[max(12px,env(safe-area-inset-top))] lg:hidden">
      <div className="flex flex-col px-5">
        <TabHeader line={day} initials={initials} settingsLabel={tabs.settings} title={batch ? words.afterBatch(batch.clock) : words.anyDay} />
        <div className="flex h-8 items-center justify-between text-base">
          <p className="text-muted-foreground">{about}</p>
          {/* Opens the sheet "Which batch?" */}
          <button type="button" className="h-11 font-semibold text-ocean">
            Change batch
          </button>
        </div>
        <Link href={capture} className="mt-2.5 no-underline">
          <RuledPaper step={36} shift={6} margin={42} className="h-[110px] rounded-xl border border-hairline pr-4 pl-14 text-[19px] text-muted-foreground">
            Riya ch5 test 14/20, HW 2 din koreni. Arjun aseni. Tanmoy fractions e bhalo korche.
          </RuledPaper>
        </Link>
        <KeyLink href={capture} size="big" className="mt-3.5">
          <PenLine aria-hidden strokeWidth={2.4} />
          Type a note
        </KeyLink>
        {questions.length > 0 && (
          <section aria-labelledby="questions-title">
            <h2 id="questions-title" className="mt-7 mb-1.5 font-display text-[22px] leading-[30px] font-bold">
              {words.questions(questions.length)}
            </h2>
            {questions.slice(0, 2).map((q) => (
              <Link key={q.id} href={q.href} className="flex min-h-16 items-center gap-3 border-t border-hairline text-ink no-underline">
                <span className="flex min-w-0 flex-1 flex-col py-1.5">
                  <span className="type-row">{q.title}</span>
                  <span className="type-second">{q.hint}</span>
                </span>
                <ChevronRight aria-hidden className="size-5 shrink-0" strokeWidth={2.2} />
              </Link>
            ))}
          </section>
        )}
      </div>
      <Link href="/cycles/current" className="mt-auto -mb-0.5 block pt-6 text-ink no-underline">
        <div className="mb-1.5 flex items-baseline justify-between px-5">
          <p className="text-base font-semibold">{words.haveNotes(done, total)}</p>
          <p className="type-second">{words.messagesOn(messageDay)}</p>
        </div>
        <Bridge total={total} done={done} label={words.haveNotes(done, total)} />
      </Link>
    </div>
  );
}
```

### 12. `lib/util/bengali.ts`

```ts
/** "রিয়া" → "রিয়ার", "তন্ময়" → "তন্ময়ের", "Riya" → "Riya-র". */
export function possessiveBn(name: string): string {
  const n = name.trim().normalize("NFC");
  if (/[\u09be-\u09cc]$/.test(n)) return `${n}র`;
  if (/[ইঈউঊ]$/.test(n)) return `${n}য়ের`;
  if (/[\u0995-\u09b9\u09bc]$/.test(n)) return `${n}ের`;
  return /[aeiou]$/i.test(n) ? `${n}-র` : `${n}-এর`;
}

/** 1টা, 2টো, 3টে, 4টে, 5টা: how Bengali counts things and hours. */
export const countBn = (n: number): string => `${n}${n === 2 ? "টো" : n === 3 || n === 4 ? "টে" : "টা"}`;
```

### 13. Approve and send in one tap

In `StudentUpdate` in `review.tsx`. The green key calls `openWhatsApp` for both `ready` and `approved`; the sheet's "Yes" runs `confirmSent`.

```tsx
const approval = useRef<Promise<ActionResult<null>> | null>(null);
const openWhatsApp = () => {
  if (!draft) return;
  // First, inside the tap: a phone blocks the window if anything is awaited before it.
  window.open(`https://wa.me/${student.phone}?text=${encodeURIComponent(draft.message)}`, "_blank", "noopener");
  if (draft.status === "ready") approval.current = approveDraft(draft.id);
  setSentPrompt(true);
};
const confirmSent = async (): Promise<ActionResult<null>> => {
  const approved = await approval.current;
  return approved && !approved.ok ? approved : markSent(draft!.id);
};
```

## Known Gaps

- The Bengali was not checked by a fluent reader. Five screens were drawn in Bengali and none in Hindi.
- A message's title uses the student's name exactly as typed. For "রিয়ার সাপ্তাহিক আপডেট" the teacher has to type রিয়া as the name in messages; "Riya" gives "Riya-র".
- Batches are free text with no end time. Today assumes a class is over 45 minutes after it starts, and labels it can't read fall back to the general headline.
- A bridge for more than about 60 students gets crowded. It has not been drawn.
- Tablets and landscape have not been drawn.
- The boards show the finished app, so they include keys for voice, photo, contacts, reminders, backup and fingerprint. Leave each one out until its step in Part B or C.

## Bengali Strings

From the Bengali boards. Lines marked * are new and have not been drawn.

| English | বাংলা |
|---|---|
| **Everywhere** | |
| Today | আজ |
| Messages | মেসেজ |
| Students | ছাত্রছাত্রী |
| Settings | সেটিংস |
| Back | ফিরে যান |
| Cancel | থাক |
| Thursday, 24 December | বৃহস্পতিবার, 24 ডিসেম্বর |
| **Today** | |
| How did the 5 PM batch go? | 5টার ব্যাচ কেমন হলো? |
| How did the 6:30 PM batch go? * | 6:30-এর ব্যাচ কেমন হলো? |
| Tell me about your last class * | শেষ ক্লাসটা কেমন হলো? |
| Class 7 and 8, 6 students | ক্লাস 7 আর 8, 6 জন |
| Change batch | অন্য ব্যাচ |
| The example note | রিয়া ch5 টেস্ট 14/20, HW 2 দিন করেনি। অর্জুন আসেনি। তন্ময় fractions-এ ভালো করছে। |
| Type a note * | নোট লিখুন |
| Say it, Type, Photo | মুখে বলুন, লিখুন, ছবি |
| 2 quick questions | 2টো ছোট প্রশ্ন |
| Who is ‘Riyu’? | ‘রিয়ু’ কে? |
| You wrote “Riyu 8/10 in the quiz” | লিখেছেন, “রিয়ু কুইজে 8/10” |
| Kabir got 12. Out of how many? | কবীর 12 পেয়েছে, কত-র মধ্যে? |
| The total is missing | মোট নম্বর লেখা নেই |
| 19 of 28 have notes | 28 জনের মধ্যে 19 জনের নোট আছে |
| Messages on Sunday | মেসেজ রবিবার |
| **Messages** | |
| 17 students to go | আর 17 জন বাকি |
| 11 of 28 sent | 11 জনেরটা পাঠানো হয়েছে |
| Check first | আগে এটা দেখুন |
| A number doesn’t match your notes | একটা নম্বর নোটের সঙ্গে মিলছে না |
| Ready to read | পড়ার জন্য তৈরি |
| Mrs Sen, in বাংলা | মিসেস সেনকে, বাংলায় |
| Mr Das, in English | মিস্টার দাসকে, ইংরেজিতে |
| His father, in हिन्दी | ওর বাবাকে, হিন্দিতে |
| No notes this week | এ সপ্তাহে নোট নেই |
| Add two lines, or skip this week | দু’লাইন বলুন, নয়তো এ সপ্তাহে বাদ দিন |
| Sent | পাঠানো হয়েছে |
| Sent at 6:12 PM | সন্ধে 6:12-এ পাঠানো |
| Read Riya’s message | রিয়ার মেসেজ পড়ুন |
| **One message** | |
| 12 of 28 | 28 জনের 12 নম্বর |
| Riya’s message | রিয়ার মেসেজ |
| Every number matches your notes | সব নম্বর নোটের সঙ্গে মিলেছে |
| Show me, Hide | দেখান, থাক |
| Your note on Thursday. The 58% is the average of the two tests before. | বৃহস্পতিবারের নোট। আগের দুটো পরীক্ষার গড় 58%। |
| 18/25 isn’t in your notes | 18/25 আপনার নোটে নেই |
| Edit, Rewrite, Skip | বদলান, নতুন করে, বাদ দিন |
| Your words between the greeting and sign-off | নমস্কার আর সইয়ের মাঝের কথা |
| Save and check | সেভ করে মিলিয়ে নিন |
| Fix the number | নম্বরটা ঠিক করুন |
| Shorter, Warmer, More formal | ছোট করে, আন্তরিক, ফর্মাল |
| Add a polite fee reminder | মাইনের কথা মনে করিয়ে দিন |
| Send on WhatsApp | WhatsApp-এ পাঠান |
| Back to messages, Next message | মেসেজে ফিরে যান, পরের মেসেজ |
| **Settings** | |
| Signs off as Mita Ma’am | মেসেজে নাম থাকে মিতা ম্যাম |
| This app | অ্যাপ |
| Language | ভাষা |
| Appearance: Same as phone | থিম: ফোনের মতোই |
| App lock: Fingerprint | অ্যাপ লক: আঙুলের ছাপ |
| Tone: Warm | বলার ধরন: আন্তরিক |
| Message day: Sunday | মেসেজ পাঠানোর দিন: রবিবার |
| Reminders: On | রিমাইন্ডার: চালু |
| Fee reminders: Ask each time | মাইনের রিমাইন্ডার: প্রতিবার জেনে নেবে |
| Your data | আপনার তথ্য |
| AI runs on: This phone | AI কোথায় চলে: এই ফোনেই |
| AI runs on: Your laptop * | AI কোথায় চলে: আপনার ল্যাপটপে |
| Backup | ব্যাকআপ |
| Delete everything | সব মুছে ফেলুন |
| **Language** | |
| This changes the words in the app. Parents still get messages in the language you chose for each student. | অ্যাপের লেখাগুলো এই ভাষায় দেখাবে। অভিভাবকদের মেসেজ আগের মতোই যাবে, যাঁর জন্য যে ভাষা বেছেছেন। |
| English, Hindi (under the names) | ইংরেজি, হিন্দি |
| Under বাংলা, when it is on | এখন এটাই চালু আছে |
| Switch to Bengali, Keep Bengali | বাংলা চালু করুন, বাংলাই থাক |

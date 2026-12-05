# Sidekick

A private life vault for international students living abroad, with access the student controls.
Students organise the practical side of their life (bank, insurance, rental, university, work), choose exactly what each trusted person can see, and prepare an emergency plan so those people know where to begin.

> Hackathon prototype. Everything in it is fictional demo data: Diana Garcia, a Master's student in Berlin, plus her providers and contacts. Do not enter real passports, bank details or medical records.

**Live prototype:** https://dianagcreates-dev.github.io/landing-life-file/ (rebuilt automatically on every push to `main`)

## Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). Data is saved in your browser. To start the demo again, clear this site's data in the browser (DevTools → Application → Local storage).

## What's in it

There's no dashboard. The app is a guided journey: one thing per screen, the steps in a sidebar on the left, and **Back / Next** at the bottom. Everything saves as you go, and you can jump to any step from the sidebar. The header is the same height on every page.

| Page | What the student does |
| --- | --- |
| Welcome | Sees what Sidekick does (sliding cards), then *Let's roll* goes straight to *Your essentials*. *Sign up* and *Log in* sit in the header |
| Sign up | "Let's get you sorted": the basic profile. No passport or ID numbers, only where those documents are kept |
| 1. Your essentials | One section per screen: money, health, home, studies, work. Add, edit, "still correct" review, missing details flagged, tips for missing essentials, **Add from a document** (AI) |
| 2. Mailbox | Photograph a German letter. Claude translates it, explains what it means and adds what it asks for to a **to-do list** with due dates |
| 3. Your people | Invite someone (with a preview of the invitation email), mark accepted (demo), remove |
| 4. Who sees what | One person per screen: **Now / In an emergency / Never** for each section, plus downloads and an end date. A live preview shows what they'll see, and nothing changes until you confirm |
| 5. Emergency plan | Steps generated from the records, with gaps linking back to the right section. Call order and an optional check-in that never shares records |
| 6. Your Circle | The trusted contact's actual screen, with your picture at the top, person by person, including a simulated verified emergency |
| Summary | Readiness score, open to-dos, what's still to set up, a summary with edit links (including *About you*, where you can add your picture), and the access history. Ticking off to-dos raises the readiness score |

Inside the app the header shows **Log out** instead of Sign up / Log in. There are no real accounts in the prototype: Log out returns to the welcome page and Log in opens the summary.

### The AI parts

**Mailbox (photos of letters).** Take a photo or upload a picture. Claude reads the image, writes a full English translation and a two-line summary, and suggests to-dos with due dates. The student ticks which to-dos to keep, and can also save the letter as a record in their essentials. Photos are shrunk to 1600 px in the browser before sending, and uploaded photos aren't stored, only the reading.

**Add from a document (pasted text).** Paste a letter, email or contract. Claude explains it in plain English, finds the dates and actions, fills in a record and shortens bank numbers to the last 4 digits.

- **In the prototype:** the sample letters (two photos in the mailbox, three texts in the document reader) have prepared readings and work offline. There's no settings screen, so the prototype doesn't read your own letters.
- **Live reading (in the code):** `readLetter` and `readDocument` call Claude when they're given an API key. A real launch would make that call from a server, so users never handle keys. Never commit a key.

The model is `claude-opus-5-5`, with structured JSON output. The code is in [src/ai.js](src/ai.js). The sample letter photos are rendered by `node scripts/build-samples.mjs` (needs Chrome).

## 5-minute demo script

1. **Welcome** → *Let's roll*.
2. **Health and insurance:** the tip says liability insurance is missing → *Add from letter* → *Liability insurance confirmation* (German) → read it → add "blue folder" → save.
3. **Mailbox:** *Or try a sample letter* → *Immigration office* → the German letter becomes English, with 4 to-dos for the permit appointment → *Save to mailbox*. The to-dos appear sorted by date, and the sidebar shows the count.
4. **Your people:** Jonas has been invited → *Mark as accepted (demo)*.
5. **What can Farah see?** Switch *Home* to *In an emergency*, check the preview, then confirm.
6. **Emergency plan:** one step is missing a detail → *Add detail* jumps to *Your work*.
7. **Your Circle:** Farah's screen shows the plan and what's locked → *Simulate verified emergency* → more unlocks.
8. **Finish:** readiness is up, the open to-dos are listed, and the access history shows that Farah looked.

## Stack

React 19 + Vite, `lucide-react` icons, `@anthropic-ai/sdk`. There's no backend: state is kept in localStorage (`src/store.jsx`). Seed data and sample letters are in `src/data.js`.

## Boundaries (by design)

Sidekick provides organised information only. It doesn't store passwords or PINs, transfer money, grant bank access, replace a will, or give anyone legal authority. A missed check-in never unlocks records.

## Brand

The logo files are in `public/brand/` (SVG and PNG, dark and light, plus an app icon). They're generated by `node scripts/build-logo.mjs`, which converts the wordmark to outlines. Change the emblem or colours there, then re-run it.

| Colour | Hex | Used for |
| --- | --- | --- |
| Inky | `#102B84` | Primary: text, buttons, progress |
| Zesty | `#D8E42B` | "Done" states, highlights on dark |
| Tango | `#E63E18` | Labels, warnings, missing details |
| Bonbon | `#F9B0D8` | "New" badges, the AI document reader |
| Background | `#FFFFFF` | Page background (white) |

## Photo credits

The demo people's pictures are free photos from [Unsplash](https://unsplash.com) under the [Unsplash License](https://unsplash.com/license): `public/people/diana.jpg` (photo-1544725176-7c40e5a71c5e), `farah.jpg` (photo-1566616213894-2d4e1baee5d8) and `jonas.jpg` (photo-1500648767791-00dcc994a43e). Anyone without a picture gets a neutral default icon.

# LANDING · Life File

A private life vault for international students living abroad, with access the student controls.
Students organise the practical side of their life (bank, insurance, rental, university, work), choose exactly what each trusted person can see, and prepare an emergency plan so those people know where to begin.

> Hackathon prototype. Everything in it is fictional: Ayesha, a Master's student in Berlin, plus her providers and contacts. Do not enter real passports, bank details or medical records.

## Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173). Data is saved in your browser. **Reset demo** in the sidebar restores Ayesha's starting point.

## What's in it

There's no dashboard. The app is a guided journey: one thing per screen, a progress bar at the top, and **Back / Next** at the bottom. Everything saves as you go, and you can jump to any step from the progress bar.

| Step | What the student does |
| --- | --- |
| Welcome | Sees what Life File is, the 6 steps, and the core principle |
| 1. About you | Basic profile. No passport or ID numbers, only where those documents are kept |
| 2. Your Life File | One section per screen: money, health, home, studies, work. Add, edit, "still correct" review, missing details flagged, tips for missing essentials, **Add from a document** (AI) |
| 3. Your people | Invite someone (with a preview of the invitation email), mark accepted (demo), remove |
| 4. Who sees what | One person per screen: **Now / In an emergency / Never** for each section, plus downloads and an end date. A live preview shows what they'll see, and nothing changes until you confirm |
| 5. Emergency plan | Steps generated from the records, with gaps linking back to the right section. Call order, your own instructions, and an optional check-in that never shares records |
| 6. Check it | The trusted contact's actual screen, person by person, including a simulated verified emergency |
| Finish | Readiness score, what's still to do, a summary with edit links, and the access history |

### The AI part: Add from a document

Paste a letter, email or contract (German or English). Claude explains it in plain English, finds the dates and actions, fills in a record and shortens bank numbers to the last 4 digits. The student checks the record and saves it.

- **Demo mode (default):** the three sample letters have prepared readings and work offline.
- **Live mode:** add your own Claude API key in **Settings**. The key stays in your browser's localStorage. Never commit a key. A real launch would call Claude from a server.

The model is `claude-opus-5-5`, with structured JSON output. The code is in [src/ai.js](src/ai.js).

## 5-minute demo script

1. **Welcome** → *Start*. Walk through *About you* quickly.
2. **Health and insurance:** the tip says liability insurance is missing → *Add from letter* → *Liability insurance confirmation* (German) → read it → add "blue folder" → save.
3. **Your people:** Jonas has been invited → *Mark as accepted (demo)*.
4. **What can Farah see?** Switch *Home* to *In an emergency*, check the preview, then confirm.
5. **Emergency plan:** one step is missing a detail → *Add detail* jumps to *Your work*.
6. **Check it:** Farah's screen shows the plan and what's locked → *Simulate verified emergency* → more unlocks.
7. **Finish:** readiness is up, and the access history shows that Farah looked.

## Stack

React 19 + Vite, `lucide-react` icons, `@anthropic-ai/sdk`. There's no backend: state is kept in localStorage (`src/store.jsx`). Seed data and sample letters are in `src/data.js`.

## Boundaries (by design)

Life File provides organised information only. It doesn't store passwords or PINs, transfer money, grant bank access, replace a will, or give anyone legal authority. A missed check-in never unlocks records.

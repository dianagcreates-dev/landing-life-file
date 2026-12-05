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

| Screen | What it shows |
| --- | --- |
| Overview | Life File readiness, essentials still missing, upcoming reviews, trusted contacts, access history |
| My Life File | Six sections of records, with add, edit and "still correct" review. Missing details are flagged |
| Trusted Circle | Invite someone (with a preview of the invitation email), mark accepted, remove, access history |
| Who sees what | Per person and per section: **Now / In an emergency / Never**, downloads, expiry. A live preview shows what they'll see, and nothing changes until you confirm |
| Emergency Plan | Steps generated from the records, call order, your own instructions, and an optional check-in that never shares records |
| See it as… | The trusted contact's view: only what was shared, with a simulated verified emergency (demo) |

### The AI part: Add from a document

Paste a letter, email or contract (German or English). Claude explains it in plain English, finds the dates and actions, fills in a record and shortens bank numbers to the last 4 digits. The student checks the record and saves it.

- **Demo mode (default):** the three sample letters have prepared readings and work offline.
- **Live mode:** add your own Claude API key in **Settings**. The key stays in your browser's localStorage. Never commit a key. A real launch would call Claude from a server.

The model is `claude-opus-5-5`, with structured JSON output. The code is in [src/ai.js](src/ai.js).

## 5-minute demo script

1. **Overview:** Ayesha's Life File is 63% ready, with 3 of 8 essentials missing.
2. **Add from a document** → *Liability insurance confirmation* (German) → read it → add "blue folder" → save. Readiness goes to 75%.
3. **Trusted Circle** → Jonas has been invited → *Mark accepted (demo)*. Readiness goes to 88%.
4. **Who sees what** → Farah (mum): switch *Home* to *In an emergency* → check the preview → confirm.
5. **See it as… Farah** → she sees the plan and that some things are locked → *Simulate verified emergency* → more unlocks.
6. **Back to Ayesha** → the access history shows that Farah looked.

## Stack

React 19 + Vite, `lucide-react` icons, `@anthropic-ai/sdk`. There's no backend: state is kept in localStorage (`src/store.jsx`). Seed data and sample letters are in `src/data.js`.

## Boundaries (by design)

Life File provides organised information only. It doesn't store passwords or PINs, transfer money, grant bank access, replace a will, or give anyone legal authority. A missed check-in never unlocks records.

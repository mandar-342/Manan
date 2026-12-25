# Manan · मनन

**Read any page. Remember it.**

> *The book is in Marathi. The reader thinks in Hindi.*

Manan is a voice-first reading companion for Indian languages. Point your phone at any printed page, hear it read aloud line by line, tap any word for an explanation in the language you think in, ask spoken questions answered strictly from the page, and practice spaced recall before you forget.

Built for the **Sarvam Year-End Hackathon — Resolution 01: Read More Books**.

- **Live App:** [manan-seven.vercel.app](https://manan-seven.vercel.app)
- **Repository:** [github.com/mandar-342/Manan](https://github.com/mandar-342/Manan)
- **Quick Try:** Open `/read` on the live app and select **Try a sample Marathi page** — no book or sign-up required.

---

## Philosophy

Indian tradition describes deep learning in three stages:

1. **Shravan (श्रवण)** — *Hear it.* Capture the page and listen to it in its original voice or your own language.
2. **Manan (मनन)** — *Reflect on it.* Pause on unfamiliar words, ask questions out loud, and read aloud with live feedback.
3. **Nididhyasan (निदिध्यासन)** — *Make it yours.* Revisit key ideas and looked-up words through spaced spoken recall until they stick.

Manan turns that three-step cadence into a calm, distraction-free reading loop on the web.

---

## Product Capabilities

| Stage | User Action | What Manan Does |
|---|---|---|
| **Hear it** | Snap a page or load the sample | Extracts ordered paragraphs with bounding positions using **Sarvam Vision**, then reads aloud line by line with **Bulbul**, highlighting each paragraph directly on the page photo. |
| **Bridge & Translate** | Switch to **Both** or your language | Translates passages into your thinking language via **Sarvam Translate**. In **Bridge mode**, each sentence is spoken in the book's language followed immediately by yours. |
| **Word Lens** | Tap any word on the page | Shows Latin transliteration, contextual meaning, and root form in your language (**Sarvam 105B** + **Transliteration**), and saves the word to your personal word bank. |
| **Reflect out loud** | Hold the mic button and ask | Transcribes your spoken question (**Saaras**), answers strictly from the current page (**Sarvam 105B**), and speaks the answer back (**Bulbul**). If the page does not contain the answer, Manan says so instead of guessing. |
| **Read-along coach** | Read a paragraph aloud yourself | Listens via **Saaras**, marks skipped or stumbled words so you can tap to hear them slowly, and tracks reading fluency in correct words per minute (WPM). |
| **Keep & Recall** | Press **Keep this page** | Distills 2–3 core ideas into recall prompts. Over the following days, you answer out loud on `/recall`; **Sarvam Prism** grades comprehension on a 4-level scale and schedules the next review. |
| **Send to family** | Export page audio | Combines the passage into a single audio file in the listener's language for quick sharing on WhatsApp. |

### Supported Languages (11 Indic Languages + English Pairs)

Hindi (`hi-IN`), Marathi (`mr-IN`), English (`en-IN`), Bengali (`bn-IN`), Gujarati (`gu-IN`), Tamil (`ta-IN`), Telugu (`te-IN`), Kannada (`kn-IN`), Malayalam (`ml-IN`), Punjabi (`pa-IN`), and Odia (`od-IN`). Any pair can be chosen as the book language and thinking language.

---

## Sarvam AI Architecture

Every AI capability in Manan runs through a dedicated, validated server route in `app/api/`:

| Sarvam Product | Model / API | Route | Role in Manan |
|---|---|---|---|
| **Sarvam Vision** | Document AI | `app/api/page` | Parses photographed pages into ordered paragraphs and layout coordinates |
| **Bulbul** | `bulbul:v4-flash` | `app/api/speak` | Synthesizes natural MP3 speech for page reading, word pronunciation, and Q&A replies |
| **Saaras** | `saaras:v4` | `app/api/listen` | Transcribes spoken questions, read-along attempts, and recall answers |
| **Sarvam Translate** | `sarvam-translate:v1` | `app/api/translate` | Translates passages for Bridge mode and target-language reading |
| **Transliteration** | Text Transliterate | `app/api/word` | Renders pronunciation of unfamiliar words in Latin script |
| **Sarvam 105B** | `sarvam-105b` | `app/api/word`, `app/api/ask`, `app/api/cards` | Contextual word definitions, page-grounded Q&A, and recall card generation |
| **Sarvam Prism** | `app/api/grade` | `app/api/grade` | Evaluates spoken recall answers on a 4-level retention scale |

---

## Privacy & Security

- **Server-only credentials:** `SARVAM_API_KEY` is isolated inside `lib/server/sarvam.ts` (enforced with `server-only`) and is never exposed to the client bundle.
- **Zero-account, local-first storage:** Kept pages, word banks, reading streaks, and fluency history are stored locally in the browser via IndexedDB (`idb-keyval`).
- **Ephemeral media processing:** Page photos and voice clips are forwarded to Sarvam APIs for inference and are not persisted on the server.
- **Input validation & rate limiting:** Every API route enforces payload size limits, language code validation, and per-visitor rate limiting.
- **Hardened HTTP headers:** Configured in `next.config.ts` with a strict `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'`, and `Permissions-Policy` scoping camera and microphone to `'self'`.

---

## Project Layout

```text
app/
  page.tsx            Editorial landing page with 3D open-book hero
  read/page.tsx       Core workspace: capture, read aloud, Bridge mode, Word Lens, Q&A, read-along, keep
  recall/page.tsx     Spaced spoken recall graded by Sarvam Prism, streak, and WPM fluency chart
  languages/page.tsx  Searchable language-pair selector
  use-cases/page.tsx  Reader profiles and everyday scenarios
  help/page.tsx       FAQ and privacy architecture
  api/*               Dedicated Next.js Route Handlers for each Sarvam AI service
lib/
  languages.ts        Supported BCP-47 language definitions
  server/sarvam.ts    Server-only Sarvam client, rate limiter, and error normalization
  client/             Browser audio playback, microphone recording, IndexedDB store, and sample page
```

---

## Local Development

**Requirements:** Node.js 20+ and a Sarvam AI API key from [dashboard.sarvam.ai](https://dashboard.sarvam.ai).

```bash
git clone https://github.com/mandar-342/Manan.git
cd Manan
npm install
cp .env.example .env.local
# Add your key to .env.local: SARVAM_API_KEY=...
npm run dev
```

Open `http://localhost:3000` and select **Try a sample Marathi page** on `/read` to explore the full workflow immediately.

> **Note on mobile testing:** Mobile browsers require HTTPS for microphone and camera access. Use the live deployment at [manan-seven.vercel.app](https://manan-seven.vercel.app) when testing on a phone.

---

## Deployment (Vercel)

1. Import `mandar-342/Manan` in Vercel with the **Next.js** framework preset.
2. Add `SARVAM_API_KEY` under **Project Settings → Environment Variables**.
3. Deploy — HTTPS, camera, and microphone permissions are configured out of the box.

---

## Note on Timing

All code in this repository was written during the Sarvam Year-End Hackathon, starting December 25, 2026. An earlier unpublished prototype from December 24 was discarded, and the project was built fresh here.

# Manan · मनन

**Read any page. Remember it.**

Point your phone at a printed page in an Indian language. Manan reads it aloud, explains any word in the language you think in, answers your spoken questions from the page itself, and asks you about it again before you forget.

Built for the Sarvam Year-End Hackathon, **Track 01 — Read More Books**.

> The book is in Marathi. The reader thinks in Hindi.

Indian tradition describes learning in three steps: **श्रवण** (hear it), **मनन** (reflect on it) and **निदिध्यासन** (make it yours). Manan follows the same three.

## What it does

| Step | What you do | What Manan does |
|---|---|---|
| Hear it | Snap a page | Reads the page with Sarvam Vision, then reads it aloud line by line with Bulbul, highlighting each paragraph on your photo. Switch to read it in your own language with Sarvam Translate. |
| Reflect on it | Tap a word, or hold the button and ask | Explains the word in your language with its pronunciation and root (Sarvam 105B + transliteration). Answers spoken questions (Saaras → Sarvam 105B → Bulbul) using only the page. If the answer is not on the page, it says so instead of guessing. |
| Keep it | Press “Keep this page” | Picks the two or three ideas worth remembering and turns them into questions. Over the next days you answer out loud; Sarvam Prism judges how much you remembered and the next question is spaced out accordingly. |

### What makes it different

- **Bridge mode.** Hear each sentence in the book's language, then straight away in yours, so you follow the original without losing the meaning.
- **Read-along coach.** Read a paragraph out loud yourself. Manan (Saaras) hears you and marks each printed word you skipped or stumbled on; tap a marked word to hear it slowly. It builds reading skill, not only listening.
- **Word bank.** Every word you look up comes back later as a recall question, graded by Sarvam Prism.
- **Fluency meter.** The read-along coach also reports correct words per minute, the usual measure of reading fluency, and charts your best each day for the past week.
- **Reading streak.** A goal of ten pages a day, with a streak of days read in a row.
- **Send to family.** Turn the page into one audio file in the listener's language and share it to WhatsApp in two taps.
- **Grounded answers.** Questions are answered only from the page; if the page doesn't say, Manan says so instead of guessing.

Works for 11 languages: Hindi, Marathi, English, Bengali, Gujarati, Tamil, Telugu, Kannada, Malayalam, Punjabi and Odia. The book's language and the reader's language can be any pair.

No sign-up. Kept pages and recall questions stay in your browser (IndexedDB).

## Sarvam products used

| Product | Where |
|---|---|
| Sarvam Vision (Document AI) | `app/api/page` — reads the photographed page into ordered paragraphs with positions |
| Bulbul (`bulbul:v4-flash`) | `app/api/speak` — reads the page, answers and questions aloud |
| Saaras (`saaras:v4`) | `app/api/listen` — hears spoken questions and recall answers |
| Sarvam Translate (`sarvam-translate:v1`) | `app/api/translate` — reads the page in the reader's language |
| Transliteration | `app/api/word` — shows how a word is pronounced in Latin letters |
| Sarvam 105B | `app/api/word`, `app/api/ask`, `app/api/cards` — word meanings, page-grounded answers, recall questions |
| Sarvam Prism | `app/api/grade` — scores a spoken recall answer on a 4-level scale |

## Run it locally

Needs Node.js 20 or newer and a Sarvam API key from [dashboard.sarvam.ai](https://dashboard.sarvam.ai).

```bash
git clone <this repo>
cd manan
npm install
cp .env.example .env.local   # then put your key after SARVAM_API_KEY=
npm run dev
```

Open http://localhost:3000 and press **Try a sample page** to see the whole flow without a book.

The microphone needs HTTPS on phones, so to try it on a phone use a deployed copy (for example on Vercel, with `SARVAM_API_KEY` set in the project's environment variables).

## Security

- The API key is read only on the server (`lib/server/sarvam.ts`, marked `server-only`) and never sent to the browser.
- Every route checks input types, sizes and language codes, and has a per-visitor rate limit.
- Photos and voice clips are passed to Sarvam and not stored.
- Strict security headers (Content-Security-Policy, no framing, microphone and camera limited to this site).

## Project layout

```
app/
  page.tsx          landing page
  read/page.tsx     snap → read aloud → word lens → ask → read along → share → keep
  recall/page.tsx   spoken recall graded by Prism, streak and fluency chart
  use-cases/        who Manan is for
  languages/        search languages, pick a pair, open the reader with it
  help/             questions and privacy
  api/*             one small route per Sarvam call
lib/
  languages.ts      supported languages
  server/sarvam.ts  Sarvam client, limits, error handling
  client/           audio, recording, storage, sample page
```

## Note on timing

All code in this repository was written during the hackathon, starting Dec 25, 2026. An earlier unpublished prototype made on Dec 24 was discarded, and the project was rebuilt from scratch here.

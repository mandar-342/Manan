<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:23170f,55:7a1f2b,100:e0892b&height=210&section=header&text=Manan%20%C2%B7%20%E0%A4%AE%E0%A4%A8%E0%A4%A8&fontSize=52&fontColor=f4ecdd&fontAlignY=38&desc=Read%20any%20page.%20Remember%20it.&descSize=19&descAlignY=62&animation=fadeIn" width="100%" alt="Manan Header Banner" />

<br />

<a href="https://manan-seven.vercel.app">
  <img src="https://readme-typing-svg.demolab.com?font=Georgia&weight=600&size=20&duration=3200&pause=1100&color=E0892B&center=true&vCenter=true&width=720&lines=The+book+is+in+Marathi.+The+reader+thinks+in+Hindi.;Shravan+(%E0%A4%B6%E0%A5%8D%E0%A4%B0%E0%A4%B5%E0%A4%A3)+%E2%86%92+Manan+(%E0%A4%AE%E0%A4%A8%E0%A4%A8)+%E2%86%92+Nididhyasan+(%E0%A4%A8%E0%A4%BF%E0%A4%A6%E0%A4%BF%E0%A4%A7%E0%A5%8D%E0%A4%AF%E0%A4%BE%E0%A4%B8%E0%A4%A8);Voice-first+reading+companion+across+11+Indian+languages.;Powered+by+7+Sarvam+AI+models+%C2%B7+Zero+sign-up+%C2%B7+Local-first." alt="Manan Typing Animation" />
</a>

<br /><br />

<a href="https://manan-seven.vercel.app">
  <img src="https://img.shields.io/badge/LIVE_APP-manan--seven.vercel.app-e0892b?style=for-the-badge&labelColor=23170f&logo=vercel&logoColor=f4ecdd" alt="Live App" />
</a>
<a href="https://manan-seven.vercel.app/read">
  <img src="https://img.shields.io/badge/TRY_NOW-Sample_Marathi_Page-7a1f2b?style=for-the-badge&labelColor=23170f&logo=bookstack&logoColor=f4ecdd" alt="Try Sample Page" />
</a>
<a href="https://github.com/jaggudada333/Manan">
  <img src="https://img.shields.io/badge/HACKATHON-Sarvam_Resolution_01-7a1f2b?style=for-the-badge&labelColor=23170f" alt="Sarvam Resolution 01" />
</a>

<br />

<img src="https://img.shields.io/badge/Next.js-16.5.3-23170f?style=flat-square&logo=nextdotjs&logoColor=f4ecdd" alt="Next.js" />
<img src="https://img.shields.io/badge/React-19.3.1-23170f?style=flat-square&logo=react&logoColor=e0892b" alt="React" />
<img src="https://img.shields.io/badge/TypeScript-5-23170f?style=flat-square&logo=typescript&logoColor=f4ecdd" alt="TypeScript" />
<img src="https://img.shields.io/badge/Sarvam_AI-7_APIs-7a1f2b?style=flat-square" alt="Sarvam AI" />
<img src="https://img.shields.io/badge/Languages-11_Indic_%2B_EN-e0892b?style=flat-square&labelColor=23170f" alt="11 Languages" />
<img src="https://img.shields.io/badge/Storage-IndexedDB_Local--First-23170f?style=flat-square" alt="Local-First" />

</div>

---

## Overview

**Manan** is a voice-first reading companion built for the **Sarvam Year-End Hackathon — Resolution 01: Read More Books**.

Point a phone at any printed page in an Indian language. Manan reads the page aloud line by line, explains unfamiliar words in the language you think in, answers spoken questions strictly from the page, coaches your own reading fluency, and schedules spoken recall before you forget.

Indian tradition frames deep learning in three stages:

| Stage | Sanskrit | Role in Manan |
|---|---|---|
| **01 · Hear it** | **Shravan (श्रवण)** | Snap a printed page with **Sarvam Vision** and listen line by line with **Bulbul**, with each paragraph highlighted directly on the page photo. |
| **02 · Reflect on it** | **Manan (मनन)** | Tap any word for meaning and pronunciation (**Word Lens**), hold to ask spoken questions (**Saaras → Sarvam 105B → Bulbul**), or read aloud to the **Read-along coach**. |
| **03 · Make it yours** | **Nididhyasan (निदिध्यासन)** | Press **Keep this page** to distill core ideas and word cards. Over the following days, answer out loud on `/recall` while **Sarvam Prism** grades retention and spaces the next review. |

---

## Core Capabilities

- **Bridge Mode:** Hear each sentence in the book's original language followed immediately by your thinking language, preserving literary rhythm without losing meaning.
- **Word Lens & Word Bank:** Tap any word on the page for Latin transliteration, contextual meaning, and base root form in your language. Every looked-up word is saved for later spoken recall.
- **Page-Grounded Spoken Q&A:** Hold the microphone and ask a question in your own voice. Manan answers strictly from the current page — if the page does not contain the answer, it says so instead of guessing.
- **Read-Along Coach & Fluency Meter:** Read a paragraph aloud yourself. Manan listens via **Saaras**, marks skipped or stumbled words so you can tap to hear them slowly, computes **correct words per minute (WPM)**, and charts your daily best over the past week.
- **Reading Streak:** Tracks a daily 10-page goal and consecutive days read.
- **Send to Family:** Combines a page into a single downloadable audio file in the listener's language for two-tap sharing on WhatsApp.
- **Zero Sign-Up, Local-First:** Kept pages, word banks, streaks, and fluency charts stay in your browser via **IndexedDB** (`idb-keyval`).

---

## Sarvam AI Architecture

Every AI call is routed through a dedicated, input-validated Next.js Route Handler under `app/api/`:

| Sarvam Product | Model / Engine | API Route | Responsibility |
|---|---|---|---|
| **Sarvam Vision** | Document AI | `POST /api/page` | Extracts ordered paragraphs and bounding positions from photographed pages |
| **Bulbul** | `bulbul:v4-flash` | `POST /api/speak` | Synthesizes MP3 speech for page narration, Bridge mode, word pronunciation, and answers |
| **Saaras** | `saaras:v4` | `POST /api/listen` | Transcribes spoken questions, read-along attempts, and recall responses |
| **Sarvam Translate** | `sarvam-translate:v1` | `POST /api/translate` | Translates passages into the reader's chosen thinking language |
| **Transliteration** | Text Transliterate | `POST /api/word` | Generates Latin-script pronunciation guides for unfamiliar words |
| **Sarvam 105B** | `sarvam-105b` | `/api/word`, `/api/ask`, `/api/cards` | Contextual word definitions, page-grounded Q&A, and recall card generation |
| **Sarvam Prism** | Evaluation Model | `POST /api/grade` | Scores spoken recall answers on a 4-level retention scale |

<details>
<summary><b>Explore the 11 Supported Languages & Pairing Matrix</b></summary>

<br />

Any language below can be selected independently as the **book language** or the **reader's thinking language**:

| Code | Language | Native Script |
|---|---|---|
| `hi-IN` | Hindi | हिन्दी |
| `mr-IN` | Marathi | मराठी |
| `en-IN` | English | English |
| `bn-IN` | Bengali | বাংলা |
| `gu-IN` | Gujarati | ગુજરાતી |
| `ta-IN` | Tamil | தமிழ் |
| `te-IN` | Telugu | తెలుగు |
| `kn-IN` | Kannada | ಕನ್ನಡ |
| `ml-IN` | Malayalam | മലയാളം |
| `pa-IN` | Punjabi | ਪੰਜਾਬੀ |
| `od-IN` | Odia | ଓଡ଼ିଆ |

</details>

<details>
<summary><b>Explore the Security & Privacy Architecture</b></summary>

<br />

| Control | Implementation |
|---|---|
| **Server-Only Key Isolation** | `SARVAM_API_KEY` is read exclusively in `lib/server/sarvam.ts` (guarded by `server-only`) and never serialized to the browser. |
| **Payload & Rate Limits** | Every route validates types, payload byte limits, and BCP-47 language codes, backed by per-IP rate limiting. |
| **Ephemeral Media** | Page photos and audio recordings are streamed to Sarvam APIs for inference and are not stored on the server. |
| **Hardened HTTP Headers** | `next.config.ts` enforces `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `frame-ancestors 'none'`, and `Permissions-Policy` (`microphone=(self), camera=(self)`). |

</details>

---

## Tech Stack

<div align="center">

<img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,threejs,nodejs,vercel&theme=dark" alt="Tech Stack" />

</div>

```yaml
architecture:
  framework: Next.js 16.5.3 (App Router, Turbopack, Cache Components)
  ui: React 19.3.1, Tailwind CSS 4, Framer Motion, Three.js (@react-three/fiber)
  ai_sdk: sarvamai ^1.1.25 (7 Sarvam AI services)
  persistence: Browser IndexedDB via idb-keyval (zero external database)
  deployment: Vercel (HTTPS required for mobile camera & microphone access)
```

---

## Project Layout

```text
app/
  page.tsx            Editorial landing page with 3D open-book hero
  read/page.tsx       Core workspace: capture, read aloud, Bridge mode, Word Lens, Q&A, read-along, keep
  recall/page.tsx     Spaced spoken recall graded by Sarvam Prism, streak, and WPM fluency chart
  languages/page.tsx  Searchable language-pair selector
  use-cases/page.tsx  Reader profiles and everyday scenarios
  help/page.tsx       Frequently asked questions and privacy details
  api/                Dedicated server routes (page, speak, listen, translate, word, ask, cards, grade)
lib/
  languages.ts        Supported language definitions and validators
  server/sarvam.ts    Server-only Sarvam client, rate limiter, and error handling
  client/             Audio playback, voice recording, IndexedDB store, and built-in sample page
```

---

## Local Setup & Deployment

### Run Locally

Requires **Node.js 20+** and a Sarvam API key from [dashboard.sarvam.ai](https://dashboard.sarvam.ai).

```bash
git clone https://github.com/jaggudada333/Manan.git
cd Manan
npm install
cp .env.example .env.local
# Add your key to .env.local: SARVAM_API_KEY=your_key_here
npm run dev
```

Open `http://localhost:3000/read` and click **Try a sample Marathi page** to test the entire flow without a physical book.

### Deploy on Vercel

1. Import **`jaggudada333/Manan`** on [vercel.com](https://vercel.com) with the **Next.js** preset.
2. Add **`SARVAM_API_KEY`** under **Project Settings → Environment Variables**.
3. Click **Deploy** — mobile browsers require HTTPS for microphone and camera access, which Vercel provides automatically.

---

<div align="center">

<a href="https://manan-seven.vercel.app">
  <img src="https://img.shields.io/badge/OPEN_MANAN-manan--seven.vercel.app-e0892b?style=for-the-badge&labelColor=23170f" alt="Open Manan" />
</a>
<a href="https://github.com/jaggudada333/Manan">
  <img src="https://img.shields.io/badge/GITHUB-jaggudada333%2FManan-7a1f2b?style=for-the-badge&labelColor=23170f&logo=github&logoColor=f4ecdd" alt="GitHub Repo" />
</a>

<br /><br />

*Read any page. Remember it.*

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:e0892b,45:7a1f2b,100:23170f&height=110&section=footer" width="100%" alt="Manan Footer Banner" />

</div>

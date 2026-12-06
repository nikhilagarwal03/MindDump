<div align="center">

<img src="public/favicon.svg" alt="MindDump" width="48" height="48" />

# MindDump

### Clarity for an overcrowded mind.

**Speak it. Dump it. Let it untangle.**
A calm, voice-first personal space to unload raw thoughts and get back clear summaries, flexible categories, and a few grounded focus points.

[**▶ Try the Live Demo**](https://minddumpai.vercel.app) &nbsp;·&nbsp; [GitHub](https://github.com/nikhilagarwal03/MindDump) &nbsp;·&nbsp; [Run Locally](#-run-it-locally)

![React](https://img.shields.io/badge/React-1F1812?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-1F1812?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-1F1812?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-1F1812?style=flat-square&logo=tailwindcss&logoColor=white)
![Groq](https://img.shields.io/badge/Groq-2F5A42?style=flat-square)
![Docker](https://img.shields.io/badge/Docker-2F5A42?style=flat-square&logo=docker&logoColor=white)

</div>

---

## 💭 The idea

Your mind usually isn't overwhelmed by one big thing. It's overwhelmed by **twenty small things** all taking up space at once: half-finished tasks, random ideas, errands, worries, and things you meant to follow up on.

Most note apps ask you to decide *where* something belongs before you've even written it down. That's friction at exactly the wrong moment.

MindDump flips it:

> **Capture first. Organize later.**

Get everything out of your head. Let MindDump handle the sorting.

> *MindDump isn't trying to help you do more things. It's helping you carry fewer things in your head.*

---

## ✨ What is MindDump?

You speak naturally (or type) whatever is on your mind, with no structure, no categories, no pressure. You review the raw transcript, and then AI untangles it into:

- 📝 a **concise summary** of what you said
- 🗂️ **flexible categories**: tasks, reminders, ideas, goals, concerns, reflections (only the ones that are actually present)
- 🎯 **up to three focus points**, only when your own words justify them

Every session is saved locally in your browser so you can revisit and search it later.

**It is not** a task manager, a chatbot, or another productivity system. No streaks, no scores, no gamification, no motivational filler.

---

## 🔄 The flow

```
 Capture            Understand           Untangle            Clarity             Retrieve
 ───────            ──────────           ────────            ───────             ────────
 Speak or type  ─▶  Review & edit   ─▶   AI finds       ─▶   See what       ─▶   Search & revisit
 freely             the transcript       structure           matters             in History
```

---

## 👀 A quick example

*Illustrative only. Your results depend entirely on what you say.*

**You say:**
> "ok so I need to email Prof. Rao about the extension, also should probably start the DBMS assignment, I keep thinking I should start a small side project around habit tracking but not sure, and I'm kinda stressed about the placement season, oh and pay the wifi bill tomorrow"

**MindDump gives you:**

| | |
| :--- | :--- |
| **Summary** | Juggling a few academic deadlines and some placement-season anxiety, with a possible side-project idea on the back burner. |
| **Tasks** | Email Prof. Rao about the extension · Start the DBMS assignment |
| **Reminders** | Pay the wifi bill (tomorrow) |
| **Ideas** | Small side project around habit tracking |
| **Concerns** | Stress about placement season |
| **Focus points** | Email Prof. Rao · Pay the wifi bill |

Nothing invented. Nothing forced into a task. Just *your* thoughts, laid out clearly.

---

## 🎬 Demo & screenshot

<video src="public/brag.mp4" controls width="100%"></video>

> [Watch the product demo video](public/brag.mp4)

![MindDump — Today / Capture](public/screenshot_website.png)

---

## 🧩 Features

| | Feature | What it does |
| :-: | :--- | :--- |
| 🎙️ | **Voice-first capture** | Tap the mic (or press `Space` on desktop) to speak freely with live waveform feedback, or choose **or type instead** anytime. |
| ✏️ | **Transcript review** | Edit, clear, or keep recording before anything is sent for organization, then start fresh with **Record new thoughts**. |
| 🧠 | **Grounded AI organization** | A faithful summary, flexible categories, and up to 3 optional focus points, with no invented details. |
| 🗃️ | **Local session history** | Completed sessions are saved automatically in your browser, newest first. |
| 🔎 | **Instant keyword search** | Client-side search across summaries, categories, thoughts, focus items, and original transcripts. |
| 🧹 | **Data control** | Delete individual sessions or wipe everything from Settings. |
| 📱 | **Responsive** | Comfortable on desktop, tablet, and mobile. |

---

## 🧭 Design principles

MindDump is built around a few simple beliefs:

- **Never invent, never reinterpret.** The AI stays faithful to what you actually said.
- **Not everything is a task.** Worries stay worries. Ideas stay ideas.
- **Only what's there.** Categories appear only when your dump contains them.
- **Calm over clever.** No dashboards, no productivity scores, no decorative AI flourishes.
- **Deterministic where possible.** AI is used only where it genuinely helps.
- **Personal and trustworthy.** A quiet space to think, not a generic SaaS dashboard.

---

## 🛠️ Tech stack

| Layer | Choice |
| :--- | :--- |
| Frontend | React + TypeScript + Vite |
| Styling | Tailwind CSS + shadcn/ui (`Geist` & `Geist Mono`) |
| AI | Groq API (`openai/gpt-oss-120b` by default) |
| Voice | Browser Speech Recognition (Web Speech API) |
| Storage | `LocalStorage` (`minddump.sessions.v1`) |
| Packaging | Docker & Docker Compose |

---

## 🚀 Run it locally

**Requirement:** Docker (with Docker Compose)

```bash
git clone https://github.com/nikhilagarwal03/MindDump.git
cd MindDump
cp .env.example .env.local
```

Add your Groq API key to `.env.local`, then start the app:

```bash
docker compose up --build
```

Open **[http://localhost:3000](http://localhost:3000)** and start dumping. 🌿

### Environment variables

| Variable | Required | Purpose | If missing |
| :--- | :--- | :--- | :--- |
| `GROQ_API_KEY` | Yes (for AI) | Authenticates server-side requests to Groq for thought untangling | The UI still starts normally, but `/api/untangle` returns `503` (`AI service is not configured yet.`) |
| `GROQ_MODEL` | No | Selects the Groq model used for untangling | Defaults to `openai/gpt-oss-120b` |

---

## 🔒 AI & privacy

Your thoughts are personal, so here's exactly what happens to them:

- **Stored locally.** Saved sessions live in your browser's `LocalStorage` on your current device.
- **No accounts, no sync.** There is no user system, backend database, or cloud sync.
- **Sent only when you ask.** Your transcript goes to Groq, through MindDump's server-side `/api/untangle` endpoint, only when you click **Untangle my thoughts**.
- **Keys stay on the server.** `GROQ_API_KEY` is never exposed to browser code.
- **Heads up:** `LocalStorage` is not encrypted, and clearing your browser data will remove your saved sessions.

---

## 🌐 Browser compatibility

- ✅ **Chrome or Edge** are recommended for voice capture.
- ⚠️ `SpeechRecognition` support varies across browsers and operating systems.
- ⚠️ **Brave** may not work reliably for voice, since it blocks browser speech endpoints by default.
- ✅ **Typed capture** works in any modern browser, no microphone required.

---

## 🚧 Limitations

Being upfront about what isn't here yet:

- No user accounts
- No cloud synchronization
- No cross-device access to saved dumps
- No encrypted local storage
- No guaranteed voice recognition support across all browsers

---

## 🗺️ Roadmap

*Ideas being explored, not commitments:*

- [ ] Better speech recognition compatibility and fallback options
- [ ] More control over how AI organizes and groups thoughts
- [ ] Improved retrieval and filtering across past dumps
- [ ] Privacy-focused storage and export/import improvements

---

## 🤝 Contributing

MindDump is an experiment, and it's open to ideas, issues, and contributions. If something feels confusing, broken, or could simply be simpler, say so.

- **Issues:** Open a GitHub issue with steps to reproduce, or a clear description of your idea.
- **Pull requests:** Fork the repo, create a focused branch, make sure `npm run build` passes, and open a PR explaining what changed and why.

---

## 📄 License

No license has been selected yet.

---

<div align="center">

**Capture first. Organize later.**

Designed & developed by [Nikhil Agarwal](https://nikhilagarwalportfolio.vercel.app)

⭐ If MindDump helps you carry a little less, consider starring the repo.

</div>

# MindDump — Product & Development Brief

## Product
**MindDump — Clarity for an overcrowded mind.**

MindDump is a voice-first thought-organizing application that helps people unload whatever is occupying their mind. Users can speak naturally, without structuring, categorizing, or organizing their thoughts beforehand.

The app takes that raw input, transcribes it, understands the context, and turns it into a clear, editable, organized view of what the user was thinking.

### The problem
People carry a mix of tasks, ideas, reminders, worries, goals, and random thoughts in their heads. Existing tools require them to organize their thoughts before saving them. Notes become messy, voice recordings are difficult to revisit, and tasks or ideas get lost.

### The solution
MindDump lets users speak freely and handles the organizing afterward.

**Core loop:**
1. Capture thoughts by voice or text.
2. Review and correct the transcript.
3. Let AI untangle the dump.
4. See a clear summary and organized thoughts.
5. Save and revisit them anytime.

### Target audience
Initially college students and young professionals who are juggling studies, work, personal responsibilities, ideas, and plans. The voice experience should work naturally with Indian English, Hindi, and Hinglish wherever supported.

### Core features
- Voice recording and typed input.
- Editable transcript before AI processing.
- AI-generated summary and grounded thought categorization.
- Tasks, ideas, reminders, goals, concerns, and reflections — only when present.
- Maximum three suggested focus points when justified by the user's actual input.
- Save brain dumps locally.
- History and keyword search.
- Edit and delete saved entries.
- Configurable AI provider and model.
- Settings, privacy controls, and an About MindDump page.

### Product philosophy
- Capture first. Organize later.
- Never invent information or change the user's meaning.
- Never turn every thought into a task.
- Avoid unnecessary features, gamification, productivity scores, streaks, dashboards, or AI motivational filler.
- Use deterministic logic wherever AI is unnecessary.
- Keep the product calm, personal, fast, and trustworthy.

### Technology stack
- React + Vite + TypeScript
- Tailwind CSS
- shadcn/ui, used selectively
- Lucide icons
- Web Speech API for initial voice transcription
- Groq / OpenRouter for LLM processing through a secure backend
- Vercel serverless functions
- LocalStorage for MVP persistence
- GitHub for version control
- Vercel for deployment

### Design direction
Create a calm, minimal, editorial interface with warm neutral colors, generous whitespace, subtle borders, thoughtful typography, and restrained forest-green accents.

The product should feel like a personal space to think — not a generic AI SaaS dashboard.

Avoid excessive cards, gradients, glassmorphism, decorative AI graphics, unnecessary animations, and overcrowded layouts.

### Development rules
Do not generate the entire application at once.

Build incrementally, keep components reusable, maintain a clean architecture, use realistic sample data, and ensure the application works without API keys using a clearly labeled demo mode.

Do not invent new features outside this brief without discussing them first.

Prioritize usability, correctness, maintainability, and a polished real-world experience over the number of features.

**The central idea: MindDump isn't trying to help people do more things. It's helping them carry fewer things in their head.**
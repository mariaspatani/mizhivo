# 🌈 AbleVerse — Every Child Shines

> **Inclusive AI Learning Companion for Every Ability**

AbleVerse is a full-stack, AI-powered inclusive learning platform built for children with autism, ADHD, dyslexia, Down syndrome, speech delay, hearing impairment, visual impairment, cerebral palsy, and other learning or developmental differences.

Every child deserves to learn at their own pace, in their own way. AbleVerse makes that possible.

---

## ✨ Meet Lumi

**Lumi** is AbleVerse's warm, encouraging AI learning companion — not a robot, but a caring human-like teacher who:

- Reads stories aloud and explains with pictures
- Celebrates every attempt, never says "wrong"
- Speaks English and Malayalam
- Adapts to each child's pace, interests, and needs
- Supports voice input and text chat

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [TanStack Start](https://tanstack.com/start) (React + SSR) |
| Routing | TanStack Router (file-based) |
| Database & Auth | [Supabase](https://supabase.com) |
| AI (primary) | Google Gemini 1.5 Flash |
| AI (fallback 1) | Groq — `llama-3.1-8b-instant` |
| AI (fallback 2) | Lovable AI Gateway |
| Voice TTS | ElevenLabs (English) + Browser Speech API (Malayalam) |
| Voice STT | Web Speech API |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion |
| Icons | Lucide React |
| Deployment | Cloudflare Workers (via Vinxi/Nitro) |

---

## 🏗️ Project Structure

```
src/
├── components/
│   ├── ableverse/          # Landing page sections (Nav, Hero, LumiTeacher, Footer…)
│   ├── app/                # App shell, dashboards, notifications
│   └── ui/                 # Shadcn/ui primitives
├── lib/
│   ├── ai.functions.ts     # Server functions — chatWithAi, chatWithLumi
│   ├── gemini.server.ts    # Gemini REST API (3-key rotation)
│   ├── groq.server.ts      # Groq fallback
│   ├── speech.server.ts    # ElevenLabs TTS server function
│   ├── speech.ts           # Browser Speech API (STT + TTS)
│   ├── auth.tsx            # Supabase auth context & hooks
│   ├── family.ts           # Family QR connection logic
│   └── prefs.tsx           # Accessibility preferences context
├── routes/
│   ├── index.tsx           # Landing page
│   ├── login.tsx           # Login (Student / Parent / Teacher + Guest)
│   ├── signup.tsx          # Signup with role-based fields
│   ├── forgot-password.tsx
│   ├── reset-password.tsx
│   ├── _guest.tsx          # Guest mode layout
│   ├── _guest/
│   │   └── guest.dashboard.tsx
│   └── _authenticated/
│       ├── student.*       # Student dashboard, chat, practice, progress…
│       ├── parent.*        # Parent dashboard, children, reports, Lumi…
│       └── teacher.*       # Teacher dashboard, students, assignments…
├── integrations/supabase/  # Supabase client, types, middleware
└── utils/                  # Validators, auth helpers
public/
└── lumi.png                # Lumi illustration
```

---

## ⚙️ Local Development

### 1. Prerequisites

- [Bun](https://bun.sh) (or Node.js ≥ 18)
- A [Supabase](https://supabase.com) project

### 2. Clone & install

```sh
git clone <your-repo-url>
cd ableverse-spark
bun install
```

### 3. Environment variables

Copy the example and fill in your keys:

```sh
cp .env.example .env.local
```

```env
# Supabase
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>

# Gemini (Google AI) — supports up to 3 keys with auto-rotation on quota
GEMINI_API_KEY=<primary-key>
GEMINI_API_KEY_1=<backup-key-1>
GEMINI_API_KEY_2=<backup-key-2>

# Groq (fallback AI)
GROQ_API_KEY=<your-groq-key>

# ElevenLabs (voice TTS — optional, falls back to browser TTS)
ELEVENLABS_API_KEY=<your-elevenlabs-key>
```

### 4. Run dev server

```sh
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 🌍 Features

### 🔐 Authentication
- Email + password login with role selection (Student / Parent / Teacher)
- Google OAuth (coming soon)
- Guest mode — explore without signup
- Email verification, forgot password, session persistence
- Role-based dashboard redirects

### 👨‍👩‍👧 Family Connection System
- Every parent gets a unique Family ID (e.g. `AV-FAM-8XQ29M`) + QR code
- Child scans QR or enters code to link with parent
- Parent dashboard shows all connected children in real-time
- Download / Share / Copy QR code

### 🤖 Lumi AI (3-tier fallback)
```
Request → Gemini 1.5 Flash (key 1 → key 2 → key 3) → Groq → Lovable Gateway
```
- System prompt personalised per child (name, age, language, interests, support needs)
- Multilingual: English + Malayalam
- Child-safe: never diagnostic, always encouraging

### 🎓 Student Dashboard
- Today's adventure, learning zones, progress rings
- Talk to Lumi (voice + text)
- Assessments, practice games, study materials
- Rewards island (stars, badges, rainbow points)
- Accessibility settings (OpenDyslexic, high contrast, large text, reduced motion)
- 5-step personalised onboarding

### 👨‍👩‍👦 Parent Dashboard
- Connected children cards with progress rings
- Lumi for Parents — ask anything about learning, routines, behaviour
- Child reports, daily routine builder
- Family QR management

### 👩‍🏫 Teacher Dashboard
- Student roster, assignments, progress reports
- Lumi Classroom Assistant — generate lesson plans, worksheets, visual schedules
- Human Teacher Portal (coming soon)

### 🎙️ Voice System
| Feature | Implementation |
|---------|---------------|
| Speech-to-text | Web Speech API (browser) |
| Text-to-speech (English) | ElevenLabs Rachel voice → browser fallback |
| Text-to-speech (Malayalam) | Browser Speech API (`ml-IN`) |
| Listening states | Toast notifications (no alerts) |

### ♿ Accessibility
- OpenDyslexic font toggle
- High contrast mode
- Reduced motion
- Large buttons
- Read-aloud (Lumi TTS)
- Voice navigation (Nav)
- Keyboard focus rings
- Screen-reader friendly (ARIA labels throughout)

---

## 🧰 Available Scripts

```sh
bun run dev       # Start development server
bun run build     # Production build
bun run preview   # Preview production build
```

---

## 🔒 Security Notes

- **Never commit `.env.local`** — it is git-ignored
- All AI API keys are **server-only** — never exposed to the browser
- Supabase Row Level Security (RLS) enabled per role
- No hardcoded secrets anywhere in source code

---

## 📄 .env.example

```env
# Supabase
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Gemini (Google AI) — add up to 3 keys for auto-rotation
GEMINI_API_KEY=
GEMINI_API_KEY_1=
GEMINI_API_KEY_2=

# Groq (AI fallback)
GROQ_API_KEY=

# ElevenLabs (voice — optional)
ELEVENLABS_API_KEY=
```

---

## 🤝 Contributing

This project is built with [Lovable](https://lovable.dev). Every change pushed to `main` syncs back into the Lovable editor.

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m 'feat: add your feature'`)
4. Push and open a Pull Request

---

## 📜 License

MIT — built with 💜 by the AbleVerse team and Lumi, celebrating every child's unique abilities.

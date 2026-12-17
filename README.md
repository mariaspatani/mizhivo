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
| AI (primary) | Google Gemini 2.5 Flash (3-key rotation) |
| AI (fallback) | Groq — `openai/gpt-oss-20b` / `openai/gpt-oss-120b` |
| Voice TTS | Browser Web Speech API (`speechSynthesis`, female-voice preference, English & Malayalam) |
| Voice STT | Web Speech API (with text-input review & edit) |
| Camera (optional) | MediaPipe Tasks Vision `HandLandmarker` (compact embedded ISL practice, camera-off alternative) |
| Styling | Tailwind CSS v4 |
| Animations | Framer Motion |
| Icons | Lucide React |
| Deployment | Netlify (`@netlify/vite-plugin-tanstack-start`) |

---

## 🏗️ Project Structure

```
src/
├── components/
│   ├── ableverse/          # Landing page sections (Nav, Hero, LumiTeacher, Footer…)
│   ├── app/                # App shell, dashboards, notifications
│   └── ui/                 # Shadcn/ui primitives
├── lib/
│   ├── ai.functions.ts     # Server functions — chatWithAi, chatWithLumi, chatWithLumiGuest
│   ├── profile.functions.ts# Server-side profile recovery (ensureUserProfileServer)
│   ├── gemini.server.ts    # Gemini REST API (3-key rotation)
│   ├── groq.server.ts      # Groq fallback
│   ├── speech.ts           # Browser Web Speech API (female-voice TTS + STT)
│   ├── sign-language-data.ts # ISL A–Z, numbers 1–10, vocabulary & sign quiz
│   ├── auth.tsx            # Supabase auth context, profile sync & hooks
│   ├── family.ts           # Family QR connection logic
│   └── prefs.tsx           # Accessibility & learning preferences context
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

- Node.js ≥ 22 (`npm` included)
- A [Supabase](https://supabase.com) project

### 2. Clone & install

```sh
git clone <your-repo-url>
cd ableverse-spark
npm install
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

# Optional: server-only profile recovery for legacy accounts
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

### 4. Supabase Database Setup

Run the SQL migrations in `supabase/migrations/` in **Supabase Dashboard → SQL Editor** (especially `20260830000002_rls_and_progress_enhancements.sql`, `20260830000003_onboarding_rls_and_constraints.sql`, `20260830000004_auth_user_profile_trigger.sql`, and `20260830000005_grant_rls_helper_functions.sql`) so RLS helper functions, triggers, and profile policies are active.

### 5. Run dev server

```sh
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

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
Request → Gemini 2.5 Flash (key 1 → key 2 → key 3) → Groq
```
- System prompt personalised per child (name, age, language, interests, support needs)
- Multilingual: English + Malayalam
- Child-safe: never diagnostic, always encouraging

### 🎓 Student Dashboard & Inclusive Learning Modules
- Personalized welcome, **Continue Learning**, and profile-recommended activities
- **8 Individualized Support Modules** (`/student/modules`): Autism, ADHD, Dyslexia, Visual Impairment, Deaf / ISL, Speech Delay, Down Syndrome, and Cerebral Palsy
- **Indian Sign Language (ISL) Zone** (`/student/sign-language`): A–Z alphabet, Numbers 1–10, 10 everyday vocabulary signs, captioned YouTube lessons, Sign Quiz, and compact embedded MediaPipe `HandLandmarker` camera practice (with Camera-Off mode)
- **9 Interactive Learning Zones**, **Video Lessons**, **Printable Worksheets**, **Practice Games**, and **Quizzes**
- Talk to **Lumi** (female-voice browser TTS, English & Malayalam)
- Rewards island (stars, badges, rainbow points)
- Accessibility settings (OpenDyslexic, high contrast, large text, large buttons, captions, visual cues, reduced motion)
- 5-step personalised onboarding (reading level, learning pace, session length, support needs)

### 🌈 Guest Demo Mode (`/guest/dashboard`)
- Immediate exploration without signup, login, or Supabase writes
- Interactive single-mode switcher across all 8 support modules plus **Explore All**
- Embedded ISL camera practice, captioned video lessons, Lumi guest chat, and live accessibility toggles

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
| Speech-to-text | Web Speech API (browser, English & Malayalam) |
| Text-to-speech (English & Malayalam) | Browser `speechSynthesis` with female-voice selection & graceful fallback |
| Controls | Auto-read toggle, Listen replay, Pause, Resume, Stop Speaking |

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
npm run dev        # Start development server
npm run typecheck  # TypeScript check
npm run build      # Production build for Netlify
npm run preview    # Preview production build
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

# Optional server-only profile recovery
SUPABASE_SERVICE_ROLE_KEY=
```
---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Commit your changes (`git commit -m 'feat: add your feature'`)
4. Push and open a Pull Request

---

## 📜 License

MIT — built with 💜 by the AbleVerse team and Lumi, celebrating every child's unique abilities.

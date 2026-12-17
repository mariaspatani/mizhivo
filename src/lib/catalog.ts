export const SUPPORT_NEEDS = [
  { id: "autism", label: "Autism", emoji: "🧩" },
  { id: "adhd", label: "ADHD", emoji: "⚡" },
  { id: "dyslexia", label: "Dyslexia", emoji: "📖" },
  { id: "vision", label: "Visual impairment / Blindness", emoji: "👁️" },
  { id: "hearing", label: "Hearing impairment / Deafness", emoji: "👂" },
  { id: "speech", label: "Speech delay", emoji: "💬" },
  { id: "down", label: "Down syndrome", emoji: "🌼" },
  { id: "physical", label: "Cerebral palsy", emoji: "🦿" },
  { id: "other", label: "Other learning needs", emoji: "🌈" },
  { id: "none", label: "No specific support needs", emoji: "✨" },
] as const;

export const READING_LEVELS = [
  { id: "beginner", label: "Beginner (Letters & Pictures)", emoji: "🌱" },
  { id: "developing", label: "Developing (Simple Words & Sentences)", emoji: "🌿" },
  { id: "fluent", label: "Confident (Short Stories & Questions)", emoji: "🌳" },
] as const;

export const LEARNING_PACES = [
  { id: "gentle", label: "Gentle & Step-by-step", emoji: "🐢" },
  { id: "steady", label: "Steady & Calm", emoji: "🦋" },
  { id: "challenge", label: "Playful Challenge", emoji: "🚀" },
] as const;

export const SESSION_LENGTHS = [
  { id: "short", label: "Short bursts (5 min)", emoji: "⏱️" },
  { id: "standard", label: "Standard (10 min)", emoji: "🕒" },
  { id: "extended", label: "Extended (15+ min)", emoji: "🌟" },
] as const;

export const LEARNING_PREFERENCES = [
  { id: "audio", label: "Audio", emoji: "🔊" },
  { id: "visual", label: "Visual", emoji: "👀" },
  { id: "interactive", label: "Interactive", emoji: "✋" },
  { id: "reading", label: "Reading", emoji: "📖" },
  { id: "speaking", label: "Speaking", emoji: "🎤" },
] as const;

export const INTERESTS = [
  { id: "art", label: "Art", emoji: "🎨" },
  { id: "music", label: "Music", emoji: "🎵" },
  { id: "stories", label: "Stories", emoji: "📚" },
  { id: "games", label: "Games", emoji: "🧩" },
  { id: "science", label: "Science", emoji: "🚀" },
  { id: "maths", label: "Maths", emoji: "🔢" },
] as const;

export const ENGLISH_LEVELS = [
  {
    level: 1,
    title: "Basic words",
    titleMl: "അടിസ്ഥാന വാക്കുകൾ",
    items: [
      { en: "Apple", ml: "ആപ്പിൾ", emoji: "🍎" },
      { en: "Dog", ml: "നായ", emoji: "🐶" },
      { en: "Sun", ml: "സൂര്യൻ", emoji: "☀️" },
      { en: "House", ml: "വീട്", emoji: "🏠" },
      { en: "Water", ml: "വെള്ളം", emoji: "💧" },
      { en: "Book", ml: "പുസ്തകം", emoji: "📕" },
    ],
  },
  {
    level: 2,
    title: "Simple sentences",
    titleMl: "ലളിതമായ വാക്യങ്ങൾ",
    items: [
      { en: "This is a cat.", ml: "ഇത് ഒരു പൂച്ചയാണ്.", emoji: "🐱" },
      { en: "The sun is hot.", ml: "സൂര്യൻ ചൂടാണ്.", emoji: "☀️" },
      { en: "I like my school.", ml: "എനിക്ക് എന്റെ സ്കൂൾ ഇഷ്ടമാണ്.", emoji: "🏫" },
      { en: "My mother is kind.", ml: "എന്റെ അമ്മ ദയയുള്ളവളാണ്.", emoji: "👩" },
    ],
  },
  {
    level: 3,
    title: "Conversation",
    titleMl: "സംഭാഷണം",
    items: [
      { en: "What is your name?", ml: "നിന്റെ പേര് എന്താണ്?", emoji: "🙋" },
      { en: "My name is Arun.", ml: "എന്റെ പേര് അരുൺ.", emoji: "😀" },
      { en: "How are you?", ml: "സുഖമാണോ?", emoji: "🤝" },
      { en: "I am happy today.", ml: "ഞാൻ ഇന്ന് സന്തോഷത്തിലാണ്.", emoji: "😊" },
    ],
  },
] as const;

export const PRONUNCIATION_WORDS = [
  { word: "Apple", ml: "ആപ്പിൾ", emoji: "🍎" },
  { word: "Ball", ml: "പന്ത്", emoji: "⚽" },
  { word: "Cat", ml: "പൂച്ച", emoji: "🐱" },
  { word: "Dog", ml: "നായ", emoji: "🐶" },
  { word: "Elephant", ml: "ആന", emoji: "🐘" },
  { word: "Flower", ml: "പൂവ്", emoji: "🌸" },
  { word: "School", ml: "സ്കൂൾ", emoji: "🏫" },
  { word: "Water", ml: "വെള്ളം", emoji: "💧" },
] as const;

export const ACHIEVEMENT_CATALOG = [
  { code: "first-activity", title: "First Activity", emoji: "🌟" },
  { code: "streak-5", title: "5 Day Streak", emoji: "🔥" },
  { code: "ten-correct", title: "10 Correct Answers", emoji: "✅" },
  { code: "reading-champion", title: "Reading Champion", emoji: "📖" },
  { code: "practice-star", title: "Practice Star", emoji: "⭐" },
  { code: "assessment-explorer", title: "Assessment Explorer", emoji: "🧭" },
  { code: "pronunciation-pro", title: "Pronunciation Pro", emoji: "🎤" },
] as const;

export const SKILLS = [
  "Reading",
  "Language",
  "Mathematics",
  "Memory",
  "Attention",
  "Communication",
] as const;
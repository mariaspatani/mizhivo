import type { StudentProfile } from "./auth";

export type LessonSlide = {
  id: string;
  title: string;
  titleMl: string;
  visual: string;
  instruction: string;
  spokenText: string;
  spokenMl: string;
  tip: string;
  activity: {
    question: string;
    options: { label: string; emoji: string; correct: boolean }[];
    encouragement: string;
  };
};

export type InteractiveLesson = {
  slug: string;
  zoneNumber: number;
  title: string;
  titleMl: string;
  category: "Reading" | "Language" | "Mathematics" | "Memory" | "Attention" | "Communication";
  emoji: string;
  tone: string;
  description: string;
  minAge: number;
  slides: LessonSlide[];
  challengeSlide: LessonSlide;
};

export const LEARNING_ZONES: InteractiveLesson[] = [
  {
    slug: "alphabet-phonics",
    zoneNumber: 1,
    title: "Alphabet & Phonics",
    titleMl: "അക്ഷരങ്ങളും ശബ്ദങ്ങളും",
    category: "Reading",
    emoji: "🔤",
    tone: "bg-sky/15",
    description: "Meet letters with friendly pictures, gentle sounds, and letter matching.",
    minAge: 4,
    slides: [
      {
        id: "a",
        title: "Letter A — /a/ like Apple",
        titleMl: "A — ആപ്പിൾ",
        visual: "🍎",
        instruction: "Tap Hear Sound, then say 'Ah-ah-Apple!' slowly.",
        spokenText: "A is for Apple. Ah, ah, Apple!",
        spokenMl: "A എന്നാൽ ആപ്പിൾ.",
        tip: "Open your mouth wide like taking a bite of a crunchy apple!",
        activity: {
          question: "Which picture starts with the letter A?",
          options: [
            { label: "Apple", emoji: "🍎", correct: true },
            { label: "Ball", emoji: "⚽", correct: false },
            { label: "Cat", emoji: "🐱", correct: false },
          ],
          encouragement: "Amazing! A is for Apple 🍎",
        },
      },
      {
        id: "b",
        title: "Letter B — /b/ like Ball",
        titleMl: "B — പന്ത്",
        visual: "⚽",
        instruction: "Press your lips together softly and pop 'Buh-buh-Ball!'",
        spokenText: "B is for Ball. Buh, buh, Ball!",
        spokenMl: "B എന്നാൽ പന്ത്.",
        tip: "Bounce an imaginary ball each time you say /b/!",
        activity: {
          question: "Which word starts with B?",
          options: [
            { label: "Sun", emoji: "☀️", correct: false },
            { label: "Ball", emoji: "⚽", correct: true },
            { label: "Fish", emoji: "🐟", correct: false },
          ],
          encouragement: "Yay! B is for bouncy Ball ⚽",
        },
      },
      {
        id: "s",
        title: "Letter S — /s/ like Sun",
        titleMl: "S — സൂര്യൻ",
        visual: "☀️",
        instruction: "Make a gentle snake sound: 'Sss-sss-Sun!'",
        spokenText: "S is for Sun. Sss, sss, Sun!",
        spokenMl: "S എന്നാൽ സൂര്യൻ.",
        tip: "Draw an S in the air with your finger.",
        activity: {
          question: "Which one shines in the sky and starts with S?",
          options: [
            { label: "Sun", emoji: "☀️", correct: true },
            { label: "Tree", emoji: "🌳", correct: false },
            { label: "Dog", emoji: "🐶", correct: false },
          ],
          encouragement: "You shine just like the Sun! ☀️",
        },
      },
    ],
    challengeSlide: {
      id: "phonics-bonus",
      title: "Sound Blending: C + A + T",
      titleMl: "ശബ്ദങ്ങൾ ചേർക്കാം: CAT",
      visual: "🐱",
      instruction: "Blend the 3 sounds together: Kuh + Ah + Tuh = Cat!",
      spokenText: "Cuh, ah, tuh makes Cat!",
      spokenMl: "C A T ചേർന്നാൽ പൂച്ച.",
      tip: "Slide your finger under each letter as you say it.",
      activity: {
        question: "C + A + T spells which animal?",
        options: [
          { label: "Cat", emoji: "🐱", correct: true },
          { label: "Dog", emoji: "🐶", correct: false },
          { label: "Owl", emoji: "🦉", correct: false },
        ],
        encouragement: "Super reading! C-A-T is Cat 🐱",
      },
    },
  },
  {
    slug: "numbers-counting",
    zoneNumber: 2,
    title: "Numbers & Counting",
    titleMl: "സംഖ്യകളും എണ്ണലും",
    category: "Mathematics",
    emoji: "🔢",
    tone: "bg-mint/20",
    description: "Count gently with dots, stars, and everyday objects from 1 to 10.",
    minAge: 4,
    slides: [
      {
        id: "count-3",
        title: "Counting 1, 2, 3",
        titleMl: "ഒന്ന്, രണ്ട്, മൂന്ന്",
        visual: "⭐⭐⭐",
        instruction: "Touch each star on the screen and count slowly: 1, 2, 3.",
        spokenText: "Let's count together: One, two, three stars!",
        spokenMl: "ഒന്ന്, രണ്ട്, മൂന്ന് നക്ഷത്രങ്ങൾ!",
        tip: "Clap once for every star you count.",
        activity: {
          question: "How many stars are shining here? ⭐⭐⭐",
          options: [
            { label: "2", emoji: "2️⃣", correct: false },
            { label: "3", emoji: "3️⃣", correct: true },
            { label: "5", emoji: "5️⃣", correct: false },
          ],
          encouragement: "Spot on! There are 3 bright stars ⭐",
        },
      },
      {
        id: "count-5",
        title: "Counting up to 5",
        titleMl: "അഞ്ച് വരെ എണ്ണാം",
        visual: "🍎🍎🍎🍎🍎",
        instruction: "Count the apples on the tree from left to right.",
        spokenText: "One, two, three, four, five red apples!",
        spokenMl: "ഒന്ന്, രണ്ട്, മൂന്ന്, നാല്, അഞ്ച് ആപ്പിളുകൾ!",
        tip: "Hold up one whole hand — you have 5 fingers!",
        activity: {
          question: "How many apples do you see? 🍎🍎🍎🍎🍎",
          options: [
            { label: "4", emoji: "4️⃣", correct: false },
            { label: "5", emoji: "5️⃣", correct: true },
            { label: "3", emoji: "3️⃣", correct: false },
          ],
          encouragement: "High five! 🖐️ That is 5 apples!",
        },
      },
    ],
    challengeSlide: {
      id: "count-8",
      title: "Counting Bigger Groups",
      titleMl: "കൂടുതൽ എണ്ണാം",
      visual: "🐟🐟🐟🐟🐟🐟🐟",
      instruction: "Count slowly — take a breath halfway if you like!",
      spokenText: "Count the seven swimming fish carefully.",
      spokenMl: "ഏഴ് മീനുകളെ പതിയെ എണ്ണൂ.",
      tip: "Group 5 fish first, then count 6, 7!",
      activity: {
        question: "How many fish are swimming? 🐟🐟🐟🐟🐟🐟🐟",
        options: [
          { label: "6", emoji: "6️⃣", correct: false },
          { label: "7", emoji: "7️⃣", correct: true },
          { label: "9", emoji: "9️⃣", correct: false },
        ],
        encouragement: "Awesome counting! 7 happy fish 🐟",
      },
    },
  },
  {
    slug: "colours-shapes",
    zoneNumber: 3,
    title: "Colours & Shapes",
    titleMl: "നിറങ്ങളും ആകൃതികളും",
    category: "Attention",
    emoji: "🎨",
    tone: "bg-sun/20",
    description: "Explore bright colours and friendly shapes all around you.",
    minAge: 4,
    slides: [
      {
        id: "circle",
        title: "Round Circle",
        titleMl: "വൃത്തം (Circle)",
        visual: "⭕ ☀️ ⚽",
        instruction: "A circle goes round and round with no corners.",
        spokenText: "A circle is round like the sun and a ball.",
        spokenMl: "സൂര്യനെപ്പോലെ ഉരുണ്ടതാണ് വൃത്തം.",
        tip: "Trace a big circle in the air with both hands!",
        activity: {
          question: "Which shape is a round circle?",
          options: [
            { label: "Circle", emoji: "⭕", correct: true },
            { label: "Triangle", emoji: "🔺", correct: false },
            { label: "Square", emoji: "🟥", correct: false },
          ],
          encouragement: "Yes! Round and smooth like a bubble 🫧",
        },
      },
      {
        id: "colours",
        title: "Primary Colours",
        titleMl: "നിറങ്ങൾ",
        visual: "🔴 🔵 🟡",
        instruction: "Red like a strawberry, Blue like the ocean, Yellow like a banana.",
        spokenText: "Red, Blue, and Yellow are bright primary colours!",
        spokenMl: "ചുവപ്പ്, നീല, മഞ്ഞ എന്നിവ മനോഹരമായ നിറങ്ങളാണ്.",
        tip: "Look around your room — can you spot something blue?",
        activity: {
          question: "Which heart is BLUE?",
          options: [
            { label: "Red", emoji: "❤️", correct: false },
            { label: "Blue", emoji: "💙", correct: true },
            { label: "Yellow", emoji: "💛", correct: false },
          ],
          encouragement: "Lovely! Blue like the clear sky 💙",
        },
      },
    ],
    challengeSlide: {
      id: "pattern",
      title: "Colour Pattern",
      titleMl: "നിറങ്ങളുടെ ക്രമം",
      visual: "🔵 🔴 🔵 🔴 🔵 ❓",
      instruction: "Look at the rhythm: Blue, Red, Blue, Red, Blue...",
      spokenText: "Blue, Red, Blue, Red, Blue. What comes next?",
      spokenMl: "നീല, ചുവപ്പ്, നീല, ചുവപ്പ്, നീല... അടുത്തത് ഏതാണ്?",
      tip: "Say the colours out loud like a song!",
      activity: {
        question: "Which colour comes next in 🔵 🔴 🔵 🔴 🔵 ?",
        options: [
          { label: "Red", emoji: "🔴", correct: true },
          { label: "Blue", emoji: "🔵", correct: false },
          { label: "Green", emoji: "🟢", correct: false },
        ],
        encouragement: "Pattern master! Red comes next 🔴",
      },
    },
  },
  {
    slug: "animals-nature",
    zoneNumber: 4,
    title: "Animals & Nature",
    titleMl: "മൃഗങ്ങളും പ്രകൃതിയും",
    category: "Language",
    emoji: "🐾",
    tone: "bg-mint/15",
    description: "Meet gentle animals, trees, rain, and sounds of the natural world.",
    minAge: 4,
    slides: [
      {
        id: "elephant",
        title: "Gentle Elephant",
        titleMl: "ആന (Elephant)",
        visual: "🐘 🌿 💧",
        instruction: "Elephants use their long trunk to drink water and say hello!",
        spokenText: "An elephant is big and gentle. It drinks water with its long trunk.",
        spokenMl: "ആന വലിയതും ശാന്തവുമായ മൃഗമാണ്.",
        tip: "Wave your arm gently like an elephant's trunk!",
        activity: {
          question: "Which animal has a long trunk?",
          options: [
            { label: "Elephant", emoji: "🐘", correct: true },
            { label: "Cat", emoji: "🐱", correct: false },
            { label: "Bee", emoji: "🐝", correct: false },
          ],
          encouragement: "Trumpet hooray! 🐘 You got it!",
        },
      },
      {
        id: "plants",
        title: "Trees & Rain",
        titleMl: "മരങ്ങളും മഴയും",
        visual: "🌱 🌧️ ☀️ 🌳",
        instruction: "Little seeds need water and sunshine to grow into tall trees.",
        spokenText: "Rain and sunshine help little seeds grow into big green trees.",
        spokenMl: "മഴയും വെയിലും ചെടികളെ വളരാൻ സഹായിക്കുന്നു.",
        tip: "Pretend to be a tiny seed stretching up to the sun!",
        activity: {
          question: "What helps a seed grow into a tree?",
          options: [
            { label: "Water & Sun", emoji: "🌧️☀️", correct: true },
            { label: "Shoes", emoji: "👟", correct: false },
            { label: "Spoons", emoji: "🥄", correct: false },
          ],
          encouragement: "Growing strong just like a tree! 🌳",
        },
      },
    ],
    challengeSlide: {
      id: "pollinator",
      title: "Busy Honey Bee",
      titleMl: "തേനീച്ച",
      visual: "🐝 🌸 🍯",
      instruction: "Bees visit flowers to drink nectar and make sweet honey.",
      spokenText: "Bees fly from flower to flower and make sweet honey.",
      spokenMl: "തേനീച്ച പൂക്കളിൽ നിന്ന് തേൻ ശേഖരിക്കുന്നു.",
      tip: "Buzz softly like a happy bee: bzzzz!",
      activity: {
        question: "Which insect visits flowers and makes honey?",
        options: [
          { label: "Bee", emoji: "🐝", correct: true },
          { label: "Frog", emoji: "🐸", correct: false },
          { label: "Fish", emoji: "🐟", correct: false },
        ],
        encouragement: "Sweet job! 🐝🍯",
      },
    },
  },
  {
    slug: "everyday-objects",
    zoneNumber: 5,
    title: "Everyday Objects",
    titleMl: "നിത്യജീവിതത്തിലെ വസ്തുക്കൾ",
    category: "Language",
    emoji: "🏠",
    tone: "bg-coral/15",
    description: "Name helpful things we use at home and school every day.",
    minAge: 4,
    slides: [
      {
        id: "kitchen",
        title: "Cup & Spoon",
        titleMl: "കപ്പും സ്പൂണും",
        visual: "🥛 🥄 🥣",
        instruction: "We drink water from a cup and eat soup or rice with a spoon.",
        spokenText: "We drink water from a cup and eat with a spoon.",
        spokenMl: "നമ്മൾ കപ്പിൽ വെള്ളം കുടിക്കുകയും സ്പൂൺ കൊണ്ട് കഴിക്കുകയും ചെയ്യുന്നു.",
        tip: "Point to a cup when you have a drink today.",
        activity: {
          question: "Which one do we use to drink water?",
          options: [
            { label: "Cup", emoji: "🥤", correct: true },
            { label: "Book", emoji: "📕", correct: false },
            { label: "Pencil", emoji: "✏️", correct: false },
          ],
          encouragement: "Refreshing! A cup holds water 💧",
        },
      },
      {
        id: "school",
        title: "Book & Bag",
        titleMl: "പുസ്തകവും ബാഗും",
        visual: "🎒 📚 ✏️",
        instruction: "We read stories in a book and carry our things safely in a bag.",
        spokenText: "Books hold stories, and backpacks carry them safely to school.",
        spokenMl: "പുസ്തകങ്ങൾ ബാഗിൽ സുരക്ഷിതമായി വെക്കാം.",
        tip: "Say 'Book' and 'Bag' — both start with /b/!",
        activity: {
          question: "Which one do we read stories from?",
          options: [
            { label: "Umbrella", emoji: "☂️", correct: false },
            { label: "Book", emoji: "📖", correct: true },
            { label: "Clock", emoji: "⏰", correct: false },
          ],
          encouragement: "Great reading explorer! 📖",
        },
      },
    ],
    challengeSlide: {
      id: "time-tool",
      title: "Clock & Umbrella",
      titleMl: "ക്ലോക്കും കുടയും",
      visual: "⏰ ☂️",
      instruction: "A clock tells us the time. An umbrella keeps us dry in the rain!",
      spokenText: "An umbrella keeps us dry when rain falls from the sky.",
      spokenMl: "മഴ പെയ്യുമ്പോൾ കുട നമ്മളെ നനയാതെ കാത്തുസൂക്ഷിക്കും.",
      tip: "Look outside — is it sunny or rainy today?",
      activity: {
        question: "What keeps you dry when it rains?",
        options: [
          { label: "Umbrella", emoji: "☂️", correct: true },
          { label: "Pillow", emoji: "🛏️", correct: false },
          { label: "Spoon", emoji: "🥄", correct: false },
        ],
        encouragement: "Dry and cozy under the umbrella! ☂️",
      },
    },
  },
  {
    slug: "basic-mathematics",
    zoneNumber: 6,
    title: "Basic Mathematics",
    titleMl: "ലളിതമായ ഗണിതം",
    category: "Mathematics",
    emoji: "➕",
    tone: "bg-sky/15",
    description: "Add and take away with visual fruit pictures at your own pace.",
    minAge: 5,
    slides: [
      {
        id: "add-apples",
        title: "Adding Together (+)",
        titleMl: "കൂട്ടിച്ചേർക്കാം (+)",
        visual: "🍎🍎  +  🍎  =  🍎🍎🍎",
        instruction: "2 apples plus 1 more apple makes 3 apples altogether!",
        spokenText: "Two apples plus one apple equals three apples!",
        spokenMl: "രണ്ട് ആപ്പിളും ഒരു ആപ്പിളും ചേർന്നാൽ മൂന്ന് ആപ്പിൾ.",
        tip: "Adding means putting groups together to make more.",
        activity: {
          question: "2 🍌 + 2 🍌 = how many bananas?",
          options: [
            { label: "3", emoji: "3️⃣", correct: false },
            { label: "4", emoji: "4️⃣", correct: true },
            { label: "5", emoji: "5️⃣", correct: false },
          ],
          encouragement: "Yay! 2 + 2 = 4 bananas 🍌",
        },
      },
      {
        id: "take-away",
        title: "Taking Away (-)",
        titleMl: "കുറയ്ക്കാം (-)",
        visual: "🍪🍪🍪🍪  → eat 1 →  🍪🍪🍪",
        instruction: "You have 4 cookies. Eat 1 yummy cookie. 3 cookies are left!",
        spokenText: "Four cookies minus one cookie leaves three cookies!",
        spokenMl: "നാല് ബിസ്ക്കറ്റിൽ നിന്ന് ഒന്ന് കഴിച്ചാൽ മൂന്ന് ബാക്കി.",
        tip: "Count backwards softly: 4, 3!",
        activity: {
          question: "5 ⭐ minus 2 ⭐ = how many stars left?",
          options: [
            { label: "3", emoji: "3️⃣", correct: true },
            { label: "2", emoji: "2️⃣", correct: false },
            { label: "7", emoji: "7️⃣", correct: false },
          ],
          encouragement: "Brilliant maths! 5 - 2 = 3 ⭐",
        },
      },
    ],
    challengeSlide: {
      id: "math-ten",
      title: "Making 10",
      titleMl: "പത്ത് ഉണ്ടാക്കാം",
      visual: "✋ 5 + 🤚 5 = 🙌 10",
      instruction: "6 stars plus 4 more stars also makes 10!",
      spokenText: "Six plus four equals ten!",
      spokenMl: "ആറും നാലും ചേർന്നാൽ പത്ത്!",
      tip: "Use your fingers anytime you want — fingers are great maths helpers!",
      activity: {
        question: "6 + 4 = ?",
        options: [
          { label: "9", emoji: "9️⃣", correct: false },
          { label: "10", emoji: "🔟", correct: true },
          { label: "8", emoji: "8️⃣", correct: false },
        ],
        encouragement: "Ten out of ten! 🙌",
      },
    },
  },
  {
    slug: "vocabulary-communication",
    zoneNumber: 7,
    title: "Vocabulary & Communication",
    titleMl: "വാക്കുകളും ആശയവിനിമയവും",
    category: "Communication",
    emoji: "💬",
    tone: "bg-grape/15",
    description: "Express feelings, kind greetings, and ask for help clearly.",
    minAge: 4,
    slides: [
      {
        id: "feelings",
        title: "Naming Our Feelings",
        titleMl: "വികാരങ്ങൾ പറയാം",
        visual: "😊 Happy   😢 Sad   😌 Calm",
        instruction: "Every feeling is okay. Naming how we feel helps grown-ups understand us.",
        spokenText: "I feel happy. I feel calm. It is always okay to share your feelings.",
        spokenMl: "എനിക്ക് സന്തോഷമാണ്. എനിക്ക് ശാന്തത തോന്നുന്നു.",
        tip: "Point to a face or say the word when you need a break.",
        activity: {
          question: "If a friend shares a toy with you, what kind words can you say?",
          options: [
            { label: "Thank you!", emoji: "💛", correct: true },
            { label: "Go away!", emoji: "🙅", correct: false },
            { label: "Stay silent", emoji: "😶", correct: false },
          ],
          encouragement: "Kind words make everyone smile! 💛",
        },
      },
      {
        id: "ask-help",
        title: "Asking for Help",
        titleMl: "സഹായം ചോദിക്കാം",
        visual: "🙋 Please help me",
        instruction: "When something feels tricky or loud, say 'Please help me' or 'I need a quiet break.'",
        spokenText: "Asking for help is brave! You can say, Please help me.",
        spokenMl: "സഹായം ചോദിക്കുന്നത് നല്ല ശീലമാണ്: ദയവായി എന്നെ സഹായിക്കൂ.",
        tip: "Practise raising your hand or tapping the Lumi chat button.",
        activity: {
          question: "What can you say if a puzzle is hard?",
          options: [
            { label: "Please help me", emoji: "🙋", correct: true },
            { label: "Throw it", emoji: "💥", correct: false },
            { label: "Hide", emoji: "🫣", correct: false },
          ],
          encouragement: "So brave and clear! Asking for help is wonderful 🌟",
        },
      },
    ],
    challengeSlide: {
      id: "greet",
      title: "Greeting Friends",
      titleMl: "സുഹൃത്തുക്കളോട് സംസാരിക്കാം",
      visual: "👋 Hello! How are you?",
      instruction: "Smile, wave, or type 'Hello!' to start a friendly chat.",
      spokenText: "Hello friend! How are you today?",
      spokenMl: "ഹലോ കൂട്ടുകാരാ! സുഖമാണോ?",
      tip: "Waving hello is great even if you don't feel like talking!",
      activity: {
        question: "How do we greet someone kindly in the morning?",
        options: [
          { label: "Good morning!", emoji: "🌅", correct: true },
          { label: "Good night!", emoji: "🌙", correct: false },
          { label: "Nothing", emoji: "🫥", correct: false },
        ],
        encouragement: "Good morning, superstar! 🌅",
      },
    },
  },
  {
    slug: "everyday-life-skills",
    zoneNumber: 8,
    title: "Everyday Life Skills",
    titleMl: "ദൈനംദിന ജീവിത നൈപുണ്യങ്ങൾ",
    category: "Attention",
    emoji: "🪥",
    tone: "bg-mint/20",
    description: "Gentle step-by-step habits: brushing teeth, washing hands, and staying safe.",
    minAge: 4,
    slides: [
      {
        id: "wash-hands",
        title: "Washing Hands Clean",
        titleMl: "കൈകൾ വൃത്തിയായി കഴുകാം",
        visual: "💧 🧼 👐 ✨",
        instruction: "1. Wet hands with water. 2. Rub soap bubbles for 20 seconds. 3. Rinse & dry!",
        spokenText: "Wet your hands, rub soap bubbles, rinse with clean water, and dry with a towel!",
        spokenMl: "വെള്ളവും സോപ്പും ഉപയോഗിച്ച് കൈകൾ നന്നായി കഴുകാം.",
        tip: "Sing 'Happy Birthday' slowly while making soap bubbles!",
        activity: {
          question: "What should we always do before eating a snack?",
          options: [
            { label: "Wash hands", emoji: "🧼", correct: true },
            { label: "Touch mud", emoji: "🪴", correct: false },
            { label: "Run outside", emoji: "🏃", correct: false },
          ],
          encouragement: "Sparkling clean hands! ✨🧼",
        },
      },
      {
        id: "crossing",
        title: "Road Safety",
        titleMl: "റോഡ് സുരക്ഷ",
        visual: "🛑 👀 👂 🤝",
        instruction: "Stop at the edge, hold a grown-up's hand, look right and left, then walk calmly.",
        spokenText: "Stop, hold a grown-up's hand, look both ways, and cross safely.",
        spokenMl: "മുതിർന്നവരുടെ കൈ പിടിച്ച് ഇരുവശവും നോക്കി റോഡ് മുറിച്ചുകടക്കുക.",
        tip: "Red light means Stop 🛑, Green light means Go 🟢!",
        activity: {
          question: "What does the RED traffic light tell cars to do?",
          options: [
            { label: "Stop", emoji: "🛑", correct: true },
            { label: "Go fast", emoji: "🏎️", correct: false },
            { label: "Jump", emoji: "🦘", correct: false },
          ],
          encouragement: "Safe and smart! Red means Stop 🛑",
        },
      },
    ],
    challengeSlide: {
      id: "tidy-up",
      title: "Calm Tidy-Up Routine",
      titleMl: "സാധനങ്ങൾ അടുക്കിവെക്കാം",
      visual: "🧸 → 📦",
      instruction: "When playtime finishes, put one toy back in its basket at a time.",
      spokenText: "Putting toys back in their basket helps us find them easily tomorrow!",
      spokenMl: "കളിച്ചതിന് ശേഷം കളിപ്പാട്ടങ്ങൾ സ്ഥാനത്ത് വെക്കാം.",
      tip: "Pick up 3 things first, then take a proud bow!",
      activity: {
        question: "Where do toys go after playtime?",
        options: [
          { label: "In the toy basket", emoji: "🧺", correct: true },
          { label: "On the stairs", emoji: "🪜", correct: false },
          { label: "In the soup", emoji: "🍲", correct: false },
        ],
        encouragement: "So tidy and helpful! 🌟",
      },
    },
  },
  {
    slug: "stories-comprehension",
    zoneNumber: 9,
    title: "Stories & Comprehension",
    titleMl: "കഥകളും മനസ്സിലാക്കലും",
    category: "Reading",
    emoji: "📖",
    tone: "bg-grape/15",
    description: "Short, soothing illustrated stories with gentle questions at the end.",
    minAge: 5,
    slides: [
      {
        id: "leo-part-1",
        title: "The Kind Little Star — Part 1",
        titleMl: "ദയയുള്ള നക്ഷത്രം — ഭാഗം 1",
        visual: "🌟 ☁️ 🌙",
        instruction: "Read or listen calmly to our bedtime story.",
        spokenText: "Once upon a time, a small yellow star named Pip noticed a sad little cloud. Pip floated closer and said, Hello cloud, want to shine with me?",
        spokenMl: "ഒരിക്കൽ പിപ്പ് എന്നൊരു കുഞ്ഞു നക്ഷത്രം സങ്കടപ്പെട്ടിരുന്ന മേഘത്തോട് ചിരിച്ചു സംസാരിച്ചു.",
        tip: "Picture the glowing yellow star floating beside a soft white cloud.",
        activity: {
          question: "Who did Pip the star notice in the sky?",
          options: [
            { label: "A little cloud", emoji: "☁️", correct: true },
            { label: "A red bus", emoji: "🚌", correct: false },
            { label: "A green frog", emoji: "🐸", correct: false },
          ],
          encouragement: "Great listening! Pip met a little cloud ☁️",
        },
      },
      {
        id: "leo-part-2",
        title: "The Kind Little Star — Part 2",
        titleMl: "ദയയുള്ള നക്ഷത്രം — ഭാഗം 2",
        visual: "☁️ ✨ 🌈",
        instruction: "Let's read the happy ending!",
        spokenText: "The cloud smiled and turned bright silver in the starlight! Together they painted a gentle moonbeam across the quiet sky.",
        spokenMl: "മേഘം സന്തോഷത്തോടെ പുഞ്ചിരിച്ചു! അവർ ഒരുമിച്ച് ആകാശം മനോഹരമാക്കി.",
        tip: "Kindness makes even cloudy nights brighter!",
        activity: {
          question: "How did the cloud feel when Pip shared light?",
          options: [
            { label: "Happy & bright", emoji: "😊", correct: true },
            { label: "Angry", emoji: "😠", correct: false },
            { label: "Sleepy", emoji: "😴", correct: false },
          ],
          encouragement: "Wonderful story comprehension! 🌟☁️",
        },
      },
    ],
    challengeSlide: {
      id: "story-moral",
      title: "Story Meaning",
      titleMl: "കഥയുടെ സന്ദേശം",
      visual: "💛 🤝 🌟",
      instruction: "Think about why Pip floated over to the cloud.",
      spokenText: "Being kind and inviting a friend makes everyone shine brighter!",
      spokenMl: "കൂട്ടുകാരോട് ദയ കാണിക്കുന്നത് എല്ലാവരെയും സന്തോഷിപ്പിക്കും.",
      tip: "Who can you share a smile with today?",
      activity: {
        question: "What lesson does this story teach us?",
        options: [
          { label: "Kindness helps friends shine", emoji: "💛", correct: true },
          { label: "Stars never sleep", emoji: "🌙", correct: false },
          { label: "Clouds eat apples", emoji: "🍎", correct: false },
        ],
        encouragement: "You are a thoughtful reader! 📖💛",
      },
    },
  },
];

/**
 * Adapts a lesson's visible slides and presentation hints to the student's age
 * and learning preferences.
 */
export function adaptLessonForStudent(lesson: InteractiveLesson, student: StudentProfile | null) {
  const age = student?.age ?? 7;
  const prefs = student?.learning_preferences ?? [];
  const includeChallenge = age >= 7 || prefs.includes("reading") || prefs.includes("interactive");
  const slides = includeChallenge ? [...lesson.slides, lesson.challengeSlide] : lesson.slides;
  const styleHint = prefs.includes("audio")
    ? "🎧 Audio-friendly: tap Read Aloud on each card!"
    : prefs.includes("visual")
      ? "👀 Visual mode: look closely at the picture clues!"
      : prefs.includes("speaking")
        ? "🎤 Speaking tip: say each word out loud slowly!"
        : "🌈 Take your time — every step counts!";
  return { slides, styleHint };
}

export type InteractiveGameKind =
  | "picture-match"
  | "drag-match"
  | "memory-flip"
  | "letter-rec"
  | "word-match"
  | "number-rec"
  | "counting-visual"
  | "listening-quiz"
  | "life-situations";

export type MatchPair = { id: string; left: string; leftEmoji: string; right: string; rightEmoji: string };
export type VisualQuizItem = {
  prompt: string;
  promptMl?: string;
  spokenCue?: string;
  visual: string;
  options: { label: string; emoji: string; correct: boolean }[];
  hint: string;
};

export type InteractiveGame = {
  slug: string;
  kind: InteractiveGameKind;
  category: "Reading" | "Language" | "Mathematics" | "Memory" | "Attention" | "Communication";
  emoji: string;
  title: string;
  description: string;
  difficulty: number;
  pairs?: MatchPair[];
  memoryCards?: { id: string; emoji: string; label: string }[];
  items?: VisualQuizItem[];
};

export const INTERACTIVE_GAMES: InteractiveGame[] = [
  {
    slug: "interactive-picture-matching",
    kind: "picture-match",
    category: "Language",
    emoji: "🖼️",
    title: "Picture Matching",
    description: "Match each friendly word to the picture that fits best.",
    difficulty: 1,
    items: [
      {
        prompt: "Which picture matches the word APPLE?",
        promptMl: "APPLE എന്നാൽ ഏത് ചിത്രമാണ്?",
        visual: "Word: APPLE",
        options: [
          { label: "Apple", emoji: "🍎", correct: true },
          { label: "Train", emoji: "🚂", correct: false },
          { label: "Moon", emoji: "🌙", correct: false },
          { label: "Chair", emoji: "🪑", correct: false },
        ],
        hint: "It is a sweet, crunchy red fruit.",
      },
      {
        prompt: "Which picture matches the word ELEPHANT?",
        promptMl: "ELEPHANT എന്നാൽ ഏത് ചിത്രമാണ്?",
        visual: "Word: ELEPHANT",
        options: [
          { label: "Duck", emoji: "🦆", correct: false },
          { label: "Elephant", emoji: "🐘", correct: true },
          { label: "Banana", emoji: "🍌", correct: false },
          { label: "Bus", emoji: "🚌", correct: false },
        ],
        hint: "Look for the big grey animal with a long trunk!",
      },
      {
        prompt: "Which picture matches the word SUN?",
        promptMl: "SUN എന്നാൽ ഏത് ചിത്രമാണ്?",
        visual: "Word: SUN",
        options: [
          { label: "Rain", emoji: "🌧️", correct: false },
          { label: "Tree", emoji: "🌳", correct: false },
          { label: "Sun", emoji: "☀️", correct: true },
          { label: "Book", emoji: "📖", correct: false },
        ],
        hint: "It shines bright and warm in the daytime sky.",
      },
    ],
  },
  {
    slug: "interactive-drag-drop-matching",
    kind: "drag-match",
    category: "Attention",
    emoji: "🧩",
    title: "Drag & Drop Matching",
    description: "Drag a card onto its partner — or tap two cards to match them easily!",
    difficulty: 1,
    pairs: [
      { id: "p1", left: "Dog", leftEmoji: "🐶", right: "Woof!", rightEmoji: "🦴" },
      { id: "p2", left: "Bee", leftEmoji: "🐝", right: "Honey", rightEmoji: "🍯" },
      { id: "p3", left: "Rain", leftEmoji: "🌧️", right: "Umbrella", rightEmoji: "☂️" },
      { id: "p4", left: "Night", leftEmoji: "🌙", right: "Stars", rightEmoji: "⭐" },
    ],
  },
  {
    slug: "interactive-memory-flip",
    kind: "memory-flip",
    category: "Memory",
    emoji: "🃏",
    title: "Memory Card Flip",
    description: "Flip two cards to find matching pairs at your own calm pace.",
    difficulty: 1,
    memoryCards: [
      { id: "apple", emoji: "🍎", label: "Apple" },
      { id: "butterfly", emoji: "🦋", label: "Butterfly" },
      { id: "star", emoji: "⭐", label: "Star" },
      { id: "rainbow", emoji: "🌈", label: "Rainbow" },
    ],
  },
  {
    slug: "interactive-letter-recognition",
    kind: "letter-rec",
    category: "Reading",
    emoji: "🔠",
    title: "Letter Recognition",
    description: "Find the matching letter and hear its friendly sound.",
    difficulty: 1,
    items: [
      {
        prompt: "Tap the letter that makes the /m/ sound like Moon 🌙",
        visual: "🌙  _oon",
        options: [
          { label: "M", emoji: "Ⓜ️", correct: true },
          { label: "T", emoji: "🇹", correct: false },
          { label: "B", emoji: "🅱️", correct: false },
          { label: "P", emoji: "🅿️", correct: false },
        ],
        hint: "Hum softly: mmmm-Moon!",
      },
      {
        prompt: "Tap the first letter of CAT 🐱",
        visual: "🐱  _at",
        options: [
          { label: "D", emoji: "🇩", correct: false },
          { label: "C", emoji: "🇨", correct: true },
          { label: "R", emoji: "🇷", correct: false },
          { label: "L", emoji: "🇱", correct: false },
        ],
        hint: "C goes kuh-kuh-Cat.",
      },
      {
        prompt: "Tap the first letter of FISH 🐟",
        visual: "🐟  _ish",
        options: [
          { label: "F", emoji: "🇫", correct: true },
          { label: "S", emoji: "🇸", correct: false },
          { label: "G", emoji: "🇬", correct: false },
          { label: "K", emoji: "🇰", correct: false },
        ],
        hint: "Listen for fff-Fish!",
      },
    ],
  },
  {
    slug: "interactive-word-matching",
    kind: "word-match",
    category: "Reading",
    emoji: "📝",
    title: "Word Matching",
    description: "Connect pictures to their English and Malayalam words.",
    difficulty: 1,
    pairs: [
      { id: "w1", left: "Water", leftEmoji: "💧", right: "വെള്ളം", rightEmoji: "🌊" },
      { id: "w2", left: "House", leftEmoji: "🏠", right: "വീട്", rightEmoji: "🏡" },
      { id: "w3", left: "Tree", leftEmoji: "🌳", right: "മരം", rightEmoji: "🍃" },
      { id: "w4", left: "Sun", leftEmoji: "☀️", right: "സൂര്യൻ", rightEmoji: "🌻" },
    ],
  },
  {
    slug: "interactive-number-recognition",
    kind: "number-rec",
    category: "Mathematics",
    emoji: "🔟",
    title: "Number Recognition",
    description: "Match number words and symbols with confidence.",
    difficulty: 1,
    items: [
      {
        prompt: "Which number is SEVEN?",
        promptMl: "ഏഴ് (Seven) ഏത് സംഖ്യയാണ്?",
        visual: "Word: SEVEN",
        options: [
          { label: "5", emoji: "5️⃣", correct: false },
          { label: "7", emoji: "7️⃣", correct: true },
          { label: "9", emoji: "9️⃣", correct: false },
          { label: "4", emoji: "4️⃣", correct: false },
        ],
        hint: "Seven comes right after 6.",
      },
      {
        prompt: "Which number is FOUR?",
        promptMl: "നാല് (Four) ഏത് സംഖ്യയാണ്?",
        visual: "Word: FOUR",
        options: [
          { label: "4", emoji: "4️⃣", correct: true },
          { label: "2", emoji: "2️⃣", correct: false },
          { label: "8", emoji: "8️⃣", correct: false },
          { label: "1", emoji: "1️⃣", correct: false },
        ],
        hint: "Count the legs on a puppy: 1, 2, 3, 4!",
      },
      {
        prompt: "Which number is TEN?",
        promptMl: "പത്ത് (Ten) ഏത് സംഖ്യയാണ്?",
        visual: "🙌 Both hands together",
        options: [
          { label: "6", emoji: "6️⃣", correct: false },
          { label: "8", emoji: "8️⃣", correct: false },
          { label: "10", emoji: "🔟", correct: true },
          { label: "3", emoji: "3️⃣", correct: false },
        ],
        hint: "5 fingers + 5 fingers = 10!",
      },
    ],
  },
  {
    slug: "interactive-counting-exercises",
    kind: "counting-visual",
    category: "Mathematics",
    emoji: "🍓",
    title: "Counting Exercises",
    description: "Count colourful objects slowly and tap the right total.",
    difficulty: 1,
    items: [
      {
        prompt: "Count the strawberries!",
        promptMl: "എത്ര സ്ട്രോബെറി ഉണ്ട്?",
        visual: "🍓 🍓 🍓 🍓",
        options: [
          { label: "3", emoji: "3️⃣", correct: false },
          { label: "4", emoji: "4️⃣", correct: true },
          { label: "5", emoji: "5️⃣", correct: false },
          { label: "2", emoji: "2️⃣", correct: false },
        ],
        hint: "Point to each berry one by one: 1, 2, 3, 4.",
      },
      {
        prompt: "Count the butterflies!",
        promptMl: "എത്ര ചിത്രശലഭങ്ങൾ ഉണ്ട്?",
        visual: "🦋 🦋 🦋 🦋 🦋 🦋",
        options: [
          { label: "6", emoji: "6️⃣", correct: true },
          { label: "4", emoji: "4️⃣", correct: false },
          { label: "7", emoji: "7️⃣", correct: false },
          { label: "5", emoji: "5️⃣", correct: false },
        ],
        hint: "3 on top and 3 more makes 6!",
      },
      {
        prompt: "Count the balloons!",
        promptMl: "എത്ര ബലൂണുകൾ ഉണ്ട്?",
        visual: "🎈 🎈 🎈",
        options: [
          { label: "1", emoji: "1️⃣", correct: false },
          { label: "3", emoji: "3️⃣", correct: true },
          { label: "5", emoji: "5️⃣", correct: false },
          { label: "6", emoji: "6️⃣", correct: false },
        ],
        hint: "Count slowly: one, two, three!",
      },
    ],
  },
  {
    slug: "interactive-listening-activity",
    kind: "listening-quiz",
    category: "Communication",
    emoji: "🎧",
    title: "Listening Activity",
    description: "Listen to Lumi's clue (or read the caption) and choose the matching item.",
    difficulty: 1,
    items: [
      {
        prompt: "Tap Play Sound and listen closely!",
        spokenCue: "Find the yellow fruit that monkeys love to eat: Banana!",
        visual: "🎧 Audio Clue",
        options: [
          { label: "Banana", emoji: "🍌", correct: true },
          { label: "Apple", emoji: "🍎", correct: false },
          { label: "Car", emoji: "🚗", correct: false },
          { label: "Hat", emoji: "👒", correct: false },
        ],
        hint: "Caption helper: It is a yellow fruit — Banana!",
      },
      {
        prompt: "Tap Play Sound and listen to the weather clue!",
        spokenCue: "Water drops are falling from the grey clouds. Tap Rain!",
        visual: "🎧 Audio Clue",
        options: [
          { label: "Sun", emoji: "☀️", correct: false },
          { label: "Rain", emoji: "🌧️", correct: true },
          { label: "Cake", emoji: "🍰", correct: false },
          { label: "Book", emoji: "📖", correct: false },
        ],
        hint: "Caption helper: Water falling from clouds is Rain!",
      },
      {
        prompt: "Tap Play Sound and find the musical instrument!",
        spokenCue: "We strum strings to play happy music on a Guitar!",
        visual: "🎧 Audio Clue",
        options: [
          { label: "Guitar", emoji: "🎸", correct: true },
          { label: "Spoon", emoji: "🥄", correct: false },
          { label: "Clock", emoji: "⏰", correct: false },
          { label: "Flower", emoji: "🌸", correct: false },
        ],
        hint: "Caption helper: An instrument with strings is a Guitar!",
      },
    ],
  },
  {
    slug: "interactive-everyday-situations",
    kind: "life-situations",
    category: "Communication",
    emoji: "🤝",
    title: "Everyday Situations",
    description: "Practise calm, safe choices for real-life moments at home and school.",
    difficulty: 1,
    items: [
      {
        prompt: "The classroom feels too noisy for your ears. What can you do?",
        promptMl: "ക്ലാസ്സിൽ ശബ്ദം കൂടുതലാണെങ്കിൽ എന്ത് ചെയ്യാം?",
        visual: "🎧 😌 🌸",
        options: [
          { label: "Ask for headphones or a quiet corner", emoji: "🎧", correct: true },
          { label: "Shout louder", emoji: "📢", correct: false },
          { label: "Run out the door", emoji: "🚪", correct: false },
        ],
        hint: "Using headphones or taking a calm break helps your ears feel safe.",
      },
      {
        prompt: "A friend drops their crayons on the floor. How can you help?",
        promptMl: "കൂട്ടുകാരന്റെ ക്രയോൺസ് താഴെ വീണാൽ എന്ത് ചെയ്യും?",
        visual: "🖍️ 🤝 💛",
        options: [
          { label: "Help pick them up kindly", emoji: "🤝", correct: true },
          { label: "Step on them", emoji: "👟", correct: false },
          { label: "Laugh", emoji: "😆", correct: false },
        ],
        hint: "Helping a friend makes both of you feel proud!",
      },
      {
        prompt: "You want to cross the street with your parent. What comes first?",
        promptMl: "റോഡ് മുറിച്ചുകടക്കുമ്പോൾ ആദ്യം എന്ത് ചെയ്യണം?",
        visual: "🛑 👫 👀",
        options: [
          { label: "Stop, hold hand & look both ways", emoji: "🛑", correct: true },
          { label: "Run ahead alone", emoji: "🏃", correct: false },
          { label: "Close eyes", emoji: "🙈", correct: false },
        ],
        hint: "Always stop and hold a grown-up's hand first.",
      },
    ],
  },
];


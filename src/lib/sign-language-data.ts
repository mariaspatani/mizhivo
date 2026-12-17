export type IslAlphabetItem = {
  letter: string;
  word: string;
  wordMl: string;
  emoji: string;
  handEmoji: string;
  instruction: string;
  fingerCues: string;
  cameraSupported: boolean;
};

export const ISL_ALPHABET: IslAlphabetItem[] = [
  { letter: "A", word: "Apple", wordMl: "ആപ്പിൾ", emoji: "🍎", handEmoji: "✊", instruction: "Make a gentle closed fist with your thumb resting along the side.", fingerCues: "All 4 fingers curled down; thumb alongside index finger.", cameraSupported: true },
  { letter: "B", word: "Ball", wordMl: "പന്ത്", emoji: "⚽", handEmoji: "🖐️", instruction: "Hold 4 fingers straight up together, thumb tucked across your palm.", fingerCues: "Index, middle, ring, pinky straight up; thumb tucked in.", cameraSupported: true },
  { letter: "C", word: "Cat", wordMl: "പൂച്ച", emoji: "🐱", handEmoji: "🤏", instruction: "Curve your fingers and thumb into a half-circle C shape.", fingerCues: "All fingers gently curved like the letter C.", cameraSupported: true },
  { letter: "D", word: "Dog", wordMl: "നായ", emoji: "🐶", handEmoji: "☝️", instruction: "Point your index finger straight up while your thumb touches the middle finger.", fingerCues: "Index up; middle, ring, pinky curled to thumb.", cameraSupported: true },
  { letter: "E", word: "Elephant", wordMl: "ആന", emoji: "🐘", handEmoji: "✊", instruction: "Bend all fingers gently toward your palm with thumb tucked underneath.", fingerCues: "Fingertips bent toward palm.", cameraSupported: false },
  { letter: "F", word: "Fish", wordMl: "മീൻ", emoji: "🐟", handEmoji: "👌", instruction: "Touch thumb and index fingertip into a circle; keep 3 fingers up.", fingerCues: "Thumb + index pinch; middle, ring, pinky extended.", cameraSupported: true },
  { letter: "G", word: "Grapes", wordMl: "മുന്തിരി", emoji: "🍇", handEmoji: "👉", instruction: "Point index finger sideways with thumb parallel.", fingerCues: "Two-hand or side-pointing G shape in ISL.", cameraSupported: false },
  { letter: "H", word: "House", wordMl: "വീട്", emoji: "🏠", handEmoji: "🫲", instruction: "Hold flat palm horizontally and tap gently across in ISL.", fingerCues: "Flat hand horizontal.", cameraSupported: false },
  { letter: "I", word: "Ice", wordMl: "ഐസ്", emoji: "🧊", handEmoji: "🤙", instruction: "Hold only your little pinky finger straight up.", fingerCues: "Pinky extended up; other 3 fingers curled.", cameraSupported: true },
  { letter: "J", word: "Jug", wordMl: "ജഗ്", emoji: "🫗", handEmoji: "🤙", instruction: "Start with pinky up and trace a gentle J curve in the air.", fingerCues: "Pinky traces a J curve.", cameraSupported: false },
  { letter: "K", word: "Kite", wordMl: "പട്ടം", emoji: "🪁", handEmoji: "✌️", instruction: "Hold index and middle fingers up with thumb tucked between them.", fingerCues: "Index + middle extended with thumb in middle.", cameraSupported: false },
  { letter: "L", word: "Lion", wordMl: "സിംഹം", emoji: "🦁", handEmoji: "🤟", instruction: "Stretch your index finger up and thumb out to make an L shape.", fingerCues: "Index up + thumb out at 90 degrees; 3 fingers curled.", cameraSupported: true },
  { letter: "M", word: "Moon", wordMl: "ചന്ദ്രൻ", emoji: "🌙", handEmoji: "🤟", instruction: "Place three fingers gently over your palm in ISL.", fingerCues: "Three fingers extended downward/across.", cameraSupported: false },
  { letter: "N", word: "Nest", wordMl: "കൂട്", emoji: "🪺", handEmoji: "✌️", instruction: "Place two fingers gently over your palm in ISL.", fingerCues: "Two fingers extended downward/across.", cameraSupported: false },
  { letter: "O", word: "Orange", wordMl: "ഓറഞ്ച്", emoji: "🍊", handEmoji: "👌", instruction: "Curl all fingertips to meet your thumb in a round O circle.", fingerCues: "Index & thumb tips touch in O shape; fingers curved.", cameraSupported: true },
  { letter: "P", word: "Parrot", wordMl: "തത്ത", emoji: "🦜", handEmoji: "👇", instruction: "Point index & middle fingers slightly downward with thumb.", fingerCues: "Thumb & index form P loop.", cameraSupported: false },
  { letter: "Q", word: "Queen", wordMl: "റാണി", emoji: "👑", handEmoji: "🤏", instruction: "Form a gentle hook with thumb and index finger.", fingerCues: "Thumb & index hooked.", cameraSupported: false },
  { letter: "R", word: "Rainbow", wordMl: "മഴവില്ല്", emoji: "🌈", handEmoji: "🤞", instruction: "Cross your middle finger gently over your index finger.", fingerCues: "Index & middle crossed.", cameraSupported: false },
  { letter: "S", word: "Sun", wordMl: "സൂര്യൻ", emoji: "☀️", handEmoji: "✊", instruction: "Close your fingers into a fist with your thumb across the front.", fingerCues: "Closed fist, thumb across fingers.", cameraSupported: false },
  { letter: "T", word: "Tree", wordMl: "മരം", emoji: "🌳", handEmoji: "✊", instruction: "Tuck your thumb gently between index and middle fingers.", fingerCues: "Fist with thumb between index & middle.", cameraSupported: false },
  { letter: "U", word: "Umbrella", wordMl: "കുട", emoji: "☂️", handEmoji: "✌️", instruction: "Hold index and middle fingers straight up close together.", fingerCues: "Index + middle extended up together.", cameraSupported: true },
  { letter: "V", word: "Van", wordMl: "വാൻ", emoji: "🚐", handEmoji: "✌️", instruction: "Hold index and middle fingers up spread apart in a V!", fingerCues: "Index + middle up and spread apart.", cameraSupported: true },
  { letter: "W", word: "Water", wordMl: "വെള്ളം", emoji: "💧", handEmoji: "🤟", instruction: "Hold index, middle, and ring fingers straight up!", fingerCues: "3 middle fingers extended up; pinky + thumb curled.", cameraSupported: true },
  { letter: "X", word: "Xylophone", wordMl: "സൈലോഫോൺ", emoji: "🎶", handEmoji: "☝️", instruction: "Bend your index finger slightly like a friendly hook.", fingerCues: "Curved index hook.", cameraSupported: false },
  { letter: "Y", word: "Yak", wordMl: "യാക്ക്", emoji: "🐃", handEmoji: "🤙", instruction: "Stretch your thumb and pinky out while keeping 3 middle fingers curled.", fingerCues: "Thumb + pinky extended; index/middle/ring curled.", cameraSupported: true },
  { letter: "Z", word: "Zebra", wordMl: "വരയൻകുതിര", emoji: "🦓", handEmoji: "☝️", instruction: "Point your index finger and draw a gentle Z in the air.", fingerCues: "Index finger traces Z.", cameraSupported: false },
];

export const ISL_VOCABULARY = [
  { word: "Hello", ml: "ഹലോ", emoji: "👋", category: "Greetings", howTo: "Raise your open hand near your forehead or cheek and wave gently forward." },
  { word: "Thank You", ml: "നന്ദി", emoji: "🙏", category: "Kind Words", howTo: "Touch your fingertips near your chin and move your hand smoothly forward." },
  { word: "Please", ml: "ദയവായി", emoji: "💛", category: "Kind Words", howTo: "Place your flat hand on your chest and make a gentle circle." },
  { word: "Sorry", ml: "ക്ഷമിക്കണം", emoji: "🤝", category: "Kind Words", howTo: "Make a gentle fist and rub a small circle over your heart." },
  { word: "Water", ml: "വെള്ളം", emoji: "💧", category: "Everyday", howTo: "Form the W shape (3 fingers) and tap lightly near your chin." },
  { word: "Food", ml: "ഭക്ഷണം", emoji: "🍽️", category: "Everyday", howTo: "Bring bunched fingertips gently toward your mouth twice." },
  { word: "Family", ml: "കുടുംബം", emoji: "👨‍👩‍👧", category: "People", howTo: "Make an F/circle shape with both hands and bring them together in a circle." },
  { word: "Help", ml: "സഹായം", emoji: "🆘", category: "Everyday", howTo: "Rest a thumbs-up fist on your open palm and lift both hands upward." },
  { word: "Happy", ml: "സന്തോഷം", emoji: "😊", category: "Feelings", howTo: "Brush both flat palms gently upward on your chest with a smile." },
  { word: "School", ml: "സ്കൂൾ", emoji: "🏫", category: "Places", howTo: "Clap your flat hands together twice calmly." },
];

export const ISL_NUMBERS = [
  { num: "1", emoji: "1️⃣", handEmoji: "☝️", howTo: "Hold up your index finger straight.", howToMl: "ചൂണ്ടുവിരൽ നേരെ ഉയർത്തുക." },
  { num: "2", emoji: "2️⃣", handEmoji: "✌️", howTo: "Hold up index and middle fingers.", howToMl: "ചൂണ്ടുവിരലും നടുവിരലും ഉയർത്തുക." },
  { num: "3", emoji: "3️⃣", handEmoji: "🤟", howTo: "Hold up thumb, index, and middle fingers.", howToMl: "തള്ളവിരലും ചൂണ്ടുവിരലും നടുവിരലും ഉയർത്തുക." },
  { num: "4", emoji: "4️⃣", handEmoji: "🖖", howTo: "Hold up 4 fingers with thumb tucked in.", howToMl: "തള്ളവിരൽ മടക്കി 4 വിരലുകൾ ഉയർത്തുക." },
  { num: "5", emoji: "5️⃣", handEmoji: "🖐️", howTo: "Open all 5 fingers wide!", howToMl: "5 വിരലുകളും വിടർത്തി കാണിക്കുക." },
  { num: "6", emoji: "6️⃣", handEmoji: "🤙", howTo: "Touch pinky and thumb, 3 fingers up.", howToMl: "ചെറുവിരലും തള്ളവിരലും തൊട്ട് 3 വിരലുകൾ ഉയർത്തുക." },
  { num: "7", emoji: "7️⃣", handEmoji: "🤏", howTo: "Touch ring finger and thumb.", howToMl: "മോതിരവിരലും തള്ളവിരലും തൊടുക." },
  { num: "8", emoji: "8️⃣", handEmoji: "👌", howTo: "Touch middle finger and thumb.", howToMl: "നടുവിരലും തള്ളവിരലും തൊടുക." },
  { num: "9", emoji: "9️⃣", handEmoji: "👌", howTo: "Touch index finger and thumb (like F).", howToMl: "ചൂണ്ടുവിരലും തള്ളവിരലും ചേർത്ത് വൃത്തമാക്കുക." },
  { num: "10", emoji: "🔟", handEmoji: "👍", howTo: "Make a thumbs-up and give a gentle shake.", howToMl: "തള്ളവിരൽ ഉയർത്തി പതുക്കെ കുലുക്കുക." },
  { num: "11", emoji: "1️⃣1️⃣", handEmoji: "☝️", howTo: "Show closed fist, then flick index finger up twice.", howToMl: "മുഷ്ടി ചുരുട്ടി ചൂണ്ടുവിരൽ രണ്ട് തവണ ഉയർത്തുക." },
  { num: "12", emoji: "1️⃣2️⃣", handEmoji: "✌️", howTo: "Show closed fist, then flick 2 fingers up twice.", howToMl: "മുഷ്ടി ചുരുട്ടി 2 വിരലുകൾ രണ്ട് തവണ ഉയർത്തുക." },
  { num: "13", emoji: "1️⃣3️⃣", handEmoji: "🤟", howTo: "Hold 3 fingers up and bend gently twice.", howToMl: "3 വിരലുകൾ ഉയർത്തി പതുക്കെ വളയ്ക്കുക." },
  { num: "14", emoji: "1️⃣4️⃣", handEmoji: "🖖", howTo: "Hold 4 fingers up with thumb tucked and bend twice.", howToMl: "4 വിരലുകൾ ഉയർത്തി പതുക്കെ മടക്കുക." },
  { num: "15", emoji: "1️⃣5️⃣", handEmoji: "🖐️", howTo: "Open all 5 fingers and bend gently toward palm.", howToMl: "5 വിരലുകളും വിടർത്തി പതുക്കെ ഉള്ളിലേക്ക് മടക്കുക." },
  { num: "16", emoji: "1️⃣6️⃣", handEmoji: "🤙", howTo: "Show 10 (thumb) then 6 (pinky + thumb).", howToMl: "10 കാണിച്ച ശേഷം 6-ന്റെ ആകൃതി കാണിക്കുക." },
  { num: "17", emoji: "1️⃣7️⃣", handEmoji: "🤏", howTo: "Show 10 then touch ring finger and thumb.", howToMl: "10 കാണിച്ച ശേഷം മോതിരവിരലും തള്ളവിരലും തൊടുക." },
  { num: "18", emoji: "1️⃣8️⃣", handEmoji: "👌", howTo: "Show 10 then touch middle finger and thumb.", howToMl: "10 കാണിച്ച ശേഷം നടുവിരലും തള്ളവിരലും തൊടുക." },
  { num: "19", emoji: "1️⃣9️⃣", handEmoji: "👌", howTo: "Show 10 then touch index finger and thumb.", howToMl: "10 കാണിച്ച ശേഷം ചൂണ്ടുവിരലും തള്ളവിരലും തൊടുക." },
  { num: "20", emoji: "2️⃣0️⃣", handEmoji: "🤏", howTo: "Open and close thumb and index finger twice like a beak.", howToMl: "തള്ളവിരലും ചൂണ്ടുവിരലും രണ്ട് തവണ തുറന്നടയ്ക്കുക." },
];

export const ISL_QUIZ_ITEMS = [
  {
    prompt: "Which hand shape matches the ISL letter L?",
    emoji: "🤟",
    options: ["Index up + Thumb out (L)", "Closed fist", "Pinky only"],
    answer: 0,
    explanation: "L looks just like a capital L with your index finger and thumb!",
  },
  {
    prompt: "Which hand shape matches the ISL letter I?",
    emoji: "🤙",
    options: ["All 5 fingers open", "Little pinky finger up", "Three fingers up"],
    answer: 1,
    explanation: "In ISL/fingerspelling, the pinky finger stands straight up for I!",
  },
  {
    prompt: "How do you sign 'Thank You' politely?",
    emoji: "🙏",
    options: ["Fingertips from chin forward", "Wave both feet", "Hide hands"],
    answer: 0,
    explanation: "Moving fingertips gently forward from your chin signs 'Thank You'!",
  },
  {
    prompt: "Which hand shape matches the ISL letter V?",
    emoji: "✌️",
    options: ["Index & middle spread in V", "Closed fist", "Thumb down"],
    answer: 0,
    explanation: "Two fingers spread apart make the V shape!",
  },
];


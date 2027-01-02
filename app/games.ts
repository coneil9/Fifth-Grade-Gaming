export type Section =
  | "Live & Connected"
  | "Quick Play"
  | "Review Games"
  | "Word Games"
  | "Math Games"
  | "December Games";

export type GameMeta = {
  id: string;
  name: string;
  tagline: string;
  section: Section;
  icon: string;
  playerCount: string;
  connected: boolean; // true = students join on iPads
};

export const GAMES: GameMeta[] = [
  // ─── Live & Connected (iPad-ready) ───
  {
    id: "kahoot",
    name: "Classroom Quiz (Kahoot-style)",
    tagline: "Timed multiple choice. Students buzz in on iPads. Live leaderboard.",
    section: "Live & Connected",
    icon: "📱",
    playerCount: "Students on iPads",
    connected: true,
  },
  {
    id: "four-corners",
    name: "Four Corners",
    tagline: "A, B, C, or D. Students tap or walk to their corner.",
    section: "Live & Connected",
    icon: "🏃",
    playerCount: "Whole class",
    connected: true,
  },
  {
    id: "beat-the-clock",
    name: "Beat the Clock",
    tagline: "60-second rapid-fire. Students race on their iPads.",
    section: "Live & Connected",
    icon: "⏱️",
    playerCount: "Whole class or solo",
    connected: true,
  },
  {
    id: "snowball",
    name: "Snowball Tug-of-War",
    tagline: "Penguins vs. Polar Bears. Students join a team on their iPad.",
    section: "Live & Connected",
    icon: "☃️",
    playerCount: "2 teams",
    connected: true,
  },

  // ─── Quick Play (projector) ───
  {
    id: "spinner",
    name: "Spinner Wheel",
    tagline: "Spin to pick a random review question.",
    section: "Quick Play",
    icon: "🎡",
    playerCount: "Whole class",
    connected: false,
  },
  {
    id: "guess-word",
    name: "Guess the Word",
    tagline: "Wordle-style — 6 tries to guess the mystery word.",
    section: "Quick Play",
    icon: "🔤",
    playerCount: "Whole class",
    connected: false,
  },

  // ─── Review Games ───
  {
    id: "quiz-show",
    name: "Quiz Show",
    tagline: "Jeopardy-style — 5 categories, 3 point values.",
    section: "Review Games",
    icon: "📺",
    playerCount: "2 teams",
    connected: false,
  },
  {
    id: "grudge-ball",
    name: "Grudge Ball",
    tagline: "Answer right, erase a rival team's X.",
    section: "Review Games",
    icon: "🎯",
    playerCount: "3-4 teams",
    connected: false,
  },
  {
    id: "mystery",
    name: "Who Am I? / Mystery",
    tagline: "Clues drop one at a time — points fall with each reveal.",
    section: "Review Games",
    icon: "🔍",
    playerCount: "Teams",
    connected: false,
  },
  {
    id: "sorting",
    name: "Sorting Game",
    tagline: "Tap each item into the right category.",
    section: "Review Games",
    icon: "📦",
    playerCount: "Whole class",
    connected: false,
  },
  {
    id: "escape-room",
    name: "Escape Room",
    tagline: "4 locks. Right answers unlock the code.",
    section: "Review Games",
    icon: "🔐",
    playerCount: "Whole class or teams",
    connected: false,
  },
  {
    id: "timeline",
    name: "Timeline Challenge",
    tagline: "Drag events into the right historical order.",
    section: "Review Games",
    icon: "📅",
    playerCount: "Teams",
    connected: false,
  },

  // ─── Word Games ───
  {
    id: "bingo",
    name: "Bingo",
    tagline: "Caller screen plus printable 5×5 cards.",
    section: "Word Games",
    icon: "🎱",
    playerCount: "Whole class",
    connected: false,
  },
  {
    id: "matching",
    name: "Matching Game",
    tagline: "Flip cards, find the word + meaning pairs.",
    section: "Word Games",
    icon: "🃏",
    playerCount: "Whole class",
    connected: false,
  },
  {
    id: "spelling-bee",
    name: "Spelling Bee",
    tagline: "Hear the word, see a sentence, reveal the spelling.",
    section: "Word Games",
    icon: "🐝",
    playerCount: "Whole class",
    connected: false,
  },
  {
    id: "label-it",
    name: "Label It",
    tagline: "Diagrams to label — parts of a plant, a cell, a map.",
    section: "Word Games",
    icon: "🏷️",
    playerCount: "Whole class",
    connected: false,
  },

  // ─── Math Games ───
  {
    id: "classroom-store",
    name: "Classroom Store",
    tagline: "Budget, shopping list, make change. Real-feel money math.",
    section: "Math Games",
    icon: "🛒",
    playerCount: "Whole class or teams",
    connected: false,
  },
];

export const SECTIONS: Section[] = [
  "Live & Connected",
  "Quick Play",
  "Review Games",
  "Word Games",
  "Math Games",
  "December Games",
];

/* ───────────── Question packs (variants) ───────────── */

export type QA = { q: string; a: string };
export type MCQ = { q: string; choices: string[]; correctIndex: number };
export type Clue = { answer: string; clues: string[] };
export type Pair = { word: string; match: string };
export type Category = { name: string; items: string[] };

export type Pack<T> = { name: string; items: T[] };

/* ── Spinner / Beat the Clock / Grudge Ball use QA ── */

export const QA_PACKS: Record<string, Pack<QA>[]> = {
  spinner: [
    {
      name: "5th Grade Mixed Review",
      items: [
        { q: "What is 7 × 8?", a: "56" },
        { q: "Name three states of matter.", a: "Solid, liquid, gas" },
        { q: "What is the capital of Texas?", a: "Austin" },
        { q: "What is 144 ÷ 12?", a: "12" },
        { q: "Who was the first U.S. president?", a: "George Washington" },
        { q: "What is a noun?", a: "A person, place, or thing" },
        { q: "What are the 3 branches of U.S. government?", a: "Legislative, Executive, Judicial" },
        { q: "What gas do we breathe out?", a: "Carbon dioxide" },
        { q: "Spell 'beautiful.'", a: "B-E-A-U-T-I-F-U-L" },
        { q: "What is 1/2 + 1/4?", a: "3/4" },
        { q: "What planet is closest to the sun?", a: "Mercury" },
        { q: "A synonym for 'happy' is…?", a: "Joyful, glad, cheerful" },
      ],
    },
    {
      name: "Math Facts",
      items: [
        { q: "9 × 7", a: "63" },
        { q: "8 × 6", a: "48" },
        { q: "12 × 11", a: "132" },
        { q: "81 ÷ 9", a: "9" },
        { q: "144 ÷ 12", a: "12" },
        { q: "7 × 9", a: "63" },
        { q: "3/4 + 1/4", a: "1" },
        { q: "1/2 of 24", a: "12" },
        { q: "25% of 80", a: "20" },
        { q: "What is a prime number?", a: "A number only divisible by 1 and itself" },
        { q: "Perimeter of a square with side 5", a: "20" },
        { q: "Area of a rectangle 6 × 4", a: "24" },
      ],
    },
    {
      name: "Science",
      items: [
        { q: "What force pulls objects down?", a: "Gravity" },
        { q: "Name a solid, liquid, and gas.", a: "Ice, water, steam (or any example)" },
        { q: "What is photosynthesis?", a: "How plants make food from sunlight" },
        { q: "What are the four seasons?", a: "Spring, summer, fall, winter" },
        { q: "What organ pumps blood?", a: "The heart" },
        { q: "Name the 8 planets in order.", a: "Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune" },
        { q: "What is evaporation?", a: "Liquid water turning into vapor" },
        { q: "What is the Earth's main source of energy?", a: "The sun" },
        { q: "Name the parts of a plant.", a: "Roots, stem, leaves, flowers" },
        { q: "What is an herbivore?", a: "An animal that only eats plants" },
      ],
    },
    {
      name: "ELA / Grammar",
      items: [
        { q: "What is a verb?", a: "An action word" },
        { q: "What is a noun?", a: "A person, place, thing, or idea" },
        { q: "What is an adjective?", a: "A word that describes a noun" },
        { q: "What is a synonym?", a: "A word with the same meaning" },
        { q: "What is an antonym?", a: "A word with the opposite meaning" },
        { q: "What is a simile?", a: "A comparison using 'like' or 'as'" },
        { q: "What is a metaphor?", a: "A comparison without 'like' or 'as'" },
        { q: "What is alliteration?", a: "Repeating beginning sounds" },
        { q: "Name 4 types of sentences.", a: "Declarative, interrogative, imperative, exclamatory" },
        { q: "What does a prepositional phrase start with?", a: "A preposition" },
      ],
    },
    {
      name: "Social Studies",
      items: [
        { q: "What year was the Declaration of Independence signed?", a: "1776" },
        { q: "Who was the 16th U.S. president?", a: "Abraham Lincoln" },
        { q: "Name the 3 branches of government.", a: "Legislative, Executive, Judicial" },
        { q: "What are the first 10 amendments called?", a: "The Bill of Rights" },
        { q: "What is a democracy?", a: "A government where the people vote" },
        { q: "What ocean is to the east of the U.S.?", a: "Atlantic" },
        { q: "What ocean is to the west of the U.S.?", a: "Pacific" },
        { q: "Name 3 of the 13 original colonies.", a: "Virginia, Massachusetts, New York, etc." },
        { q: "What is the capital of the United States?", a: "Washington, D.C." },
        { q: "Who wrote the Declaration of Independence?", a: "Thomas Jefferson" },
      ],
    },
  ],
  beatTheClock: [
    {
      name: "Multiplication (1-12)",
      items: [
        { q: "6 × 7", a: "42" }, { q: "9 × 8", a: "72" }, { q: "12 × 12", a: "144" },
        { q: "7 × 7", a: "49" }, { q: "11 × 11", a: "121" }, { q: "8 × 8", a: "64" },
        { q: "9 × 6", a: "54" }, { q: "3 × 15", a: "45" }, { q: "12 × 6", a: "72" },
        { q: "7 × 9", a: "63" }, { q: "6 × 8", a: "48" }, { q: "11 × 7", a: "77" },
        { q: "9 × 9", a: "81" }, { q: "12 × 8", a: "96" }, { q: "7 × 8", a: "56" },
        { q: "6 × 6", a: "36" }, { q: "11 × 9", a: "99" }, { q: "8 × 7", a: "56" },
        { q: "12 × 7", a: "84" }, { q: "9 × 11", a: "99" },
      ],
    },
    {
      name: "Division Facts",
      items: [
        { q: "81 ÷ 9", a: "9" }, { q: "56 ÷ 8", a: "7" }, { q: "72 ÷ 9", a: "8" },
        { q: "48 ÷ 6", a: "8" }, { q: "84 ÷ 7", a: "12" }, { q: "144 ÷ 12", a: "12" },
        { q: "63 ÷ 7", a: "9" }, { q: "54 ÷ 6", a: "9" }, { q: "121 ÷ 11", a: "11" },
        { q: "64 ÷ 8", a: "8" }, { q: "132 ÷ 12", a: "11" }, { q: "45 ÷ 9", a: "5" },
        { q: "36 ÷ 6", a: "6" }, { q: "28 ÷ 7", a: "4" }, { q: "99 ÷ 11", a: "9" },
      ],
    },
    {
      name: "Addition & Subtraction to 100",
      items: [
        { q: "45 + 67", a: "112" }, { q: "100 - 38", a: "62" }, { q: "13 + 28", a: "41" },
        { q: "99 - 47", a: "52" }, { q: "56 + 36", a: "92" }, { q: "80 - 27", a: "53" },
        { q: "47 + 29", a: "76" }, { q: "95 - 56", a: "39" }, { q: "72 - 48", a: "24" },
        { q: "28 + 55", a: "83" }, { q: "63 + 18", a: "81" }, { q: "74 - 38", a: "36" },
      ],
    },
    {
      name: "Vocabulary Quick-Fire",
      items: [
        { q: "Synonym of 'big'", a: "Large, huge, enormous" },
        { q: "Antonym of 'hot'", a: "Cold" },
        { q: "Noun or verb? 'running'", a: "Verb" },
        { q: "Plural of 'mouse'", a: "Mice" },
        { q: "Plural of 'goose'", a: "Geese" },
        { q: "Past tense of 'run'", a: "Ran" },
        { q: "Past tense of 'eat'", a: "Ate" },
        { q: "Synonym of 'fast'", a: "Quick, speedy" },
        { q: "Antonym of 'happy'", a: "Sad" },
        { q: "Compound word example", a: "Sunshine, rainbow, etc." },
      ],
    },
  ],
  grudgeBall: [
    {
      name: "Mixed Review",
      items: [
        { q: "12 × 11", a: "132" },
        { q: "States of matter?", a: "Solid, liquid, gas" },
        { q: "Who wrote the Declaration of Independence?", a: "Thomas Jefferson" },
        { q: "Plural of 'mouse'?", a: "Mice" },
        { q: "7/8 as a decimal", a: "0.875" },
        { q: "Name the 5 Great Lakes.", a: "Superior, Michigan, Huron, Erie, Ontario" },
        { q: "15% of 200", a: "30" },
        { q: "Area of a rectangle 6 × 9", a: "54" },
        { q: "Spell 'necessary.'", a: "N-E-C-E-S-S-A-R-Y" },
        { q: "What is photosynthesis?", a: "Plants making food from sunlight" },
        { q: "Capital of California", a: "Sacramento" },
        { q: "Metaphor or simile: 'She's a shining star'", a: "Metaphor" },
      ],
    },
    {
      name: "Math Review",
      items: [
        { q: "3/4 + 1/4", a: "1" },
        { q: "0.5 as a fraction", a: "1/2" },
        { q: "Prime number between 20 and 30", a: "23 or 29" },
        { q: "Area of a 7×8 rectangle", a: "56" },
        { q: "Perimeter of a square, side 9", a: "36" },
        { q: "250 ÷ 5", a: "50" },
        { q: "What is 10%?", a: "10 out of 100, or 1/10" },
        { q: "Round 3.67 to the tenth", a: "3.7" },
        { q: "Angles in a triangle sum to…?", a: "180°" },
        { q: "2³", a: "8" },
      ],
    },
    {
      name: "Science Review",
      items: [
        { q: "What is a food chain?", a: "Order of who eats whom" },
        { q: "Name a solid, liquid, gas.", a: "Ice, water, steam" },
        { q: "What force pulls down?", a: "Gravity" },
        { q: "What is condensation?", a: "Vapor turning to liquid" },
        { q: "Largest planet", a: "Jupiter" },
        { q: "Our galaxy", a: "Milky Way" },
        { q: "Produces oxygen", a: "Plants" },
        { q: "What's an ecosystem?", a: "Living things + environment interacting" },
        { q: "What's a herbivore eat?", a: "Only plants" },
        { q: "Stages of the water cycle", a: "Evaporation, condensation, precipitation, collection" },
      ],
    },
  ],
};

/* ── Multiple choice packs (Four Corners, Kahoot, Snowball) ── */

export const MCQ_PACKS: Record<string, Pack<MCQ>[]> = {
  fourCorners: [
    {
      name: "5th Grade Mixed",
      items: [
        { q: "Which of these is a prime number?", choices: ["9", "11", "15", "21"], correctIndex: 1 },
        { q: "Water turning to vapor is…", choices: ["Condensation", "Precipitation", "Evaporation", "Collection"], correctIndex: 2 },
        { q: "Which word is a verb?", choices: ["Quickly", "Jump", "Happy", "Dog"], correctIndex: 1 },
        { q: "3/4 as a decimal", choices: ["0.34", "0.75", "0.43", "0.075"], correctIndex: 1 },
        { q: "Who wrote 'Charlotte's Web'?", choices: ["E.B. White", "Roald Dahl", "Dr. Seuss", "J.K. Rowling"], correctIndex: 0 },
        { q: "Largest planet?", choices: ["Earth", "Mars", "Jupiter", "Saturn"], correctIndex: 2 },
        { q: "Perimeter of a square, side 6", choices: ["12", "24", "36", "18"], correctIndex: 1 },
        { q: "Egypt is on which continent?", choices: ["Asia", "Europe", "Africa", "South America"], correctIndex: 2 },
      ],
    },
    {
      name: "Math",
      items: [
        { q: "12 × 8", choices: ["84", "96", "108", "88"], correctIndex: 1 },
        { q: "1/2 + 1/3", choices: ["2/5", "5/6", "1/5", "2/6"], correctIndex: 1 },
        { q: "Area of a triangle (b=4, h=6)", choices: ["24", "10", "12", "20"], correctIndex: 2 },
        { q: "Round 7.86 to nearest tenth", choices: ["7.8", "7.9", "8.0", "7.86"], correctIndex: 1 },
        { q: "Which is a prime?", choices: ["9", "15", "17", "21"], correctIndex: 2 },
        { q: "0.4 as a fraction", choices: ["1/4", "4/100", "2/5", "4/5"], correctIndex: 2 },
        { q: "Angles of a triangle sum to…", choices: ["90°", "180°", "270°", "360°"], correctIndex: 1 },
        { q: "250 ÷ 5", choices: ["50", "55", "40", "45"], correctIndex: 0 },
      ],
    },
    {
      name: "Science",
      items: [
        { q: "Which planet is red?", choices: ["Venus", "Mars", "Jupiter", "Saturn"], correctIndex: 1 },
        { q: "H₂O is…", choices: ["Oxygen", "Hydrogen", "Water", "Salt"], correctIndex: 2 },
        { q: "Which is NOT a mammal?", choices: ["Whale", "Bat", "Shark", "Dog"], correctIndex: 2 },
        { q: "Which is a decomposer?", choices: ["Oak tree", "Mushroom", "Deer", "Hawk"], correctIndex: 1 },
        { q: "Earth's main energy source", choices: ["The moon", "The sun", "The wind", "Volcanoes"], correctIndex: 1 },
        { q: "Freezing point of water", choices: ["0°C", "32°C", "100°C", "-10°C"], correctIndex: 0 },
        { q: "Which is a fossil fuel?", choices: ["Wind", "Solar", "Coal", "Water"], correctIndex: 2 },
        { q: "How many legs does an insect have?", choices: ["4", "6", "8", "10"], correctIndex: 1 },
      ],
    },
    {
      name: "ELA",
      items: [
        { q: "Which is a noun?", choices: ["Run", "Happy", "School", "Quickly"], correctIndex: 2 },
        { q: "Past tense of 'swim'", choices: ["Swimmed", "Swam", "Swum", "Swims"], correctIndex: 1 },
        { q: "Synonym of 'enormous'", choices: ["Tiny", "Huge", "Fast", "Quiet"], correctIndex: 1 },
        { q: "Which is a simile?", choices: ["She is a star", "She runs like the wind", "Star girl", "Running star"], correctIndex: 1 },
        { q: "Plural of 'child'", choices: ["Childs", "Childrens", "Children", "Childes"], correctIndex: 2 },
        { q: "Correct spelling", choices: ["Recieve", "Receive", "Receeve", "Receve"], correctIndex: 1 },
        { q: "Which starts with a vowel?", choices: ["Umbrella", "Spoon", "Clock", "Tree"], correctIndex: 0 },
        { q: "What is a complete sentence?", choices: ["A noun", "A subject + verb", "A verb", "A fragment"], correctIndex: 1 },
      ],
    },
  ],
  kahoot: [
    {
      name: "5th Grade Mixed Review",
      items: [
        { q: "Which is a prime number?", choices: ["9", "11", "15", "21"], correctIndex: 1 },
        { q: "Capital of California?", choices: ["Los Angeles", "San Francisco", "Sacramento", "San Diego"], correctIndex: 2 },
        { q: "H₂O is the formula for…", choices: ["Salt", "Water", "Oxygen", "Hydrogen"], correctIndex: 1 },
        { q: "Which is a synonym for 'enormous'?", choices: ["Tiny", "Huge", "Quick", "Happy"], correctIndex: 1 },
        { q: "Largest planet in our solar system?", choices: ["Earth", "Mars", "Jupiter", "Saturn"], correctIndex: 2 },
        { q: "3/4 + 1/4 = ?", choices: ["1/2", "4/8", "1", "1/4"], correctIndex: 2 },
        { q: "Who was the 16th president?", choices: ["Washington", "Jefferson", "Lincoln", "Roosevelt"], correctIndex: 2 },
        { q: "Which is NOT a state of matter?", choices: ["Solid", "Liquid", "Energy", "Gas"], correctIndex: 2 },
        { q: "What is 15% of 100?", choices: ["15", "1.5", "150", "50"], correctIndex: 0 },
        { q: "Which word is a verb?", choices: ["Quickly", "Happy", "Jump", "Dog"], correctIndex: 2 },
      ],
    },
    {
      name: "Math Power Round",
      items: [
        { q: "7 × 8", choices: ["54", "56", "64", "48"], correctIndex: 1 },
        { q: "144 ÷ 12", choices: ["11", "13", "12", "14"], correctIndex: 2 },
        { q: "What is 25% of 80?", choices: ["20", "25", "16", "40"], correctIndex: 0 },
        { q: "Area of a rectangle, 6 × 9", choices: ["15", "48", "54", "60"], correctIndex: 2 },
        { q: "1/2 as a decimal", choices: ["0.2", "0.5", "0.25", "0.75"], correctIndex: 1 },
        { q: "Perimeter of a square, side 7", choices: ["28", "21", "49", "14"], correctIndex: 0 },
        { q: "Round 4.76 to the tenth", choices: ["4.7", "4.8", "5.0", "4.76"], correctIndex: 1 },
        { q: "Which is a factor of 24?", choices: ["5", "7", "8", "9"], correctIndex: 2 },
        { q: "0.25 as a fraction", choices: ["1/2", "1/4", "1/5", "2/5"], correctIndex: 1 },
        { q: "9²", choices: ["18", "27", "81", "99"], correctIndex: 2 },
      ],
    },
    {
      name: "Science Quiz",
      items: [
        { q: "Which is a planet?", choices: ["The Sun", "Pluto", "Mars", "The Moon"], correctIndex: 2 },
        { q: "Living things that make their own food", choices: ["Animals", "Plants", "Mushrooms", "Bacteria"], correctIndex: 1 },
        { q: "Which organ pumps blood?", choices: ["Lungs", "Brain", "Heart", "Liver"], correctIndex: 2 },
        { q: "What is evaporation?", choices: ["Water freezing", "Water boiling into vapor", "Vapor to liquid", "Rain falling"], correctIndex: 1 },
        { q: "Which is a decomposer?", choices: ["Oak tree", "Mushroom", "Deer", "Hawk"], correctIndex: 1 },
        { q: "Which is NOT a mammal?", choices: ["Whale", "Bat", "Shark", "Dog"], correctIndex: 2 },
        { q: "What force pulls things down?", choices: ["Friction", "Magnetism", "Gravity", "Push"], correctIndex: 2 },
        { q: "The Sun is a…", choices: ["Planet", "Moon", "Star", "Comet"], correctIndex: 2 },
        { q: "Freezing point of water", choices: ["0°C", "32°C", "100°C", "-10°C"], correctIndex: 0 },
        { q: "Insects have how many legs?", choices: ["4", "6", "8", "10"], correctIndex: 1 },
      ],
    },
    {
      name: "U.S. Social Studies",
      items: [
        { q: "What year did the U.S. declare independence?", choices: ["1492", "1776", "1812", "1865"], correctIndex: 1 },
        { q: "How many stars on the U.S. flag?", choices: ["48", "49", "50", "51"], correctIndex: 2 },
        { q: "The 3 branches of government are…", choices: ["L/E/J", "North/South/East", "Fed/State/Local", "House/Senate/Pres"], correctIndex: 0 },
        { q: "Capital of the U.S.?", choices: ["New York", "D.C.", "Boston", "Philadelphia"], correctIndex: 1 },
        { q: "Who wrote the Declaration of Independence?", choices: ["Lincoln", "Washington", "Jefferson", "Franklin"], correctIndex: 2 },
        { q: "Which ocean is east of the U.S.?", choices: ["Pacific", "Atlantic", "Arctic", "Indian"], correctIndex: 1 },
        { q: "First 10 amendments are called…", choices: ["Constitution", "Bill of Rights", "Articles", "Preamble"], correctIndex: 1 },
        { q: "Largest state by area?", choices: ["Texas", "California", "Alaska", "Montana"], correctIndex: 2 },
        { q: "Who is on the $1 bill?", choices: ["Lincoln", "Washington", "Franklin", "Jefferson"], correctIndex: 1 },
        { q: "Original # of U.S. colonies?", choices: ["12", "13", "14", "15"], correctIndex: 1 },
      ],
    },
    {
      name: "ELA Grammar Blitz",
      items: [
        { q: "Which is a noun?", choices: ["Run", "Happy", "School", "Quickly"], correctIndex: 2 },
        { q: "Past tense of 'swim'", choices: ["Swimmed", "Swam", "Swum", "Swims"], correctIndex: 1 },
        { q: "Which is a simile?", choices: ["She's a star", "Fast as lightning", "Star girl", "Running star"], correctIndex: 1 },
        { q: "Plural of 'child'", choices: ["Childs", "Childrens", "Children", "Childes"], correctIndex: 2 },
        { q: "Correct spelling", choices: ["Recieve", "Receive", "Receeve", "Receve"], correctIndex: 1 },
        { q: "Which is an adjective?", choices: ["Run", "Quickly", "Beautiful", "Sing"], correctIndex: 2 },
        { q: "Antonym of 'enormous'", choices: ["Huge", "Tiny", "Fast", "Cold"], correctIndex: 1 },
        { q: "Sentence type: 'Stop!'", choices: ["Declarative", "Imperative", "Exclamatory", "Interrogative"], correctIndex: 2 },
        { q: "Contraction of 'you are'", choices: ["Youre", "Your", "You're", "Youare"], correctIndex: 2 },
        { q: "Compound word?", choices: ["Butterfly", "Pretty", "Running", "Happy"], correctIndex: 0 },
      ],
    },
  ],
  beatTheClock: [
    {
      name: "Math Facts Sprint",
      items: [
        { q: "7 × 8", choices: ["54", "56", "64", "48"], correctIndex: 1 },
        { q: "9 × 6", choices: ["54", "56", "45", "63"], correctIndex: 0 },
        { q: "8 × 7", choices: ["54", "56", "48", "64"], correctIndex: 1 },
        { q: "12 × 11", choices: ["122", "132", "112", "144"], correctIndex: 1 },
        { q: "6 × 9", choices: ["54", "56", "64", "45"], correctIndex: 0 },
        { q: "11 × 11", choices: ["111", "121", "131", "99"], correctIndex: 1 },
        { q: "144 ÷ 12", choices: ["11", "12", "13", "14"], correctIndex: 1 },
        { q: "63 ÷ 7", choices: ["7", "8", "9", "6"], correctIndex: 2 },
        { q: "81 ÷ 9", choices: ["7", "8", "9", "10"], correctIndex: 2 },
        { q: "12 × 12", choices: ["122", "132", "144", "124"], correctIndex: 2 },
        { q: "56 ÷ 8", choices: ["6", "7", "8", "9"], correctIndex: 1 },
        { q: "72 ÷ 8", choices: ["7", "8", "9", "10"], correctIndex: 2 },
        { q: "45 ÷ 9", choices: ["4", "5", "6", "7"], correctIndex: 1 },
        { q: "96 ÷ 12", choices: ["6", "7", "8", "9"], correctIndex: 2 },
        { q: "7 × 9", choices: ["54", "56", "63", "72"], correctIndex: 2 },
        { q: "8 × 8", choices: ["56", "64", "72", "81"], correctIndex: 1 },
      ],
    },
    {
      name: "5th Grade Quick Review",
      items: [
        { q: "Capital of U.S.?", choices: ["NYC", "D.C.", "Boston", "LA"], correctIndex: 1 },
        { q: "Is 17 prime?", choices: ["Yes", "No", "Sometimes", "Neither"], correctIndex: 0 },
        { q: "Force pulling down?", choices: ["Push", "Gravity", "Pull", "Friction"], correctIndex: 1 },
        { q: "Plural of child", choices: ["Childs", "Children", "Childes", "Childen"], correctIndex: 1 },
        { q: "1/2 + 1/2 = ?", choices: ["1", "0", "1/4", "2"], correctIndex: 0 },
        { q: "Sun is a…", choices: ["Planet", "Moon", "Star", "Comet"], correctIndex: 2 },
        { q: "Largest planet?", choices: ["Earth", "Mars", "Jupiter", "Saturn"], correctIndex: 2 },
        { q: "Synonym of 'huge'?", choices: ["Tiny", "Large", "Fast", "Warm"], correctIndex: 1 },
        { q: "H2O is?", choices: ["Salt", "Sugar", "Water", "Air"], correctIndex: 2 },
        { q: "Noun: School is a…", choices: ["Verb", "Adjective", "Noun", "Adverb"], correctIndex: 2 },
        { q: "Prime number?", choices: ["9", "15", "21", "23"], correctIndex: 3 },
        { q: "25% of 100", choices: ["25", "50", "75", "100"], correctIndex: 0 },
        { q: "Area of 5×4 rect?", choices: ["9", "20", "25", "45"], correctIndex: 1 },
        { q: "Past tense of 'eat'", choices: ["Eated", "Ate", "Eaten", "Eats"], correctIndex: 1 },
        { q: "Simile uses…", choices: ["Is", "Like", "Has", "Was"], correctIndex: 1 },
      ],
    },
  ],
  snowball: [
    {
      name: "Addition & Subtraction to 100",
      items: [
        { q: "42 + 37", choices: ["79", "69", "89", "71"], correctIndex: 0 },
        { q: "85 − 29", choices: ["46", "56", "66", "54"], correctIndex: 1 },
        { q: "63 + 18", choices: ["71", "81", "82", "91"], correctIndex: 1 },
        { q: "74 − 38", choices: ["36", "46", "44", "26"], correctIndex: 0 },
        { q: "28 + 55", choices: ["73", "83", "93", "85"], correctIndex: 1 },
        { q: "91 − 46", choices: ["55", "35", "45", "47"], correctIndex: 2 },
        { q: "39 + 44", choices: ["73", "83", "93", "85"], correctIndex: 1 },
        { q: "80 − 27", choices: ["63", "53", "57", "43"], correctIndex: 1 },
        { q: "56 + 36", choices: ["82", "92", "72", "90"], correctIndex: 1 },
        { q: "72 − 48", choices: ["34", "24", "14", "26"], correctIndex: 1 },
      ],
    },
    {
      name: "Multiplication Facts",
      items: [
        { q: "7 × 6", choices: ["42", "48", "36", "40"], correctIndex: 0 },
        { q: "8 × 9", choices: ["63", "72", "81", "64"], correctIndex: 1 },
        { q: "12 × 7", choices: ["77", "84", "91", "72"], correctIndex: 1 },
        { q: "11 × 11", choices: ["111", "121", "131", "99"], correctIndex: 1 },
        { q: "9 × 6", choices: ["54", "45", "63", "48"], correctIndex: 0 },
        { q: "6 × 8", choices: ["42", "48", "54", "56"], correctIndex: 1 },
        { q: "7 × 8", choices: ["48", "56", "64", "54"], correctIndex: 1 },
        { q: "12 × 12", choices: ["144", "124", "132", "154"], correctIndex: 0 },
      ],
    },
  ],
};

/* ── Mystery clues ── */

export const MYSTERY_PACKS: Pack<Clue>[] = [
  {
    name: "Science Mysteries",
    items: [
      {
        answer: "Jupiter",
        clues: [
          "I am a planet in our solar system.",
          "I am the largest planet.",
          "I have a famous Great Red Spot.",
          "I have more than 80 moons.",
          "My name is from the Roman king of gods.",
        ],
      },
      {
        answer: "Octopus",
        clues: [
          "I am a sea creature.",
          "I have no bones.",
          "I can change colors to hide.",
          "I squirt ink when scared.",
          "I have eight arms.",
        ],
      },
      {
        answer: "A triangle",
        clues: [
          "I am a shape.",
          "I have straight sides.",
          "My angles add up to 180°.",
          "I have 3 vertices.",
          "I have 3 sides.",
        ],
      },
    ],
  },
  {
    name: "U.S. History Mysteries",
    items: [
      {
        answer: "Abraham Lincoln",
        clues: [
          "I was a U.S. president.",
          "I wore a tall hat.",
          "I grew up in a log cabin.",
          "I signed the Emancipation Proclamation.",
          "I was the 16th president.",
        ],
      },
      {
        answer: "The Statue of Liberty",
        clues: [
          "I was a gift from France.",
          "I stand near New York.",
          "I hold a torch and a tablet.",
          "I welcomed immigrants to America.",
          "I wear a crown with 7 points.",
        ],
      },
      {
        answer: "George Washington",
        clues: [
          "I was a leader during the Revolution.",
          "My face is on the $1 bill.",
          "I led the Continental Army.",
          "I am on Mount Rushmore.",
          "I was the 1st U.S. president.",
        ],
      },
    ],
  },
  {
    name: "Geography Mysteries",
    items: [
      {
        answer: "The Pacific Ocean",
        clues: [
          "I am made of water.",
          "I touch many continents.",
          "I am the largest of my kind.",
          "My name means 'peaceful.'",
          "I lie between Asia and the Americas.",
        ],
      },
      {
        answer: "Mount Everest",
        clues: [
          "I am a famous landform.",
          "I am in Asia.",
          "Climbers try to reach my top.",
          "I'm in the Himalayas.",
          "I am the tallest mountain on Earth.",
        ],
      },
    ],
  },
];

/* ── Guess the Word ── */

export const WORD_PACKS: Pack<{ word: string; hint: string }>[] = [
  {
    name: "General 5th Grade",
    items: [
      { word: "PLANET", hint: "A large body in space that orbits a star" },
      { word: "FRIEND", hint: "Someone you enjoy spending time with" },
      { word: "GARDEN", hint: "A place where flowers and vegetables grow" },
      { word: "BRIGHT", hint: "Full of light; the opposite of dim" },
      { word: "ROCKET", hint: "A vehicle that travels into space" },
      { word: "MARKET", hint: "A place where people buy and sell things" },
    ],
  },
  {
    name: "Science",
    items: [
      { word: "ENERGY", hint: "The ability to do work" },
      { word: "FOSSIL", hint: "Remains of ancient life preserved in rock" },
      { word: "LIQUID", hint: "A state of matter that flows" },
      { word: "ORBITS", hint: "What planets do around the sun" },
    ],
  },
  {
    name: "Social Studies",
    items: [
      { word: "NATION", hint: "A country with its own government" },
      { word: "SENATE", hint: "Part of the U.S. Congress" },
      { word: "RIVERS", hint: "Flowing water that carries boats" },
      { word: "FOREST", hint: "A large area of trees" },
    ],
  },
];

/* ── Bingo word lists ── */

export const BINGO_PACKS: Pack<string>[] = [
  {
    name: "Mixed Vocabulary",
    items: [
      "cat", "dog", "fish", "bird", "horse", "red", "blue", "green", "yellow", "purple",
      "run", "jump", "swim", "read", "write", "happy", "sad", "silly", "brave", "kind",
      "sun", "moon", "star", "cloud", "rain", "apple", "banana", "pizza", "cookie", "milk",
    ],
  },
  {
    name: "Math Vocab",
    items: [
      "fraction", "decimal", "quotient", "product", "sum", "difference", "factor",
      "multiple", "prime", "composite", "area", "perimeter", "angle", "vertex",
      "polygon", "quadrilateral", "triangle", "circle", "radius", "diameter",
      "volume", "capacity", "mean", "median", "mode", "range", "ratio", "percent",
      "numerator", "denominator",
    ],
  },
  {
    name: "Science Vocab",
    items: [
      "gravity", "energy", "matter", "solid", "liquid", "gas", "planet", "star",
      "orbit", "moon", "sun", "cycle", "cell", "atom", "element", "oxygen",
      "carbon", "ecosystem", "habitat", "predator", "prey", "producer",
      "consumer", "decomposer", "nucleus", "evaporate", "condense", "precipitation",
      "species", "mineral",
    ],
  },
];

/* ── Matching pairs ── */

export const MATCHING_PACKS: Pack<Pair>[] = [
  {
    name: "Vocabulary Essentials",
    items: [
      { word: "Fraction", match: "A part of a whole" },
      { word: "Noun", match: "A person, place, or thing" },
      { word: "Prime number", match: "Only divisible by 1 and itself" },
      { word: "Evaporation", match: "Water turning into vapor" },
      { word: "Verb", match: "An action word" },
      { word: "Perimeter", match: "Distance around a shape" },
      { word: "Synonym", match: "A word with the same meaning" },
      { word: "Metaphor", match: "A comparison without 'like' or 'as'" },
    ],
  },
  {
    name: "Science Terms",
    items: [
      { word: "Gravity", match: "Force pulling objects toward Earth" },
      { word: "Photosynthesis", match: "Plants making food from sunlight" },
      { word: "Ecosystem", match: "Living things + environment interacting" },
      { word: "Carnivore", match: "Animal that eats only meat" },
      { word: "Herbivore", match: "Animal that eats only plants" },
      { word: "Habitat", match: "Where an animal naturally lives" },
      { word: "Orbit", match: "Path one object takes around another" },
      { word: "Mineral", match: "Natural solid found in the earth" },
    ],
  },
  {
    name: "U.S. Presidents",
    items: [
      { word: "George Washington", match: "1st president" },
      { word: "Thomas Jefferson", match: "Wrote the Declaration" },
      { word: "Abraham Lincoln", match: "Ended slavery" },
      { word: "Theodore Roosevelt", match: "National parks champion" },
      { word: "Franklin D. Roosevelt", match: "Led during WWII" },
      { word: "John F. Kennedy", match: "Launched the moon mission" },
      { word: "Barack Obama", match: "44th president" },
      { word: "James Madison", match: "Father of the Constitution" },
    ],
  },
];

/* ── Sorting categories ── */

export const SORTING_PACKS: Pack<Category>[] = [
  {
    name: "Parts of Speech",
    items: [
      { name: "Nouns", items: ["dog", "school", "pencil", "friendship", "mountain"] },
      { name: "Verbs", items: ["run", "think", "write", "jump", "imagine"] },
      { name: "Adjectives", items: ["bright", "silly", "heavy", "quick", "brave"] },
    ],
  },
  {
    name: "States of Matter",
    items: [
      { name: "Solid", items: ["rock", "ice", "wood", "book", "desk"] },
      { name: "Liquid", items: ["water", "milk", "juice", "oil", "syrup"] },
      { name: "Gas", items: ["steam", "oxygen", "helium", "smoke", "nitrogen"] },
    ],
  },
  {
    name: "Living / Non-Living / Was Alive",
    items: [
      { name: "Living", items: ["tree", "cat", "person", "fish", "bacteria"] },
      { name: "Non-living", items: ["rock", "water", "metal", "plastic", "air"] },
      { name: "Was alive", items: ["log", "fossil", "leather", "coal", "paper"] },
    ],
  },
  {
    name: "U.S. Geography",
    items: [
      { name: "Oceans", items: ["Atlantic", "Pacific", "Arctic"] },
      { name: "Rivers", items: ["Mississippi", "Colorado", "Rio Grande"] },
      { name: "Mountains", items: ["Rockies", "Appalachians", "Sierra Nevada"] },
    ],
  },
];

/* ── Quiz Show templates ── */

export const QUIZSHOW_PACKS: Pack<{ categories: { name: string; questions: QA[] }[] }>[] = [
  {
    name: "5th Grade Mixed",
    items: [{
      categories: [
        {
          name: "Math",
          questions: [
            { q: "8 × 9?", a: "72" },
            { q: "3/4 + 1/4?", a: "1" },
            { q: "Simplify 24/36", a: "2/3" },
          ],
        },
        {
          name: "Science",
          questions: [
            { q: "Force pulling objects to Earth?", a: "Gravity" },
            { q: "4 stages of the water cycle?", a: "Evaporation, condensation, precipitation, collection" },
            { q: "3 types of rocks?", a: "Igneous, sedimentary, metamorphic" },
          ],
        },
        {
          name: "Grammar",
          questions: [
            { q: "What is an adjective?", a: "Describes a noun" },
            { q: "4 sentence types?", a: "Declarative, interrogative, imperative, exclamatory" },
            { q: "What is a prepositional phrase?", a: "A preposition + noun phrase" },
          ],
        },
        {
          name: "History",
          questions: [
            { q: "Year U.S. declared independence?", a: "1776" },
            { q: "16th U.S. president?", a: "Abraham Lincoln" },
            { q: "First 10 amendments?", a: "The Bill of Rights" },
          ],
        },
        {
          name: "Random",
          questions: [
            { q: "Continents?", a: "7" },
            { q: "Longest river in the world?", a: "The Nile" },
            { q: "Symbol for gold?", a: "Au" },
          ],
        },
      ],
    }],
  },
  {
    name: "All Math",
    items: [{
      categories: [
        {
          name: "Multiplication",
          questions: [
            { q: "7 × 8", a: "56" },
            { q: "9 × 9", a: "81" },
            { q: "12 × 12", a: "144" },
          ],
        },
        {
          name: "Fractions",
          questions: [
            { q: "1/2 + 1/4", a: "3/4" },
            { q: "3/5 as a decimal", a: "0.6" },
            { q: "Simplify 8/12", a: "2/3" },
          ],
        },
        {
          name: "Geometry",
          questions: [
            { q: "Angles of a triangle?", a: "180°" },
            { q: "Perimeter of a square, side 8?", a: "32" },
            { q: "Area of a rectangle 5×9?", a: "45" },
          ],
        },
        {
          name: "Decimals",
          questions: [
            { q: "0.5 as a fraction", a: "1/2" },
            { q: "Round 7.86 to tenth", a: "7.9" },
            { q: "0.25 × 4", a: "1" },
          ],
        },
        {
          name: "Word Problems",
          questions: [
            { q: "3 bags of 8 apples each. Total?", a: "24" },
            { q: "15 cookies shared by 5 friends. Each?", a: "3" },
            { q: "You have $20 and spend $13.75. Change?", a: "$6.25" },
          ],
        },
      ],
    }],
  },
];

/* ── Spelling Bee ── */

export type SpellingWord = { word: string; sentence: string; definition: string };

export const SPELLING_PACKS: Pack<SpellingWord>[] = [
  {
    name: "5th Grade List 1",
    items: [
      { word: "necessary", sentence: "It is necessary to brush your teeth every day.", definition: "Required; needed." },
      { word: "receive", sentence: "I will receive my package tomorrow.", definition: "To get or accept something." },
      { word: "separate", sentence: "Please separate the recycling from the trash.", definition: "To divide or set apart." },
      { word: "beautiful", sentence: "The sunset was beautiful tonight.", definition: "Very pretty or pleasing." },
      { word: "different", sentence: "My twin and I like different foods.", definition: "Not the same." },
      { word: "government", sentence: "The government passed a new law.", definition: "The group that runs a country." },
      { word: "neighbor", sentence: "My neighbor waved hello this morning.", definition: "A person who lives next door." },
      { word: "surprise", sentence: "Her birthday surprise made her smile.", definition: "An unexpected event." },
    ],
  },
  {
    name: "Science Terms",
    items: [
      { word: "evaporation", sentence: "Evaporation turns water into vapor.", definition: "Liquid becoming gas." },
      { word: "photosynthesis", sentence: "Plants use photosynthesis to make food.", definition: "How plants make food from sunlight." },
      { word: "ecosystem", sentence: "A pond is a small ecosystem.", definition: "A community of living things + environment." },
      { word: "mineral", sentence: "Salt is a mineral we eat.", definition: "A natural solid found in the earth." },
      { word: "gravity", sentence: "Gravity keeps us on Earth.", definition: "Force that pulls objects toward each other." },
    ],
  },
  {
    name: "December Words",
    items: [
      { word: "snowflake", sentence: "Each snowflake has a unique shape.", definition: "A single ice crystal that falls from the sky." },
      { word: "blizzard", sentence: "A blizzard closed the school.", definition: "A heavy snowstorm with strong winds." },
      { word: "mittens", sentence: "I wear mittens on cold days.", definition: "Hand coverings with one section for fingers." },
      { word: "icicle", sentence: "An icicle hung from the roof.", definition: "A pointed piece of ice." },
      { word: "sledding", sentence: "We went sledding at the park.", definition: "Sliding down a snowy hill." },
    ],
  },
];

/* ── Label It diagrams (simple SVG-position based) ── */

export type LabelSpot = { id: string; label: string; x: number; y: number; fact: string };
export type LabelDiagram = { name: string; svg: string; spots: LabelSpot[] };

export const LABEL_PACKS: Pack<LabelDiagram>[] = [
  {
    name: "Parts of a Plant",
    items: [
      {
        name: "Parts of a Plant",
        svg: "plant",
        spots: [
          { id: "flower", label: "Flower", x: 50, y: 10, fact: "Flowers make seeds so new plants can grow." },
          { id: "leaves", label: "Leaves", x: 25, y: 35, fact: "Leaves make food using sunlight (photosynthesis)." },
          { id: "stem", label: "Stem", x: 50, y: 55, fact: "The stem holds the plant up and moves water." },
          { id: "roots", label: "Roots", x: 50, y: 85, fact: "Roots take water and nutrients from the soil." },
        ],
      },
    ],
  },
  {
    name: "Water Cycle",
    items: [
      {
        name: "The Water Cycle",
        svg: "water",
        spots: [
          { id: "evap", label: "Evaporation", x: 20, y: 65, fact: "The sun heats water, turning it into vapor." },
          { id: "cond", label: "Condensation", x: 55, y: 20, fact: "Vapor cools and forms clouds." },
          { id: "prec", label: "Precipitation", x: 75, y: 50, fact: "Water falls from clouds as rain or snow." },
          { id: "coll", label: "Collection", x: 50, y: 85, fact: "Water gathers in lakes, rivers, and oceans." },
        ],
      },
    ],
  },
];

/* ── Classroom Store ── */

export type StoreItem = { name: string; price: number; emoji: string };

export const STORE_PACKS: Pack<StoreItem>[] = [
  {
    name: "Kid Favorites",
    items: [
      { name: "Slime kit", price: 3.75, emoji: "🧪" },
      { name: "Fuzzy pencil", price: 1.25, emoji: "✏️" },
      { name: "Sticker pack", price: 2.50, emoji: "✨" },
      { name: "Fidget toy", price: 4.99, emoji: "🧸" },
      { name: "Comic book", price: 6.50, emoji: "📖" },
      { name: "Headband", price: 3.00, emoji: "👑" },
      { name: "Water bottle", price: 8.99, emoji: "🥤" },
      { name: "Lunchbox", price: 12.50, emoji: "🥪" },
      { name: "Keychain", price: 1.75, emoji: "🔑" },
      { name: "Friendship bracelet", price: 2.25, emoji: "💞" },
      { name: "Mini puzzle", price: 4.00, emoji: "🧩" },
      { name: "Glitter gel pen", price: 1.50, emoji: "🖊️" },
    ],
  },
  {
    name: "School Supplies",
    items: [
      { name: "Notebook", price: 2.99, emoji: "📓" },
      { name: "Pack of markers", price: 5.49, emoji: "🖍️" },
      { name: "Glue sticks (3)", price: 2.00, emoji: "🧴" },
      { name: "Scissors", price: 3.25, emoji: "✂️" },
      { name: "Folder", price: 0.75, emoji: "📁" },
      { name: "Binder", price: 4.99, emoji: "🗂️" },
      { name: "Highlighter", price: 1.00, emoji: "🖌️" },
      { name: "Eraser pack", price: 1.25, emoji: "🧽" },
      { name: "Ruler", price: 1.50, emoji: "📏" },
      { name: "Backpack", price: 24.99, emoji: "🎒" },
    ],
  },
];

/* ── Timeline events ── */

export type TimelineEvent = { year: number; event: string; note: string };

export const TIMELINE_PACKS: Pack<TimelineEvent>[] = [
  {
    name: "American History",
    items: [
      { year: 1492, event: "Columbus reaches the Americas", note: "First European contact with the New World." },
      { year: 1620, event: "Pilgrims arrive on the Mayflower", note: "Settled in Plymouth, Massachusetts." },
      { year: 1776, event: "Declaration of Independence", note: "U.S. declares independence from Britain." },
      { year: 1861, event: "Civil War begins", note: "Fought over slavery and states' rights." },
      { year: 1969, event: "First moon landing", note: "Apollo 11 lands on the moon." },
      { year: 2008, event: "Barack Obama elected", note: "First African American U.S. president." },
    ],
  },
  {
    name: "Famous Explorers",
    items: [
      { year: 1271, event: "Marco Polo's journey to China", note: "Traveled the Silk Road for 24 years." },
      { year: 1492, event: "Columbus's first voyage", note: "Reached the Caribbean." },
      { year: 1519, event: "Magellan's circumnavigation begins", note: "First to sail around the world." },
      { year: 1804, event: "Lewis & Clark expedition", note: "Explored the Louisiana Purchase." },
      { year: 1909, event: "Peary reaches the North Pole", note: "(Some historians debate this.)" },
      { year: 1969, event: "Humans land on the moon", note: "The ultimate exploration." },
    ],
  },
];

/* ── Escape Room locks ── */

export type Lock = { question: string; answer: string; hint: string; digit: string };
export type EscapeRoom = { name: string; story: string; locks: Lock[] };

export const ESCAPE_PACKS: Pack<EscapeRoom>[] = [
  {
    name: "Snow Day Escape (Water Cycle)",
    items: [
      {
        name: "Snow Day Escape",
        story: "The snow day bell rings soon! Crack 3 locks before time runs out.",
        locks: [
          { question: "What stage of the water cycle turns liquid water into vapor?", answer: "evaporation", hint: "Starts with E, ends with N.", digit: "7" },
          { question: "When water vapor cools, it forms clouds. What is this called?", answer: "condensation", hint: "Starts with C.", digit: "3" },
          { question: "Snow and rain falling from clouds are forms of what?", answer: "precipitation", hint: "Starts with P.", digit: "9" },
        ],
      },
    ],
  },
  {
    name: "Math Mystery Escape",
    items: [
      {
        name: "Math Mystery Escape",
        story: "Solve the locks to unlock the treasure chest!",
        locks: [
          { question: "What is 12 × 11?", answer: "132", hint: "Over 100.", digit: "1" },
          { question: "1/2 + 1/4 = ?/4", answer: "3", hint: "Numerator only.", digit: "3" },
          { question: "How many sides on an octagon?", answer: "8", hint: "Like spider legs minus zero.", digit: "8" },
        ],
      },
    ],
  },
];

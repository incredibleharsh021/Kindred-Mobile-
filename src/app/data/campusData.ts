/** Shared campus data for Kindred prototype flows (matches, mood board, circles, chats). */

export type AvatarScheme = 'violet' | 'cyan' | 'indigo' | 'teal' | 'slate';

export interface CollegeOption {
  name: string;
  shortName: string;
  count: string;
  color: string;
  domainHint: string;
}

export const COLLEGES: CollegeOption[] = [
  { name: 'IIIT Hyderabad', shortName: 'IIIT-H', count: '1.2k students', color: 'from-blue-400 to-blue-500', domainHint: 'you@students.iiit.ac.in' },
  { name: 'IIT Bombay', shortName: 'IIT-B', count: '3.4k students', color: 'from-indigo-400 to-indigo-500', domainHint: 'you@iitb.ac.in' },
  { name: 'IIT Delhi', shortName: 'IIT-D', count: '3.1k students', color: 'from-violet-400 to-violet-500', domainHint: 'you@iitd.ac.in' },
  { name: 'BITS Pilani', shortName: 'BITS', count: '2.8k students', color: 'from-purple-400 to-purple-500', domainHint: 'you@pilani.bits-pilani.ac.in' },
  { name: 'NIT Trichy', shortName: 'NIT-T', count: '2.2k students', color: 'from-pink-400 to-pink-500', domainHint: 'you@nitt.edu' },
  { name: 'VIT Vellore', shortName: 'VIT', count: '4.1k students', color: 'from-rose-400 to-rose-500', domainHint: 'you@vitstudent.ac.in' },
];

export function getCollegeShortName(collegeName: string | null): string {
  if (!collegeName) return 'IIIT-H';
  return COLLEGES.find(c => c.name === collegeName)?.shortName ?? collegeName.split(' ')[0];
}

export interface DemoAccount {
  id: string;
  label: string;
  username: string;
  email: string;
  college: string;
  mood: 'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful';
  interests: string[];
  scheme: AvatarScheme;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'demo-1',
    label: 'IIIT Hyderabad · 2nd yr',
    username: 'night_owl_42',
    email: 'alex@students.iiit.ac.in',
    college: 'IIIT Hyderabad',
    mood: 'Thoughtful',
    interests: ['Movies', 'Sci-Fi', 'Gaming', 'Indie Games', 'Coffee', 'Music'],
    scheme: 'violet',
  },
  {
    id: 'demo-2',
    label: 'IIT Bombay · 3rd yr',
    username: 'stellar_chai',
    email: 'priya@iitb.ac.in',
    college: 'IIT Bombay',
    mood: 'Calm',
    interests: ['Books', 'Art', 'Photography', 'Chai', 'Indie Films', 'Lo-fi'],
    scheme: 'cyan',
  },
  {
    id: 'demo-3',
    label: 'BITS Pilani · 1st yr',
    username: 'pixel_drifter',
    email: 'rohan@pilani.bits-pilani.ac.in',
    college: 'BITS Pilani',
    mood: 'Happy',
    interests: ['Tech', 'AI/ML', 'Gaming', 'Cricket', 'Podcasts', 'Food'],
    scheme: 'indigo',
  },
];

export interface IceBreakerPrompt {
  question: string;
  partnerAnswer: string;
  nudge: string;
}

export const ICE_BREAKER_PROMPTS: IceBreakerPrompt[] = [
  {
    question: "If you could watch only one sci-fi movie for the rest of your life, which would it be and why?",
    partnerAnswer: "Definitely Blade Runner. The visuals, the questions about what makes us human, the atmosphere — it's perfect.",
    nudge: "You both have strong sci-fi opinions. That's a great basis for a real conversation.",
  },
  {
    question: "What's a book, film, or game that genuinely changed how you see the world?",
    partnerAnswer: "Outer Wilds. Playing it blind felt like discovering curiosity all over again — no rush, just exploring.",
    nudge: "Thoughtful picks like that usually lead to the best late-night conversations.",
  },
  {
    question: "You can invite any fictional character to coffee — who and what do you talk about?",
    partnerAnswer: "Uncle Iroh from Avatar. Honestly I'd just drink jasmine tea and ask how he stays calm during chaos.",
    nudge: "Low-pressure tea energy — a very Kindred kind of vibe.",
  },
  {
    question: "What's something you're quietly obsessed with that most people don't know about you?",
    partnerAnswer: "Collecting ambient study playlists and rating campus chai stalls like they're Michelin restaurants.",
    nudge: "Sounds like you already have an easy first topic to riff on.",
  },
  {
    question: "Describe your ideal Saturday — no obligations, no budget constraints.",
    partnerAnswer: "Slow morning with filter coffee, browsing a quiet bookstore, and a sunset walk around campus.",
    nudge: "You both appreciate unhurried weekends — zero small-talk pressure needed.",
  },
];

export interface DiscoveryCandidate {
  id: string;
  username: string;
  year: '1st' | '2nd' | '3rd' | '4th+';
  mood: 'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful';
  scheme: AvatarScheme;
  interests: string[];
  activityNote: string;
  baseScore: number;
}

export const DISCOVERY_CANDIDATES: DiscoveryCandidate[] = [
  {
    id: 'cand-1',
    username: 'stargazer_23',
    year: '2nd',
    mood: 'Thoughtful',
    scheme: 'violet',
    interests: ['Sci-Fi', 'Movies', 'Indie Games', 'Coffee', 'Photography', 'Hiking'],
    activityNote: 'Similar activity hours (evenings).',
    baseScore: 75,
  },
  {
    id: 'cand-2',
    username: 'bookworm_99',
    year: '3rd',
    mood: 'Calm',
    scheme: 'indigo',
    interests: ['Books', 'Music', 'Lo-fi', 'Chai', 'Sketching', 'Podcasts'],
    activityNote: 'Prefers slow, asynchronous replies.',
    baseScore: 72,
  },
  {
    id: 'cand-3',
    username: 'pixel_nomad',
    year: '1st',
    mood: 'Happy',
    scheme: 'cyan',
    interests: ['Gaming', 'Tech', 'AI/ML', 'Anime', 'Memes', 'Badminton'],
    activityNote: 'Active around campus clubs & hackathons.',
    baseScore: 78,
  },
  {
    id: 'cand-4',
    username: 'chai_philosopher',
    year: '4th+',
    mood: 'Anxious',
    scheme: 'teal',
    interests: ['Food', 'Chai', 'Movies', 'Documentaries', 'Running', 'Music'],
    activityNote: 'Looking for calm study & chill company.',
    baseScore: 69,
  },
  {
    id: 'cand-5',
    username: 'lunar_sketcher',
    year: '2nd',
    mood: 'Down',
    scheme: 'slate',
    interests: ['Art', 'Digital Art', 'Music', 'Jazz', 'Coffee', 'Indie Films'],
    activityNote: 'Enjoys low-pressure creative chats.',
    baseScore: 74,
  },
];

export interface MoodPost {
  id: string;
  mood: 'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful';
  emoji: string;
  time: string;
  text: string;
  tags: string[];
}

export const MOOD_BOARD_POSTS: MoodPost[] = [
  {
    id: 'mp-1',
    mood: 'Happy',
    emoji: '😊',
    time: '1h ago',
    text: 'Finally wrapped up my lab submission early! Grabbing iced coffee and happy to chat about films or games.',
    tags: ['Movies', 'Coffee', 'Gaming'],
  },
  {
    id: 'mp-2',
    mood: 'Happy',
    emoji: '😊',
    time: '2h ago',
    text: 'Great weather on campus today — went for an evening walk and feeling super refreshed.',
    tags: ['Fitness', 'Photography', 'Music'],
  },
  {
    id: 'mp-3',
    mood: 'Calm',
    emoji: '😌',
    time: '45m ago',
    text: 'Listening to lo-fi beats in the library corner. Anyone else enjoying a quiet, unhurried evening?',
    tags: ['Lo-fi', 'Books', 'Chai'],
  },
  {
    id: 'mp-4',
    mood: 'Calm',
    emoji: '😌',
    time: '3h ago',
    text: 'Just finished sketching after dinner. Nice to have zero deadlines tonight.',
    tags: ['Art', 'Sketching', 'Indie Films'],
  },
  {
    id: 'mp-5',
    mood: 'Down',
    emoji: '😔',
    time: '1h ago',
    text: 'Long week and missing home a bit. Would appreciate a gentle, no-pressure chat or shared silence.',
    tags: ['Music', 'Comfort Food', 'Movies'],
  },
  {
    id: 'mp-6',
    mood: 'Down',
    emoji: '😔',
    time: '4h ago',
    text: 'Brain feels drained after midsems. Just taking things one hour at a time today.',
    tags: ['Chai', 'Sitcoms', 'Walking'],
  },
  {
    id: 'mp-7',
    mood: 'Anxious',
    emoji: '😰',
    time: '30m ago',
    text: 'Placement prep is stressing me out — anyone want to do a quiet 45-min study session together?',
    tags: ['Tech', 'Coffee', 'Study'],
  },
  {
    id: 'mp-8',
    mood: 'Anxious',
    emoji: '😰',
    time: '2h ago',
    text: 'Overthinking tomorrow’s presentation. Trading book recs or memes to take my mind off it.',
    tags: ['Memes', 'Books', 'Gaming'],
  },
  {
    id: 'mp-9',
    mood: 'Thoughtful',
    emoji: '🤔',
    time: '50m ago',
    text: 'Rewatched Arrival tonight and now I can’t stop thinking about how language shapes memory.',
    tags: ['Sci-Fi', 'Movies', 'Philosophy'],
  },
  {
    id: 'mp-10',
    mood: 'Thoughtful',
    emoji: '🤔',
    time: '3h ago',
    text: 'Wondering what small creative project to start over the weekend — photography or indie game dev?',
    tags: ['Art', 'Indie Games', 'Photography'],
  },
];

export interface ChatMessage {
  id: number;
  sender: 'me' | 'them';
  text: string | null;
  iceBreaker?: string;
  at: number;
  seen?: boolean;
}

export interface ChatPartnerMeta {
  name: string;
  tags: string[];
  scheme: AvatarScheme;
  online: boolean;
  unread: number;
  lastTimeLabel: string;
  replies: string[];
}

/** Generate a realistic, topic-aware demo reply when chatting offline/on Vercel. */
export function getDemoReply(partner: string, userMessage: string, fallbackIdx: number): string {
  const m = userMessage.toLowerCase();
  if (/(chai|tea|coffee|cafe|canteen)/.test(m)) {
    return "Definitely hot chai on rainy campus evenings, though cold brew gets me through lab deadlines ☕ What's your go-to?";
  }
  if (/(watch|movie|film|sci-?fi|dune|arrival|blade runner|expanse|anime|show)/.test(m)) {
    return "I've been rewatching Severance and Arrival lately — love stories that linger without rushing. Have any underrated picks?";
  }
  if (/(underrated|rec|recommend|suggest|book|read)/.test(m)) {
    return "Project Hail Mary and Outer Wilds are my two comfort recommendations — zero stress, super memorable!";
  }
  if (/(game|gaming|hollow|indie|valorant|chess)/.test(m)) {
    return "Mostly cozy indie games or quick chess between lectures! Always down for low-stakes co-op sometime.";
  }
  if (/(music|song|lofi|lo-fi|playlist|jazz|rock)/.test(m)) {
    return "Lo-fi and ambient synth playlists keep me sane late at night 🎧 Do you listen while studying?";
  }
  if (/(study|silence|exam|midsem|lab|project|work)/.test(m)) {
    return "Totally feel that — if you want company without small talk, feel free to hit Shared Silence anytime!";
  }
  if (/(hi|hey|hello|sup|yo)\b/.test(m)) {
    return "Hey! Nice to connect here — no rush to reply fast, just whenever you have a breather.";
  }
  if (/(stress|anxious|tired|down|low|overwhelm)/.test(m)) {
    return "Sending good energy your way. Campus weeks can get heavy — glad we can just chill here with zero pressure.";
  }
  const pool = INITIAL_CHAT_PARTNERS[partner]?.replies ?? [
    "That's really cool — tell me more whenever you feel like it!",
  ];
  return pool[fallbackIdx % pool.length];
}

export const INITIAL_CHAT_PARTNERS: Record<string, ChatPartnerMeta> = {
  username_42: {
    name: 'username_42',
    tags: ['Sci-Fi', 'Gaming'],
    scheme: 'violet',
    online: true,
    unread: 2,
    lastTimeLabel: '2h',
    replies: [
      "That's really interesting! Tell me more.",
      "Oh nice, I've been meaning to check that out this weekend.",
      "Totally agree — low-pressure recommendations are the best.",
    ],
  },
  night_reader: {
    name: 'night_reader',
    tags: ['Books'],
    scheme: 'cyan',
    online: false,
    unread: 0,
    lastTimeLabel: '5h',
    replies: [
      "Thanks for sharing that! Adding it to my reading list.",
      "I usually read right before sleep — helps unwind after classes.",
    ],
  },
  cosmo_vibes: {
    name: 'cosmo_vibes',
    tags: ['Movies'],
    scheme: 'indigo',
    online: false,
    unread: 0,
    lastTimeLabel: 'Yesterday',
    replies: [
      "Right?! The soundtrack alone makes it worth rewatching.",
      "Let's swap a couple more film recs whenever you're free.",
    ],
  },
  stargazer_23: {
    name: 'stargazer_23',
    tags: ['Sci-Fi', 'Indie Games', 'Coffee'],
    scheme: 'teal',
    online: true,
    unread: 0,
    lastTimeLabel: 'Now',
    replies: [
      "Loved your answer to the ice breaker! What else have you been watching?",
      "Honestly, no rush at all — reply whenever you feel like it.",
    ],
  },
  bookworm_99: {
    name: 'bookworm_99',
    tags: ['Books', 'Music'],
    scheme: 'indigo',
    online: false,
    unread: 0,
    lastTimeLabel: 'Now',
    replies: [
      "So glad we matched! Do you prefer quiet reading spots on campus or your room?",
    ],
  },
  study_buddy: {
    name: 'study_buddy',
    tags: ['Study', 'Quiet'],
    scheme: 'indigo',
    online: true,
    unread: 0,
    lastTimeLabel: 'Active now',
    replies: [
      "Good study session! Let me know whenever you want another shared silence block.",
    ],
  },
};

const NOW = Date.now();
export const INITIAL_CHAT_THREADS: Record<string, ChatMessage[]> = {
  username_42: [
    { id: 1, sender: 'them', text: null, iceBreaker: 'What got you into sci-fi?', at: NOW - 42 * 60000 },
    { id: 2, sender: 'me', text: "I got into it through books first - read Ender's Game in middle school and was hooked!", at: NOW - 38 * 60000, seen: true },
    { id: 3, sender: 'them', text: 'Oh nice! For me it was watching Star Wars with my dad. Those movies opened up a whole new world.', at: NOW - 30 * 60000 },
    { id: 4, sender: 'me', text: "Star Wars is classic! Have you seen The Expanse? I'm watching it right now.", at: NOW - 25 * 60000, seen: true },
  ],
  night_reader: [
    { id: 1, sender: 'them', text: null, iceBreaker: "What's a book you always recommend to friends?", at: NOW - 310 * 60000 },
    { id: 2, sender: 'me', text: 'Project Hail Mary! Super warm sci-fi with zero slog.', at: NOW - 305 * 60000, seen: true },
    { id: 3, sender: 'them', text: 'Thanks for the recommendation!', at: NOW - 300 * 60000 },
  ],
  cosmo_vibes: [
    { id: 1, sender: 'me', text: 'Have you watched Free Solo or The Alpinist?', at: NOW - 24 * 3600000, seen: true },
    { id: 2, sender: 'them', text: 'That documentary was mind-blowing!', at: NOW - 23 * 3600000 },
  ],
};

export interface CircleMessage {
  id: number;
  user: string;
  text: string;
  time: string;
}

export interface CircleDefinition {
  id: string;
  name: string;
  tags: string[];
  anonymous?: boolean;
  unread: number;
  rules: string;
  prompts: { emoji: string; text: string }[];
  members: { id: number; name: string; role: 'Admin' | 'Member'; scheme: AvatarScheme }[];
  initialMessages: CircleMessage[];
}

export const BASE_CIRCLES: Record<string, CircleDefinition> = {
  'sci-fi': {
    id: 'sci-fi',
    name: 'Sci-Fi Enthusiasts',
    tags: ['Sci-Fi', 'Movies'],
    unread: 3,
    rules: 'Be kind, stay on topic, no personal details. Report anyone from the Members tab.',
    prompts: [
      { emoji: '🎬', text: 'What sci-fi movie changed your perspective on life?' },
      { emoji: '🚀', text: 'If you could live in any sci-fi universe, which would it be?' },
      { emoji: '🤖', text: 'AI or aliens — which do you think we encounter first?' },
    ],
    members: [
      { id: 1, name: 'username_1', role: 'Admin', scheme: 'violet' },
      { id: 2, name: 'username_2', role: 'Member', scheme: 'cyan' },
      { id: 3, name: 'username_3', role: 'Member', scheme: 'indigo' },
      { id: 4, name: 'username_4', role: 'Member', scheme: 'teal' },
      { id: 5, name: 'You', role: 'Member', scheme: 'slate' },
    ],
    initialMessages: [
      { id: 1, user: 'username_1', text: 'Just watched Blade Runner 2049 again. The cinematography is incredible!', time: '1h ago' },
      { id: 2, user: 'username_2', text: 'The score is amazing too. Hans Zimmer outdid himself.', time: '58m ago' },
      { id: 3, user: 'username_3', text: 'Have you all seen Arrival? Similar vibes but more emotional.', time: '45m ago' },
    ],
  },
  'night-owls': {
    id: 'night-owls',
    name: 'Night Owls',
    tags: ['Late Night'],
    anonymous: true,
    unread: 1,
    rules: 'Keep identities anonymous. Quiet, supportive late-night check-ins only.',
    prompts: [
      { emoji: '🌙', text: "What's keeping you awake tonight — work, thoughts, or a good playlist?" },
      { emoji: '☕', text: 'Midnight snack or chai/coffee of choice?' },
      { emoji: '🎧', text: 'Drop a calm track you listen to after midnight.' },
    ],
    members: [
      { id: 1, name: 'velvet_comet_14', role: 'Admin', scheme: 'indigo' },
      { id: 2, name: 'lunar_fox_88', role: 'Member', scheme: 'violet' },
      { id: 3, name: 'misty_owl_29', role: 'Member', scheme: 'slate' },
      { id: 4, name: 'You', role: 'Member', scheme: 'cyan' },
    ],
    initialMessages: [
      { id: 1, user: 'velvet_comet_14', text: 'Quiet night in the hostel. Anyone else up finishing readings?', time: '35m ago' },
      { id: 2, user: 'lunar_fox_88', text: 'Yep, just put on some rain sounds and taking it slow.', time: '18m ago' },
    ],
  },
  'sci-fi-squad': {
    id: 'sci-fi-squad',
    name: 'Sci-Fi Squad',
    tags: ['Sci-Fi', 'Gaming', 'Coffee'],
    unread: 1,
    rules: 'Small AI-formed circle of 3. Zero obligation to reply immediately.',
    prompts: [
      { emoji: '🎮', text: 'Best co-op or story game to unwind after classes?' },
      { emoji: '☕', text: 'Favorite spot on campus for coffee and sci-fi talk?' },
    ],
    members: [
      { id: 1, name: 'stargazer_23', role: 'Member', scheme: 'teal' },
      { id: 2, name: 'nova_pulse', role: 'Member', scheme: 'violet' },
      { id: 3, name: 'You', role: 'Admin', scheme: 'cyan' },
    ],
    initialMessages: [
      { id: 1, user: 'stargazer_23', text: 'Hey! Cool that Kindred grouped the three of us together.', time: 'Just now' },
    ],
  },
  'page-turners': {
    id: 'page-turners',
    name: 'Page Turners',
    tags: ['Books', 'Music', 'Late Night'],
    unread: 1,
    rules: 'Share what you are reading or listening to. No spoilers without a heads-up.',
    prompts: [
      { emoji: '📚', text: 'What chapter or quote stuck with you this week?' },
      { emoji: '🎵', text: 'Do you read in silence or with instrumental music?' },
    ],
    members: [
      { id: 1, name: 'bookworm_99', role: 'Member', scheme: 'indigo' },
      { id: 2, name: 'ink_dreamer', role: 'Member', scheme: 'violet' },
      { id: 3, name: 'You', role: 'Admin', scheme: 'cyan' },
    ],
    initialMessages: [
      { id: 1, user: 'bookworm_99', text: 'Welcome to Page Turners! What is everyone reading right now?', time: 'Just now' },
    ],
  },
};

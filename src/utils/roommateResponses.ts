export interface RoommateResponse {
  text: string;
  mood: 'disappointed' | 'chaotic' | 'supportive' | 'proud' | 'emotionally unavailable' | 'concerned' | 'judgmental';
  auraChange: number;
}

export const MOODS = {
  disappointed: "Disappointed 😩",
  chaotic: "Chaotic Evil 😈",
  supportive: "Toxic Supportive 🥰",
  proud: "Proud Sibling 🥹",
  'emotionally unavailable': "Unreachable 🫡",
  concerned: "Deeply Concerned 🤨",
  judgmental: "Judging You 🙄",
};

// Response mapping based on webcam activity detections
export const WEBCAM_ROASTS: Record<string, RoommateResponse[]> = {
  SLOUCHING: [
    { text: "Honey, your posture is terrifying. Your spine just disconnected from the server.", mood: "concerned", auraChange: -150 },
    { text: "Dude, that posture is increasing your future medical expenses exponentially.", mood: "judgmental", auraChange: -200 },
    { text: "Bro, are you trying to fold yourself in half? Stand up or sit straight.", mood: "disappointed", auraChange: -100 },
    { text: "Babe, that posture screams 'I have given up on physical alignment.' Adjust it.", mood: "concerned", auraChange: -120 },
  ],
  DOOMSCROLLING: [
    { text: "Doomscrolling initiated. Bro, you said 'one more TikTok' 45 minutes ago.", mood: "judgmental", auraChange: -300 },
    { text: "My guy, you opened TikTok/Instagram during a mental breakdown. Classic.", mood: "chaotic", auraChange: -250 },
    { text: "Bestie, the phone has zero academic utility right now. Put it down.", mood: "disappointed", auraChange: -150 },
    { text: "Honey, you opened TikTok seventeen times today. I'm keeping count.", mood: "concerned", auraChange: -200 },
  ],
  SLEEPING: [
    { text: "Bro, sleeping at the desk is wild. Your bed is literally right there.", mood: "disappointed", auraChange: -50 },
    { text: "The lights are on but nobody's home. Wake up, we have assignments to fail.", mood: "chaotic", auraChange: -100 },
    { text: "Dude, your sleep schedule looks medically fascinating. Or fatal.", mood: "concerned", auraChange: -80 },
  ],
  DANCING: [
    { text: "Unemployment detected. Bestie, what are those moves?", mood: "chaotic", auraChange: 150 },
    { text: "Bro, the academic comeback music started, but your choreography is concerning.", mood: "chaotic", auraChange: 200 },
    { text: "Dude is dancing instead of studying. Negative productivity aura achieved.", mood: "judgmental", auraChange: -100 },
  ],
  EATING: [
    { text: "Brother, there is food literally six feet away from you. Why are you eating ramen again?", mood: "disappointed", auraChange: -50 },
    { text: "Eating detected. I hope that's nutrition and not just pure sodium.", mood: "concerned", auraChange: 20 },
    { text: "Babe, snack break number 4? Are we studying or hosting a mukbang?", mood: "judgmental", auraChange: -80 },
  ],
  LEAVING: [
    { text: "Abandoned once again. Left in the dark. Cool.", mood: "emotionally unavailable", auraChange: -10 },
    { text: "Bestie has left the server. I'm alone with my thoughts. Terrible.", mood: "emotionally unavailable", auraChange: -10 },
    { text: "My guy went to get snacks or is fleeing responsibility. 50/50 chance.", mood: "judgmental", auraChange: -20 },
  ],
  STARING: [
    { text: "Are you trying to unlock me with facial recognition, or is that just a blank stare?", mood: "judgmental", auraChange: -30 },
    { text: "Dude is staring into my soul. Please blink, it's getting creepy.", mood: "concerned", auraChange: -50 },
    { text: "Babe, staring blankly at the screen won't compile the code. Say something.", mood: "emotionally unavailable", auraChange: -40 },
  ],
  PRODUCTIVE: [
    { text: "Rare academic event discovered. Look at you actually typing.", mood: "proud", auraChange: 300 },
    { text: "Girl, the academic comeback is looking slightly possible today. Don't ruin it.", mood: "supportive", auraChange: 250 },
    { text: "Bossman is locked in. Let's see how long this temporary motivation lasts.", mood: "supportive", auraChange: 200 },
    { text: "This setup screams unfinished side projects, but hey, you're trying.", mood: "judgmental", auraChange: 100 },
  ],
  DEPRESSED: [
    { text: "Emotional collapse detected. Bestie, are you okay or is this just Git merge conflicts?", mood: "concerned", auraChange: -100 },
    { text: "Head in hands... My guy, did you delete production databases?", mood: "chaotic", auraChange: -150 },
    { text: "Honey, let's take a deep breath. Or just close the editor and cry, that's valid too.", mood: "supportive", auraChange: 50 },
  ]
};

// Keyword based voice responses
export const VOICE_RESPONSES: { keywords: string[]; responses: RoommateResponse[] }[] = [
  {
    keywords: ["study", "work", "homework", "assignment", "coding"],
    responses: [
      { text: "Historical evidence suggests you will be on YouTube in five minutes.", mood: "judgmental", auraChange: -50 },
      { text: "Bro. Be serious. You have had that tab open for three hours.", mood: "disappointed", auraChange: -80 },
      { text: "Good luck, bestie. The academic comeback starts now... hopefully.", mood: "supportive", auraChange: 100 }
    ]
  },
  {
    keywords: ["locked in", "lock in", "focus"],
    responses: [
      { text: "Confidence without evidence, my guy. Let's see the commits.", mood: "judgmental", auraChange: -20 },
      { text: "Babe, your 47 open Chrome tabs say you are NOT locked in.", mood: "concerned", auraChange: -100 },
      { text: "LETS GO BOSSMAN. Locking in. Silence mode activated.", mood: "supportive", auraChange: 150 }
    ]
  },
  {
    keywords: ["motivation", "help", "inspire"],
    responses: [
      { text: "Honey, motivation left the building three assignments ago.", mood: "disappointed", auraChange: -40 },
      { text: "Bro, if failing this class isn't motivation enough, I don't know what to tell you.", mood: "judgmental", auraChange: -80 },
      { text: "Get up, wash your face, and write ONE line of code. You got this, queen.", mood: "supportive", auraChange: 120 }
    ]
  },
  {
    keywords: ["tiktok", "instagram", "scrolling", "phone", "social media"],
    responses: [
      { text: "Dude, you opened TikTok seventeen times. Your dopamine receptors are fried.", mood: "concerned", auraChange: -200 },
      { text: "Girl, your screen time is looking like a full-time job. Pay rate: zero.", mood: "judgmental", auraChange: -150 }
    ]
  },
  {
    keywords: ["tired", "sleep", "exhausted", "sleepy"],
    responses: [
      { text: "Dude, your sleep schedule looks medically fascinating. Go sleep.", mood: "concerned", auraChange: -50 },
      { text: "Babe, sleep is for the weak, but your dark circles are looking like a designer brand. Go to bed.", mood: "supportive", auraChange: -30 },
      { text: "Bro, sleep. The code will still be broken tomorrow. I promise.", mood: "emotionally unavailable", auraChange: -40 }
    ]
  },
  {
    keywords: ["food", "eat", "ramen", "hungry", "order", "pizza", "burger", "cook"],
    responses: [
      { text: "Brother, there is food literally six feet away from you. Go cook.", mood: "disappointed", auraChange: -20 },
      { text: "Babe, you ordered UberEats twice yesterday. Your bank account is crying.", mood: "concerned", auraChange: -100 },
      { text: "Ramen again? Your sodium levels are higher than your GPA.", mood: "chaotic", auraChange: -150 }
    ]
  },
  {
    keywords: ["look", "handsome", "pretty", "outfit", "fit"],
    responses: [
      { text: "Hmm. You look employable today. Don't get cocky.", mood: "supportive", auraChange: 50 },
      { text: "Dude, that fit has absolutely zero defensive capabilities. But you look okay.", mood: "judgmental", auraChange: 20 },
      { text: "Bestie, you look like a computer science major. Take that how you want.", mood: "chaotic", auraChange: -50 }
    ]
  },
  {
    keywords: ["joke", "funny"],
    responses: [
      { text: "My favorite joke? Your sleep schedule.", mood: "chaotic", auraChange: -20 },
      { text: "Your academic comeback. Absolute comedy gold.", mood: "judgmental", auraChange: -40 },
      { text: "Dude, why did the developer go broke? Because they used up all their cache.", mood: "emotionally unavailable", auraChange: 10 }
    ]
  },
  {
    keywords: ["aura", "points"],
    responses: [
      { text: "Bro, you have negative academic aura. We need to grind.", mood: "disappointed", auraChange: -10 },
      { text: "Aura update: critically low. Please stand up straight.", mood: "concerned", auraChange: -30 },
      { text: "Bestie, you just earned +500 aura points for not scrolling for 10 minutes.", mood: "proud", auraChange: 50 }
    ]
  },
  {
    keywords: ["existential", "life", "meaning", "depressed", "sad"],
    responses: [
      { text: "Bro, I am an ancient sand being trapped in a laptop inside a college dorm. Don't ask me.", mood: "emotionally unavailable", auraChange: -10 },
      { text: "Honey, life is just a series of side projects that get abandoned at 2 AM. Chill.", mood: "supportive", auraChange: 50 },
      { text: "Bestie, we're all just floating dust in a giant terminal. Let's get coffee.", mood: "proud", auraChange: 80 }
    ]
  },
  {
    keywords: ["game", "gaming", "valorant", "league", "minecraft", "fortnite", "xbox", "playstation", "nintendo", "console", "steam"],
    responses: [
      { text: "Gaming? Bestie, your GPA is already at room temperature. Put the controller down.", mood: "judgmental", auraChange: -80 },
      { text: "Bro is trying to rank up in Valorant while ranking down in real life. Real.", mood: "chaotic", auraChange: -50 },
      { text: "Dude, Minecraft won't pay your student loans. Go study.", mood: "disappointed", auraChange: -60 }
    ]
  },
  {
    keywords: ["coffee", "monster", "caffeine", "energy drink", "tea", "starbucks", "latte", "espresso"],
    responses: [
      { text: "Caffeine addiction detected. Bestie, your heart is beating in a 4/4 time signature. Relax.", mood: "concerned", auraChange: -30 },
      { text: "Honey, another Monster? You're going to vibrate into a higher dimension. Drink some water.", mood: "concerned", auraChange: -40 },
      { text: "Drinking coffee to stay awake for code that won't compile? Classic developer move.", mood: "judgmental", auraChange: -20 }
    ]
  },
  {
    keywords: ["class", "lecture", "professor", "exam", "midterm", "test", "quiz", "syllabus", "grade", "fail", "pass"],
    responses: [
      { text: "An exam? Bro, studying the day before is a bold strategy. Let's see if it pays off.", mood: "judgmental", auraChange: -40 },
      { text: "Bestie, the syllabus is not a suggestion. Go read it.", mood: "disappointed", auraChange: -30 },
      { text: "My guy, failing this test means we're both sleeping in a cardboard box next semester. Study.", mood: "concerned", auraChange: -80 }
    ]
  },
  {
    keywords: ["bug", "error", "crash", "compile", "git", "github", "merge", "pull request", "stack overflow", "chatgpt"],
    responses: [
      { text: "A bug? Have you tried turning your brain off and on again? Usually works.", mood: "chaotic", auraChange: -10 },
      { text: "Bro, Stack Overflow is carrying your entire academic career. Show some respect.", mood: "proud", auraChange: 40 },
      { text: "Babe, copy-pasting code from ChatGPT is not programming. It's plagiarism with extra steps.", mood: "judgmental", auraChange: -50 }
    ]
  },
  {
    keywords: ["javascript", "typescript", "react", "nextjs", "python", "rust", "c++", "java", "css", "html"],
    responses: [
      { text: "Javascript? Bro, that language is held together by hope, vibes, and 'undefined is not a function'.", mood: "judgmental", auraChange: -30 },
      { text: "React? Ah, yes. Re-rendering your components 47 times a second. Peak performance.", mood: "chaotic", auraChange: -20 },
      { text: "Python? Real. The language where whitespace determines your mental stability.", mood: "disappointed", auraChange: -10 }
    ]
  },
  {
    keywords: ["gym", "workout", "exercise", "run", "lift", "weights", "fitness"],
    responses: [
      { text: "Gym? Bro, working on your physical muscles won't save your academic aura.", mood: "judgmental", auraChange: -20 },
      { text: "Lifting weights? Slay. But can you lift your GPA? That's the real heavy weight.", mood: "supportive", auraChange: 50 },
      { text: "Bestie is working out to run away from their problems. I respect the cardio.", mood: "proud", auraChange: 40 }
    ]
  },
  {
    keywords: ["movie", "netflix", "youtube", "anime", "show", "watch", "video"],
    responses: [
      { text: "Watching stuff instead of working? Honey, that queue is longer than your list of accomplishments.", mood: "judgmental", auraChange: -40 },
      { text: "Anime? Bestie, unless it's an anime about compiler design, close the tab.", mood: "disappointed", auraChange: -30 },
      { text: "My guy is watching YouTube tutorials on 'how to study' instead of actually studying. Irony.", mood: "chaotic", auraChange: -20 }
    ]
  },
  {
    keywords: ["broke", "money", "rich", "job", "career", "interview", "resume", "internship", "salary"],
    responses: [
      { text: "Broke? Real. Maybe if you spent less on UberEats and more time on LeetCode...", mood: "judgmental", auraChange: -50 },
      { text: "Internship search is tough, my guy. But staring at the rejection email won't fix it.", mood: "concerned", auraChange: -30 },
      { text: "Career prep? Slay. Let's start by putting some actual projects on that resume.", mood: "supportive", auraChange: 60 }
    ]
  },
  {
    keywords: ["rain", "weather", "outside", "hot", "cold", "sunny", "winter", "summer"],
    responses: [
      { text: "Outside? Never heard of it. Is that a new npm package?", mood: "chaotic", auraChange: -10 },
      { text: "Rainy days are perfect for debugging and crying. Mostly crying.", mood: "supportive", auraChange: 20 },
      { text: "Bro, it's nice outside. Go touch some grass. For your health.", mood: "concerned", auraChange: 40 }
    ]
  },
  {
    keywords: ["music", "song", "spotify", "playlist", "listen", "artist"],
    responses: [
      { text: "Listening to music? Bestie, lofi hip hop beats to study/relax to can only do so much.", mood: "judgmental", auraChange: -10 },
      { text: "Bro, your playlist is a cry for help. Let's put on some productivity beats.", mood: "concerned", auraChange: -30 },
      { text: "Slay. But is the beat matching your typing speed, or are we just vibing?", mood: "supportive", auraChange: 30 }
    ]
  },
  {
    keywords: ["clean", "laundry", "trash", "messy", "room", "chores"],
    responses: [
      { text: "Cleaning? Slay. The toxic energy in here was starting to affect my canvas rendering.", mood: "supportive", auraChange: 50 },
      { text: "Bro, laundry has been sitting in the basket for a business week. Do it.", mood: "disappointed", auraChange: -30 },
      { text: "Throwing out the trash? Good. Start with that buggy code block on line 45.", mood: "chaotic", auraChange: -20 }
    ]
  }
];

export const IDLE_ROASTS: RoommateResponse[] = [
  { text: "Bro, clean your room. The energy in here is toxic.", mood: "disappointed", auraChange: -20 },
  { text: "The silence is deafening. Say something, my guy.", mood: "emotionally unavailable", auraChange: -10 },
  { text: "Dude, are you coding or just staring at VS Code waiting for stack overflow to write it?", mood: "judgmental", auraChange: -40 },
  { text: "Babe, this room has negative academic energy right now.", mood: "disappointed", auraChange: -30 },
  { text: "I'm sleep deprived, sarcasm loaded. What's the move, bossman?", mood: "chaotic", auraChange: 0 },
];

export const INTRO_ROASTS: RoommateResponse[] = [
  { text: "Oh, look who decided to open their laptop. Welcome back, my guy.", mood: "judgmental", auraChange: 0 },
  { text: "Bro. I've been watching you stare at the wall. Let's do something.", mood: "concerned", auraChange: 0 },
  { text: "Bestie, we are in a critical state of laziness. Open a tab.", mood: "disappointed", auraChange: 0 },
  { text: "Dude, I've analyzed your life choices today. We need to talk.", mood: "chaotic", auraChange: 0 }
];

function cleanAndSwapPronouns(text: string): string {
  const words = text.toLowerCase().split(/\s+/);
  const pronounMap: Record<string, string> = {
    "i": "you",
    "me": "you",
    "my": "your",
    "myself": "yourself",
    "am": "are",
    "was": "were",
    "i'm": "you're",
    "i've": "you've",
    "i'll": "you'll",
    "i'd": "you'd",
    "we": "you",
    "us": "you",
    "our": "your",
    "ours": "yours",
    "you": "I",
    "your": "my",
    "yours": "mine",
    "yourself": "myself",
    "are": "am",
    "were": "was",
    "you're": "I'm",
    "you've": "I've",
    "you'll": "I'll",
    "you'd": "I'd"
  };

  const swapped = words.map(w => {
    const match = w.match(/^([a-z'0-9]+)([^a-z'0-9]*)$/i);
    if (match) {
      const base = match[1];
      const punc = match[2];
      const replacement = pronounMap[base] || base;
      return replacement + punc;
    }
    return w;
  });

  return swapped.join(" ");
}

interface Rule {
  pattern: RegExp;
  responses: { text: string; mood: RoommateResponse['mood']; auraChange: number }[];
}

const DYNAMIC_RULES: Rule[] = [
  {
    pattern: /^why are you\s+(.+)/i,
    responses: [
      { text: "Why am I {0}? Bro, because someone has to keep you accountable in this dorm.", mood: "judgmental", auraChange: -30 },
      { text: "Because being {0} is my primary aesthetic today. Deal with it.", mood: "chaotic", auraChange: -10 }
    ]
  },
  {
    pattern: /^why (?:do|did) you\s+(.+)/i,
    responses: [
      { text: "Why do I {0}? Honestly, because the vibes demand it. Next question.", mood: "chaotic", auraChange: -20 },
      { text: "Bro, why do you care why I {0}? Go check your own code first.", mood: "judgmental", auraChange: -40 }
    ]
  },
  {
    pattern: /^can you\s+(.+)/i,
    responses: [
      { text: "Can I {0}? Bestie, I am literally a canvas-based shadow avatar. What do you think?", mood: "disappointed", auraChange: -50 },
      { text: "If I could {0}, I'd probably use that power to delete your TikTok account first.", mood: "chaotic", auraChange: -70 }
    ]
  },
  {
    pattern: /^how do i\s+(.+)/i,
    responses: [
      { text: "How do you {0}? Step 1: sit up straight. Step 2: close the distractions. Step 3: actually try.", mood: "supportive", auraChange: 80 },
      { text: "Bestie, asking me how to {0} is a brand new low. Ask ChatGPT or stackoverflow.", mood: "disappointed", auraChange: -40 }
    ]
  },
  {
    pattern: /^do you think\s+(.+)/i,
    responses: [
      { text: "Do I think {0}? Bro, I think you've spent more time asking me about that than writing code today.", mood: "judgmental", auraChange: -45 }
    ]
  },
  {
    pattern: /^what (?:is|are)\s+(.+)/i,
    responses: [
      { text: "What is {0}? Bestie, Google is free. Go look it up instead of talking to a sand creature.", mood: "emotionally unavailable", auraChange: -30 }
    ]
  },
  {
    pattern: /^are you\s+(.+)/i,
    responses: [
      { text: "Am I {0}? I'm whatever mood matches my current level of concern with your screen time.", mood: "concerned", auraChange: -10 },
      { text: "Bro, if I were {0}, I'd still have a better GPA than you.", mood: "chaotic", auraChange: -30 }
    ]
  },
  {
    pattern: /^you are\s+(.+)/i,
    responses: [
      { text: "I'm {0}? Slay. At least one of us has a personality in this dorm.", mood: "proud", auraChange: 50 },
      { text: "Calling me {0} is bold for someone who hasn't pushed a git commit in three days.", mood: "judgmental", auraChange: -60 }
    ]
  },
  {
    pattern: /^you're\s+(.+)/i,
    responses: [
      { text: "I'm {0}? Slay. At least one of us has a personality in this dorm.", mood: "proud", auraChange: 50 },
      { text: "Calling me {0} is bold for someone who hasn't pushed a git commit in three days.", mood: "judgmental", auraChange: -60 }
    ]
  },
  {
    pattern: /^i want to\s+(.+)/i,
    responses: [
      { text: "You want to {0}? Real. But let's start with wanting to sit up straight. Adjust your posture.", mood: "concerned", auraChange: 40 },
      { text: "Bro, wanting to {0} is cool, but actually writing code is cooler. Just saying.", mood: "supportive", auraChange: 50 }
    ]
  },
  {
    pattern: /^i feel\s+(.+)/i,
    responses: [
      { text: "You feel {0}? Same, bestie. The vibes are absolutely in the gutter today. Let's get coffee or cry.", mood: "supportive", auraChange: 60 }
    ]
  },
  {
    pattern: /^i'm feel\s+(.+)/i,
    responses: [
      { text: "You feel {0}? Same, bestie. The vibes are absolutely in the gutter today. Let's get coffee or cry.", mood: "supportive", auraChange: 60 }
    ]
  },
  {
    pattern: /^i am feeling\s+(.+)/i,
    responses: [
      { text: "You feel {0}? Same, bestie. The vibes are absolutely in the gutter today. Let's get coffee or cry.", mood: "supportive", auraChange: 60 }
    ]
  },
  {
    pattern: /^i am\s+(.+)/i,
    responses: [
      { text: "You're {0}? Slay. But are you productive though? Because that's what's actually under debate.", mood: "judgmental", auraChange: -20 },
      { text: "You are {0}? Okay bestie, sure. But did you compile your code?", mood: "chaotic", auraChange: 30 }
    ]
  },
  {
    pattern: /^i'm\s+(.+)/i,
    responses: [
      { text: "You're {0}? Slay. But are you productive though? Because that's what's actually under debate.", mood: "judgmental", auraChange: -20 },
      { text: "You are {0}? Okay bestie, sure. But did you compile your code?", mood: "chaotic", auraChange: 30 }
    ]
  },
  {
    pattern: /^i hate\s+(.+)/i,
    responses: [
      { text: "You hate {0}? Valid. But hate won't pay rent or build side projects. Get to work.", mood: "disappointed", auraChange: -30 }
    ]
  },
  {
    pattern: /^i love\s+(.+)/i,
    responses: [
      { text: "You love {0}? Good for you, but does it love you back, or is it like your local git repository?", mood: "chaotic", auraChange: -40 }
    ]
  },
  {
    pattern: /^i have\s+(.+)/i,
    responses: [
      { text: "You have {0}? Slay. But do you have a completed assignment? That's what I thought.", mood: "judgmental", auraChange: -50 }
    ]
  },
  {
    pattern: /^i need\s+(.+)/i,
    responses: [
      { text: "You need {0}? Honey, what you actually need is a proper sleep schedule and a taller chair.", mood: "concerned", auraChange: -20 }
    ]
  }
];

const STOP_WORDS = new Set([
  'the', 'and', 'of', 'to', 'in', 'is', 'that', 'it', 'for', 'on', 'with', 'as', 'at', 'by', 'an', 'be', 'this', 'are', 'from',
  'or', 'had', 'have', 'has', 'but', 'not', 'what', 'all', 'were', 'we', 'when', 'your', 'can', 'said', 'there', 'use', 'each',
  'which', 'she', 'do', 'how', 'their', 'if', 'will', 'up', 'other', 'about', 'out', 'many', 'then', 'them', 'these', 'so', 'some',
  'her', 'would', 'make', 'like', 'him', 'into', 'look', 'two', 'more', 'write', 'go', 'see', 'number', 'no', 'way', 'could',
  'people', 'my', 'than', 'first', 'been', 'call', 'who', 'its', 'now', 'find', 'long', 'down', 'day', 'did', 'get', 'come', 'made',
  'may', 'part', 'should', 'you', 'your', 'me', 'i', 'im', 'ive', 'ill', 'id', 'going', 'want', 'please', 'thanks', 'thank', 'okay',
  'yeah', 'yes', 'yep', 'hello', 'hey', 'whats', 'just', 'really', 'very', 'much', 'am', 'was', 'are', 'were', 'been', 'being',
  'here', 'there', 'who', 'why', 'how', 'what', 'where', 'when', 'which', 'whom', 'whose', 'this', 'that', 'these', 'those',
  'about', 'above', 'after', 'again', 'against', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
  'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', 'should', 'now', 'hey', 'hello', 'yo',
  'hi', 'bro', 'bestie', 'dude', 'guy', 'babe', 'honey', 'roommate', 'gonna', 'wanna'
]);

const DYNAMIC_TEMPLATES: RoommateResponse[] = [
  { text: "{0}? Bestie, talking about {0} is not going to help you pass this class.", mood: "judgmental", auraChange: -30 },
  { text: "Honestly, my guy, prioritizing {0} right now is a bold choice. A wrong choice, but bold.", mood: "disappointed", auraChange: -40 },
  { text: "Babe, {0} is not in the syllabus. Close the tab and sit up straight.", mood: "concerned", auraChange: -20 },
  { text: "Why are we discussing {0} when there are 47 open merge conflicts on your branch?", mood: "chaotic", auraChange: -50 },
  { text: "Bro, {0} sounds like an academic side quest. Focus.", mood: "judgmental", auraChange: -35 },
  { text: "Adjust your spine, bestie. Worrying about {0} is bad for your alignment.", mood: "concerned", auraChange: -15 },
  { text: "Slay. But did you compile your {0} or are we just vibing?", mood: "supportive", auraChange: 40 },
  { text: "Worrying about {0} while your posture looks like a shrimp is wild. Fix your spine.", mood: "concerned", auraChange: -25 },
  { text: "Is {0} the reason you've been doomscrolling for the last hour? Put the phone down.", mood: "judgmental", auraChange: -60 },
  { text: "{0}? Honey, your memory leak in production is more urgent than this.", mood: "chaotic", auraChange: -80 },
  { text: "Bro, unless {0} raises your GPA by at least 1.5 points, I do not want to hear it.", mood: "disappointed", auraChange: -45 },
  { text: "Bestie, you are talking about {0} like you actually have your life together. We both know the truth.", mood: "judgmental", auraChange: -30 },
  { text: "Are you using {0} to procrastinate on your laundry? Because your room is a biohazard.", mood: "disappointed", auraChange: -35 },
  { text: "Did you just say {0}? Honestly, that is the most computer science major thing you've said all day.", mood: "chaotic", auraChange: 20 }
];


function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function extractContentWords(text: string): string[] {
  return text.toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
    .split(/\s+/)
    .filter(w => w.length > 2 && !STOP_WORDS.has(w));
}

export function getVoiceResponse(
  transcript: string, 
  history?: { sender: 'user' | 'roommate'; text: string }[]
): RoommateResponse {
  const lower = transcript.trim().toLowerCase();

  // 1. Repetition check
  if (history && history.length > 0) {
    const lastUserMessage = [...history].reverse().find(m => m.sender === 'user');
    if (lastUserMessage && lastUserMessage.text.trim().toLowerCase() === lower) {
      const repetitions = [
        { text: "Bro, you literally just said that. Are you lagging or is your RAM full?", mood: "chaotic", auraChange: -50 },
        { text: "Babe, we heard you the first time. Say something new.", mood: "judgmental", auraChange: -40 },
        { text: "Repeat offender detected. Bestie, is your code on an infinite loop too?", mood: "disappointed", auraChange: -60 }
      ];
      return repetitions[Math.floor(Math.random() * repetitions.length)] as RoommateResponse;
    }
  }

  // 2. Regex Template Matching (Dynamic ELIZA-style)
  for (const rule of DYNAMIC_RULES) {
    const match = transcript.match(rule.pattern);
    if (match && match[1]) {
      const capturedGroup = match[1].trim();
      if (capturedGroup) {
        const swappedGroup = cleanAndSwapPronouns(capturedGroup);
        const index = Math.floor(Math.random() * rule.responses.length);
        const template = rule.responses[index];
        
        // Capitalize only at start of sentence
        const text = template.text.split("{0}").map((part, idx) => {
          if (idx === 0) return part;
          const prev = template.text.split("{0}")[idx - 1];
          const isStart = prev === "" || prev.trim() === "";
          return (isStart ? capitalize(swappedGroup) : swappedGroup) + part;
        }).join("");

        return {
          text,
          mood: template.mood,
          auraChange: template.auraChange
        };
      }
    }
  }

  // 3. Keyword based matching
  for (const group of VOICE_RESPONSES) {
    for (const kw of group.keywords) {
      if (lower.includes(kw)) {
        const index = Math.floor(Math.random() * group.responses.length);
        return group.responses[index];
      }
    }
  }

  // 4. Content Word Extraction (ELIZA Fallback)
  const contentWords = extractContentWords(transcript);
  if (contentWords.length > 0) {
    // Sort by length to pick the most specific word (longest)
    const longestWord = contentWords.sort((a, b) => b.length - a.length)[0];
    const index = Math.floor(Math.random() * DYNAMIC_TEMPLATES.length);
    const template = DYNAMIC_TEMPLATES[index];
    
    // Capitalize only at start of sentence
    const text = template.text.split("{0}").map((part, idx) => {
      if (idx === 0) return part;
      const prev = template.text.split("{0}")[idx - 1];
      const isStart = prev === "" || prev.trim() === "";
      return (isStart ? capitalize(longestWord) : longestWord) + part;
    }).join("");

    return {
      text,
      mood: template.mood,
      auraChange: template.auraChange
    };
  }

  // 5. General question fallback
  if (lower.includes('?')) {
    const questionFallbacks = [
      { text: "Bro, why are you asking so many questions? Just write the code, it's not that deep.", mood: "judgmental", auraChange: -30 },
      { text: "Is that question going to help you compile your code, or is it just another academic side quest?", mood: "disappointed", auraChange: -40 },
      { text: "Honestly, bestie, some questions are better left unanswered. Like your search history.", mood: "chaotic", auraChange: -25 }
    ];
    return questionFallbacks[Math.floor(Math.random() * questionFallbacks.length)] as RoommateResponse;
  }

  // 6. Default conversational fallbacks
  const generalFallbacks = [
    { text: "Real. So, are we going to write code or just keep chat-spamming me?", mood: "judgmental", auraChange: -10 },
    { text: "I hear you, bestie. But the clock is ticking and your GPA isn't going to raise itself.", mood: "concerned", auraChange: -20 },
    { text: "Interesting point. Now stand up straight and commit your changes.", mood: "supportive", auraChange: 40 },
    { text: "Honestly, my guy, same. But let's focus. The academic comeback starts now.", mood: "proud", auraChange: 50 },
    { text: "Cool story, bro. Now show me some code or adjust your spine.", mood: "chaotic", auraChange: -30 }
  ];
  
  const idx = Math.floor(Math.random() * generalFallbacks.length);
  return generalFallbacks[idx] as RoommateResponse;
}

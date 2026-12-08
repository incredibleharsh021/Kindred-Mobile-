/** Interest taxonomy used by onboarding. Keep suggestions here, not inside screens. */
export const INTEREST_CATEGORIES = [
  'Movies', 'TV', 'Music', 'Gaming', 'Internet', 'Art',
  'Tech', 'Sports', 'Fitness', 'Food', 'Travel', 'Fashion',
];

export const SUB_INTERESTS: Record<string, string[]> = {
  Movies: ['Sci-Fi', 'Horror', 'Indie Films', 'Documentaries', 'Animation', 'Thrillers', 'Bollywood Classics'],
  TV: ['Sitcoms', 'Drama', 'Reality TV', 'Anime', 'Documentaries', 'K-Dramas', 'Crime'],
  Gaming: ['RPGs', 'Indie Games', 'FPS', 'Strategy', 'Souls-like', 'Co-op', 'Speedrunning'],
  Music: ['Indie Rock', 'Electronic', 'Hip Hop', 'Jazz', 'K-Pop', 'Lo-fi', 'Classical'],
  Internet: ['Memes', 'Social Media', 'YouTube', 'Streaming', 'Web Series', 'Podcasts', 'Newsletters'],
  Art: ['Digital Art', 'Photography', 'Street Art', 'Illustration', 'Design', 'Calligraphy', 'Sketching'],
  Tech: ['AI/ML', 'Web Dev', 'Mobile Apps', 'Open Source', 'Cybersecurity', 'Robotics', 'Competitive Programming'],
  Sports: ['Cricket', 'Football', 'Basketball', 'Badminton', 'E-Sports', 'Table Tennis', 'Chess'],
  Fitness: ['Gym', 'Yoga', 'Running', 'Cycling', 'Martial Arts', 'Swimming', 'Calisthenics'],
  Food: ['Coffee', 'Baking', 'Cooking', 'Restaurants', 'Vegan', 'Street Food', 'Chai'],
  Travel: ['Backpacking', 'Road Trips', 'Photography', 'Solo Travel', 'Adventure', 'Trekking', 'Heritage Sites'],
  Fashion: ['Streetwear', 'Vintage', 'Sustainable', 'Sneakers', 'Thrifting', 'Ethnic Wear', 'Accessories'],
};

/**
 * Spotify-style branching similarity map: tapping any interest pops up
 * closely related niche tags right below so users can explore organically.
 */
export const RELATED_INTERESTS: Record<string, string[]> = {
  // Movies & TV
  'Sci-Fi': ['Cyberpunk', 'Space Opera', 'Time Travel', 'Dune', 'Arrival', 'Black Mirror'],
  Horror: ['Psychological Horror', 'Found Footage', 'A24 Films', 'True Crime', 'Stephen King'],
  'Indie Films': ['A24 Films', 'Film Festivals', 'Cinematography', 'Soundtracks', 'World Cinema'],
  Documentaries: ['Nature Docs', 'History', 'Science Explainers', 'True Crime', 'Biographies'],
  Animation: ['Studio Ghibli', 'Anime', 'Stop Motion', 'Pixar', 'Character Design'],
  Thrillers: ['Mystery', 'Plot Twists', 'Noir', 'Crime', 'Mind-Benders'],
  'Bollywood Classics': ['90s Nostalgia', 'Indie Hindi', 'Soundtracks', 'Retro Cinema'],
  Sitcoms: ['Comfort Shows', 'Mockumentary', 'Stand-up Comedy', 'Late Night'],
  Anime: ['Studio Ghibli', 'Manga', 'J-Pop', 'Cosplay', 'Animation'],
  'K-Dramas': ['K-Pop', 'Ost Playlists', 'Romantic Comedy', 'Slice of Life'],
  // Gaming
  RPGs: ['Story-Rich', 'Fantasy Lore', 'D&D', 'Open World', 'Character Builds'],
  'Indie Games': ['Cozy Games', 'Hollow Knight', 'Outer Wilds', 'Pixel Art', 'Game Jams'],
  FPS: ['Valorant', 'Tactical Shooters', 'E-Sports', 'Co-op'],
  Strategy: ['Chess', 'Board Games', 'Civilization', 'Puzzle Games', 'Sci-Fi'],
  'Souls-like': ['Elden Ring', 'Dark Fantasy', 'Boss Runs', 'Challenge Runs'],
  'Co-op': ['Board Games', 'Minecraft', 'Overcooked', 'Discord Hangouts'],
  // Music
  'Indie Rock': ['Vinyl', 'Live Gigs', 'Bedroom Pop', 'Acoustic', 'Lyrics'],
  Electronic: ['Synthwave', 'Ambient', 'Lo-fi', 'Music Production', 'Festivals'],
  'Hip Hop': ['Beatmaking', 'Lyricism', 'R&B', 'Freestyle', 'Sneakers'],
  Jazz: ['Vinyl', 'Coffee', 'Blues', 'Acoustic', 'Late Night'],
  'Lo-fi': ['Study Beats', 'Ambient', 'Rain Sounds', 'Chai', 'Night Walks'],
  'K-Pop': ['Dance Covers', 'K-Dramas', 'Pop', 'Concerts'],
  // Art & Internet
  Photography: ['Street Photo', 'Film Cameras', 'Golden Hour', 'Editing', 'Travel'],
  'Digital Art': ['Procreate', 'Illustration', 'Pixel Art', '3D Modeling', 'UI Design'],
  Design: ['UI/UX', 'Typography', 'Minimalism', 'Product Design', 'Sketching'],
  Podcasts: ['Tech Talks', 'Storytelling', 'Philosophy', 'Comedy', 'Audiobooks'],
  Memes: ['Shitposting', 'Web Comics', 'YouTube', 'Late Night'],
  // Tech
  'AI/ML': ['LLMs', 'Computer Vision', 'Hackathons', 'Research Papers', 'Python'],
  'Web Dev': ['React', 'UI Design', 'Side Projects', 'Open Source', 'Hackathons'],
  Robotics: ['Arduino', 'Drones', 'Hardware', 'Embedded', 'Hackathons'],
  'Open Source': ['Linux', 'Side Projects', 'GitHub', 'Hackathons', 'Systems'],
  'Competitive Programming': ['Algorithms', 'Chess', 'Math Puzzles', 'Hackathons'],
  // Sports & Fitness
  Cricket: ['IPL', 'Night Matches', 'Sports Trivia', 'Table Tennis'],
  Football: ['FIFA', 'Premier League', 'Evening Turf', 'World Cup'],
  Badminton: ['Morning Courts', 'Table Tennis', 'Fitness', 'Doubles'],
  Chess: ['Bullet Chess', 'Puzzles', 'Strategy', 'Board Games'],
  Running: ['5K Morning', 'Campus Trails', 'Playlists', 'Cycling'],
  Yoga: ['Mindfulness', 'Journaling', 'Meditation', 'Calm Mornings'],
  // Food, Travel, Fashion
  Coffee: ['Cold Brew', 'Campus Cafes', 'Pour Over', 'Chai', 'Late Night'],
  Chai: ['Tapri Talks', 'Rainy Evenings', 'Biscuits', 'Late Night', 'Coffee'],
  Baking: ['Sourdough', 'Desserts', 'Cooking', 'Cafes'],
  'Street Food': ['Night Canteen', 'Chai', 'Food Walks', 'Spicy Food'],
  Trekking: ['Weekend Trips', 'Sunrise Points', 'Camping', 'Photography'],
  'Road Trips': ['Playlists', 'Backpacking', 'Hostel Friends', 'Travel'],
  Thrifting: ['Vintage', 'Streetwear', 'Sustainable', 'Tote Bags'],
  Sneakers: ['Streetwear', 'Hip Hop', 'Basketball', 'Vintage'],
};

/** Get Spotify-style related suggestions for any selected interest. */
export function getSimilarInterests(seed: string, alreadySelected: string[]): string[] {
  const selectedLower = new Set(alreadySelected.map(s => s.toLowerCase()));
  const direct = RELATED_INTERESTS[seed] ?? SUB_INTERESTS[seed] ?? [];

  if (direct.length > 0) {
    return direct.filter(item => !selectedLower.has(item.toLowerCase()));
  }

  // Fallback: find any category whose sub-interests include `seed`, or sibling tags.
  for (const [cat, subs] of Object.entries(SUB_INTERESTS)) {
    if (subs.some(s => s.toLowerCase() === seed.toLowerCase())) {
      return [cat, ...subs].filter(
        item => item.toLowerCase() !== seed.toLowerCase() && !selectedLower.has(item.toLowerCase())
      ).slice(0, 6);
    }
  }

  // Gentle general campus fallback for custom user-added interests.
  return ['Late Night', 'Campus Cafes', 'Weekend Trips', 'Side Projects', 'Playlists']
    .filter(item => !selectedLower.has(item.toLowerCase()));
}

/** Max custom interest length. */
export const CUSTOM_INTEREST_MAX = 24;

/** Friendly pseudonyms for the username step. */
const ADJECTIVES = ['night', 'quiet', 'cosmic', 'paper', 'velvet', 'lunar', 'misty', 'neon', 'amber', 'wandering'];
const NOUNS = ['owl', 'fox', 'comet', 'reader', 'sparrow', 'pixel', 'tide', 'lantern', 'otter', 'echo'];
export function suggestUsername(): string {
  const a = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const n = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  return `${a}_${n}_${Math.floor(10 + Math.random() * 90)}`;
}

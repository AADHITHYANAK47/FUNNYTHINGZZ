export interface StoryUniverseRichMeta {
  slug: string;
  name: string;
  filterLabel: string;
  genre: string;
  tagline: string;
  description: string;
  tone: string;
  themes: string[];
  episodeFormat: string;
  accentClass: string;
  glowColor: string;
  coverArt: string;
  coverBanner: string;
}

export const STORY_UNIVERSE_CATALOG: StoryUniverseRichMeta[] = [
  {
    slug: 'mystery-bike-stories',
    name: 'Mystery Bike Stories',
    filterLabel: 'Mystery Bike',
    genre: 'AI Thriller & Urban Legend',
    tagline: 'Midnight highways, phantom headlights & cliffhanger twists.',
    description:
      'High-voltage Tamil AI thriller universe centered on nocturnal rides, supernatural urban legends, and razor-sharp suspense twists built for binge-worthy Shorts.',
    tone: 'Dark Neon • Suspense • High Tempo',
    themes: ['Midnight Thriller', 'Supernatural Twist', 'Tamil Narration'],
    episodeFormat: '60s–90s Episodic Thriller Reels',
    accentClass: 'from-cyan-400 to-violet-500',
    glowColor: 'rgba(56, 189, 248, 0.35)',
    coverArt: '/assets/covers/mystery-bike-art.png',
    coverBanner: '/assets/covers/mystery-bike-16x9.png',
  },
  {
    slug: 'sheru-bhai-stories',
    name: 'Sheru Bhai Stories',
    filterLabel: 'Sheru Bhai',
    genre: 'AI Comedy & Mass Action',
    tagline: 'Swagger, punch dialogues & unstoppable mass comedy.',
    description:
      'Bold comedy-action AI storytelling packed with punchy Tamil humor, larger-than-life attitude, and unexpected comedic turns.',
    tone: 'Royal Gold • Mass Comedy • Energetic',
    themes: ['Punch Dialogues', 'Mass Humor', 'Character Chaos'],
    episodeFormat: '45s–75s Comedy-Action Drops',
    accentClass: 'from-amber-400 to-orange-500',
    glowColor: 'rgba(250, 204, 21, 0.35)',
    coverArt: '/assets/covers/sheru-bhai-art.png',
    coverBanner: '/assets/covers/sheru-bhai-16x9.png',
  },
  {
    slug: 'biryani-world',
    name: 'Biryani World',
    filterLabel: 'Biryani World',
    genre: 'AI Food Fantasy',
    tagline: 'Saffron skies, cosmic spice & street-style culinary magic.',
    description:
      'Playful food-fantasy AI episodes celebrating flavor, aromatic South Indian street banter, and wildly imaginative culinary adventures.',
    tone: 'Saffron Glow • Playful • Mouth-Watering',
    themes: ['Food Fantasy', 'Tamil Humor', 'Vibrant Visuals'],
    episodeFormat: '30s–60s Visual Fantasy Shorts',
    accentClass: 'from-amber-400 to-fuchsia-500',
    glowColor: 'rgba(245, 158, 11, 0.35)',
    coverArt: '/assets/covers/biryani-world-art.png',
    coverBanner: '/assets/covers/biryani-world-16x9.png',
  },
  {
    slug: 'love-world',
    name: 'Love World',
    filterLabel: 'Love World',
    genre: 'AI Romance & Drama',
    tagline: 'Starlight emotion, heartfelt destiny & poetic Tamil visuals.',
    description:
      'Cinematic romance and heartfelt Tamil AI shorts exploring love, emotional longing, destiny, and luminous visual storytelling.',
    tone: 'Magenta Dream • Emotional • Poetic',
    themes: ['Heartfelt Romance', 'Visual Poetry', 'Emotional Score'],
    episodeFormat: '45s–75s Romantic Micro-Dramas',
    accentClass: 'from-pink-400 to-purple-500',
    glowColor: 'rgba(244, 114, 182, 0.35)',
    coverArt: '/assets/covers/love-world-art.png',
    coverBanner: '/assets/covers/love-world-16x9.png',
  },
  {
    slug: 'time-machine-love-story',
    name: 'Time Machine Love Story',
    filterLabel: 'Time Machine',
    genre: 'AI Sci-Fi Romance',
    tagline: 'Crossing timelines for one second chance at destiny.',
    description:
      'Sci-fi romantic saga blending glowing clockwork portals and time-travel paradoxes with deeply emotional Tamil narrative beats.',
    tone: 'Chrono Blue • Sci-Fi • Emotional',
    themes: ['Time Travel', 'Sci-Fi Saga', 'Serialized Arc'],
    episodeFormat: 'Multi-Part Serialized AI Reels',
    accentClass: 'from-sky-400 to-fuchsia-500',
    glowColor: 'rgba(96, 165, 250, 0.35)',
    coverArt: '/assets/covers/time-machine-art.png',
    coverBanner: '/assets/covers/time-machine-love-story-16x9.png',
  },
  {
    slug: 'ayyappa-ai-stories',
    name: 'Ayyappa AI Stories',
    filterLabel: 'Ayyappa',
    genre: 'AI Devotional Storytelling',
    tagline: 'Serene sacred radiance, reverence & cultural devotion.',
    description:
      'Respectful devotional AI visual stories crafted with serene temple twilight imagery, traditional reverence, and Tamil cultural storytelling.',
    tone: 'Sacred Gold • Serene • Respectful',
    themes: ['Devotional Lore', 'Cultural Heritage', 'Serene Visuals'],
    episodeFormat: '45s–90s Devotional Visual Stories',
    accentClass: 'from-yellow-300 to-amber-600',
    glowColor: 'rgba(250, 204, 21, 0.3)',
    coverArt: '/assets/covers/ayyappa-art.png',
    coverBanner: '/assets/covers/ayyappa-ai-stories-16x9.png',
  },
  {
    slug: 'other-ai-entertainment',
    name: 'Other AI Entertainment',
    filterLabel: 'Other',
    genre: 'Experimental & Bonus AI Shorts',
    tagline: 'Fresh visual experiments, comedy skits & trending concepts.',
    description:
      'Standalone Tamil AI entertainment shorts, experimental visual worlds, and bonus creative episodes beyond the main six universes.',
    tone: 'Holographic Violet • Experimental • Bold',
    themes: ['Visual Experiments', 'Viral Concepts', 'Creative Drops'],
    episodeFormat: '30s–60s Standalone Shorts',
    accentClass: 'from-violet-400 to-pink-500',
    glowColor: 'rgba(168, 85, 247, 0.35)',
    coverArt: '/assets/covers/other-entertainment-art.png',
    coverBanner: '/assets/covers/other-entertainment-art.png',
  },
];

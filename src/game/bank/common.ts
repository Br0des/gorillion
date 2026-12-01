import type { Answer, Category, Prompt } from '../types';
import { looseForms, normalize } from '../text';

/** Every question should accept about this many answers. */
export const ANSWERS_PER_PROMPT = 20;

/**
 * Common answers, grouped by topic. A prompt is topped up from the pool that
 * best matches its own curated answers, so the extra answers are the ones a
 * player would actually think of rather than trivia. They all sit at the Moss
 * tier: accepted, but worth the least.
 */
const POOLS: Record<string, string[]> = {
  mapName: [
    'Tutorial', 'Forest', 'City', 'Canyon', 'Caves', 'Mountains', 'Clouds', 'Basement',
    'Beach', 'Metropolis', 'Bayou', 'Mines', 'Arcade', 'Monke Blocks', 'Ghost Reactor',
    'Taiga', 'Swamp', 'Hoverpark', 'Critters', 'Share My Blocks', 'Ranked', 'Space',
    'Good Monke Mall', 'Temple', 'Crawlspace', 'Destinations', 'Nucleus', 'Attic',
    'Cave Mines', 'Deep Mines', 'Proto Mines', 'Pyramid',
  ],
  map: [
    'Tree', 'Rock', 'Stone', 'Grass', 'Stump', 'Wall', 'Treehouse', 'Picnic table', 'Branch',
    'Leaf', 'Bench', 'Mushroom', 'Sign', 'Crystal', 'Water', 'River', 'Waterfall',
    'Lantern', 'Box', 'Zipline', 'Rope', 'Tunnel', 'Bridge', 'Platform', 'Spawn',
    'Secret', 'Elevator', 'Minecart', 'Crate', 'Pillar', 'Fountain', 'Roof', 'Cave',
    'Cliff', 'Sand', 'Snow',
  ],
  mode: [
    'Tag', 'Infection', 'Huntdown', 'Freeze Tag', 'Ghost Tag', 'Prop Hunt',
    'Super Infection', 'Casual', 'Ranked', 'Monke Ball', 'Paintbrawl', 'Guardian',
    'Ambush', 'Party', 'Custom', 'Minigames', 'Super Casual', 'Hoverboard Racing',
    'Prop Haunt', 'Speedrun', '1v1',
  ],
  rule: [
    'Last one standing', 'No camping', 'No teaming', 'No mods', 'Time limit', 'One life',
    'No grabbing', 'Stay in bounds', 'Tag backs', 'No hiding', 'Sudden death',
    'Random tagger', 'No flying', 'No glitching', 'First to 10', 'No rematches',
    'Friendly fire off', 'Everyone starts', 'Host picks', 'No spawn camping',
  ],
  queue: [
    'Casual', 'Ranked', 'Competitive', 'Quick match', 'Custom', 'Private', 'Public',
    'Party', 'Solo', 'Duo', 'Squad', '1v1', 'Minigames', 'Event', 'Seasonal',
    'Ranked solo', 'Ranked duo', 'Casual solo', 'Custom lobby', 'Practice',
  ],
  win: [
    'Tag everyone', 'Survive', 'Last one standing', 'Touch the flag', 'Reach the top',
    'Finish first', 'Capture the flag', 'Score the most', 'Do not get tagged',
    'Hide until the timer', 'Complete the course', 'Get the most points',
    'Knock them off', 'Stay on the platform', 'Find the hidden item',
    'Collect the most', 'Be the last monke', 'Finish the race', 'Hold the point',
    'Win the 1v1',
  ],
  lose: [
    'Get tagged', 'Fall off', 'Time out', 'Disconnect', 'Get kicked', 'Miss the jump',
    'Get caught', 'Lose the race', 'Get last', 'Break a rule', 'Get infected',
    'Run out of time', 'Fall in the void', 'Get cornered', 'Get eliminated',
    'Get outplayed', 'Team loses', 'Miss the target', 'Get stuck', 'Give up',
  ],
  cosmetic: [
    'Hat', 'Mask', 'Badge', 'Fur', 'Paw', 'Shirt', 'Glasses', 'Wings', 'Tail', 'Horns',
    'Crown', 'Backpack', 'Shoes', 'Gloves', 'Scarf', 'Cape', 'Helmet', 'Trail',
    'Face paint', 'Skin', 'Bucket hat', 'Propeller hat', 'Hockey mask', 'Earring',
  ],
  color: [
    'Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Pink', 'Orange', 'Black', 'White',
    'Gold', 'Silver', 'Neon', 'Holographic', 'Rainbow', 'Brown', 'Gray', 'Cyan',
    'Lime', 'Magenta', 'Teal',
  ],
  material: [
    'Wood', 'Metal', 'Stone', 'Glass', 'Plastic', 'Fabric', 'Paper', 'Rubber',
    'Concrete', 'Clay', 'Ice', 'Crystal', 'Brick', 'Cloth', 'Leather', 'Foam',
    'Cardboard', 'Steel', 'Sand', 'Water', 'Snow',
  ],
  vr: [
    'Headset', 'Controller', 'Trigger', 'Grip', 'Thumbstick', 'Button', 'Battery',
    'Charger', 'Cable', 'Boundary', 'Guardian', 'Strap', 'Lens', 'Foam', 'Trackpad',
    'Haptics', 'Passthrough', 'Refresh rate', 'Field of view', 'Tracking', 'Quest',
    'Index', 'PSVR2',
  ],
  movement: [
    'Climb', 'Jump', 'Run', 'Slide', 'Swing', 'Wall run', 'Wall jump', 'Wall boost',
    'Fling', 'Launch', 'Rocket', 'Glide', 'Bounce', 'Chain jump', 'Spring jump',
    'Zipline', 'Rope', 'Ladder', 'Boost pad', 'Bunny hop', 'Fall', 'Push',
  ],
  nature: [
    'Tree', 'Rock', 'Grass', 'Water', 'Flower', 'Mushroom', 'Vine', 'Leaf', 'Branch',
    'Bush', 'Moss', 'Dirt', 'Sand', 'Snow', 'Ice', 'Crystal', 'Log', 'Fern', 'Cactus',
    'Puddle', 'Rose', 'Daisy', 'Tulip', 'Lily', 'Bird', 'Fish', 'Bug', 'Firefly',
  ],
  sky: [
    'Cloud', 'Sun', 'Moon', 'Star', 'Sky', 'Rainbow', 'Sunset', 'Sunrise', 'Fog',
    'Storm', 'Bird', 'Skybox', 'Planet', 'Aurora', 'Lightning', 'Meteor', 'Balloon',
    'Plane', 'Kite', 'Haze',
  ],
  property: [
    'Ice', 'Snow', 'Butter', 'Chocolate', 'Cheese', 'Wax', 'Candle', 'Plastic', 'Metal',
    'Glass', 'Sugar', 'Crayon', 'Glue', 'Soap', 'Rock', 'Ball', 'Trampoline', 'Spring',
    'Leaf', 'Feather', 'Balloon', 'Bubble', 'Shadow', 'Mirror',
  ],
  sound: [
    'Wind', 'Drip', 'Echo', 'Footsteps', 'Music', 'Laughter', 'Birds', 'Waterfall',
    'Crickets', 'Silence', 'Hum', 'Creak', 'Bang', 'Tag sound', 'Mic feedback',
    'Screaming', 'Splash', 'Rumble', 'Chime', 'Static',
  ],
  smell: [
    'Pine', 'Rain', 'Mud', 'Smoke', 'Salt', 'Moss', 'Flowers', 'Grass', 'Dirt',
    'Sweat', 'Rubber', 'Plastic', 'Fire', 'Food', 'Candy', 'Popcorn', 'Sea',
    'Cave air', 'Fresh air', 'Burning',
  ],
  social: [
    'Wave', 'Jump', 'Climb', 'Chat', 'Emote', 'Trade', 'Dance', 'Run', 'Hide', 'Tag',
    'Kick', 'Mute', 'Report', 'Invite', 'Friend', 'Gift', 'Team', 'Troll', 'Scream',
    'Laugh', 'Build', 'Explore', 'Chill', 'Race',
  ],
  reason: [
    'They scream', 'They spam', 'They beg', 'They are toxic', 'They have a bad mic',
    'They are young', 'They are annoying', 'They are loud', 'They are rude',
    'They break rules', 'They scam', 'They are a squeaker', 'They cheat', 'They team',
    'They troll', 'They follow you', 'They copy you', 'They ignore you', 'They are eating',
    'They beg for shiny rocks',
  ],
  place: [
    'The stump', 'Spawn', 'The mall', 'Treehouse', 'The roof', 'Tutorial', 'A zipline',
    'The skybox', 'The beach', 'The caves', 'The arcade', 'The city', 'The canyon',
    'The basement', 'Space', 'The mines', 'The temple', 'The bayou', 'The forest',
    'The attic',
  ],
  role: [
    'Squeaker', 'Tryhard', 'Casual', 'Modder', 'Speedrunner', 'Roleplayer', 'Builder',
    'Noob', 'OG', 'Sweat', 'Racer', 'Clipper', 'Streamer', 'YouTuber', 'Host',
    'Moderator', 'Lurker', 'Veteran', 'Newbie', 'Alt', 'Teammate', 'Rival',
  ],
  event: [
    'Halloween event', 'Winter event', 'Anniversary', 'Community event', 'Charity event',
    'Tournament', 'Meetup', 'Giveaway', 'Contest', 'Party', 'Update', 'Double XP',
    'Cosmetics drop', 'Dev stream', 'Fan art contest', 'Race night', 'Clan night',
    'Movie night', 'Hide and seek night', '1v1 tournament',
  ],
  season: [
    'Halloween', 'Winter', 'Spring', 'Summer', 'Autumn', 'Christmas', 'New Year',
    'Anniversary', 'Valentine\'s', 'Easter', 'Thanksgiving', 'Birthday', 'Spooky season',
    'Holiday', 'Fall', 'Snow', 'Summer event', 'Winter event', 'Spring event',
    'Anniversary event',
  ],
  skill: [
    'Practice', 'Patience', 'Timing', 'Consistency', 'Focus', 'Discipline', 'Warmup',
    'Route knowledge', 'Movement', 'Landing', 'Recovery', 'Aim', 'Speed', 'Teamwork',
    'Callouts', 'Sleep', 'Breaks', 'Setting goals', 'Watching clips', 'Reviewing mistakes',
  ],
  play: [
    'Explore', 'Build', 'Race', 'Practice', 'Chill', 'Troll', 'Dance', 'Hide', 'Tag',
    'Speedrun', '1v1', 'Trade', 'Take photos', 'Show off', 'Make friends', 'Minigames',
    'Roleplay', 'Spectate', 'Warm up', 'Log off',
  ],
  dev: [
    'Update', 'Patch notes', 'Hotfix', 'New map', 'New cosmetic', 'New mode', 'Event',
    'Bug fix', 'Balance change', 'Store', 'Bundle', 'Season', 'Anniversary',
    'Dev stream', 'Discord', 'Playtest', 'Beta', 'Known bug', 'Roadmap', 'Collaboration',
  ],
  body: [
    'Hands', 'Arms', 'Fingers', 'Palms', 'Knuckles', 'Wrists', 'Elbows', 'Shoulders',
    'Fingertips', 'Thumbs', 'Head', 'Legs', 'Feet', 'Toes', 'Eyes', 'Neck', 'Back',
    'Knees', 'Chest', 'Hips',
  ],
  word: [
    'Monke', 'Gtag', 'Tryhard', 'Squeaker', 'Noob', 'Modder', 'OG', 'Sweat',
    'Speedrunner', 'Crasher', 'Tag', 'VR', 'Pro', 'Clips', 'Edits', 'Alt', 'Lobby',
    'Ranked', 'Cosmetic', 'Shiny rocks',
  ],
  flower: [
    'Rose', 'Daisy', 'Tulip', 'Lily', 'Orchid', 'Sunflower', 'Poppy', 'Violet',
    'Lavender', 'Daffodil', 'Carnation', 'Hibiscus', 'Peony', 'Iris', 'Marigold',
    'Bluebell', 'Jasmine', 'Lotus', 'Clover', 'Fern',
  ],
  weather: [
    'Rain', 'Snow', 'Hail', 'Thunder', 'Lightning', 'Wind', 'Storm', 'Fog', 'Sleet',
    'Drizzle', 'Blizzard', 'Hurricane', 'Tornado', 'Heatwave', 'Frost', 'Mist',
    'Rainbow', 'Cloudy', 'Sunny', 'Downpour',
  ],
  cloud: [
    'Cumulus', 'Stratus', 'Cirrus', 'Storm cloud', 'Fog', 'Contrail', 'Nacreous',
    'Fluffy cloud', 'Wispy cloud', 'Dark cloud', 'Rain cloud', 'Cloud', 'Haze',
    'Mist', 'Altocumulus', 'Sunset cloud', 'Thunderhead', 'Overcast', 'Sky', 'Smoke',
  ],
  water: [
    'Water', 'Lake', 'River', 'Pond', 'Ocean', 'Sea', 'Swamp', 'Fountain', 'Waterfall',
    'Pool', 'Puddle', 'Stream', 'Creek', 'Lagoon', 'Bay', 'Well', 'Drain',
    'Underground lake', 'Flooded tunnel', 'Dock',
  ],
  fall: [
    'Pit', 'Hole', 'Lava', 'Trap', 'Tunnel', 'Void', 'Water', 'Cliff', 'Gap', 'Spikes',
    'Acid', 'Darkness', 'Quicksand', 'Bottomless pit', 'Off the map', 'Trapdoor',
    'Cave', 'Ravine', 'Chasm', 'The void', 'A steep drop',
  ],
  headset: [
    'Quest 2', 'Quest 3', 'Quest Pro', 'Quest 3S', 'Index', 'Rift', 'Vive', 'PCVR',
    'PSVR2', 'Steam Frame', 'Pico', 'WMR', 'Varjo', 'Bigscreen', 'Apple Vision',
    'HTC Vive', 'Oculus', 'Samsung', 'Meta Quest', 'Valve Index', 'Reverb G2', 'Pimax',
    'Quest 1',
  ],
  graphics: [
    'Resolution', 'Shadows', 'Textures', 'Anti-aliasing', 'Render scale', 'Brightness',
    'Effects', 'Refresh rate', 'Field of view', 'FPS', 'Vsync', 'Motion blur', 'Quality',
    'Low', 'Medium', 'High', 'Ultra', 'Gamma', 'Contrast', 'Sharpness',
  ],
  hand: [
    'Climb', 'Grab', 'Push', 'Slap', 'Wave', 'Point', 'Swing', 'Let go', 'Hold',
    'Throw', 'Pull', 'Punch', 'Clap', 'Reach', 'Touch', 'Grip', 'Catch', 'Drop',
    'Shake', 'Snap',
  ],
  leftout: [
    'Do not invite them', 'Change lobbies', 'Mute them', 'Block them',
    'Ignore their invites', 'Exclude them', 'Talk to others', 'Walk away',
    'Leave them behind', 'Turn away', 'Use a private room', 'Not share',
    'Ignore them', 'Whisper', 'Leave them out', 'Make a private lobby', 'Talk over them',
    'Kick them', 'Laugh at them', 'Form a group',
  ],
  rest: [
    'Log off', 'Take a break', 'Sit down', 'Drink water', 'Go to bed', 'Stretch', 'Rest',
    'Chill', 'Watch videos', 'Scroll Discord', 'Nap', 'Eat', 'Walk around',
    'Take off the headset', 'Play casually', 'Turn down the volume', 'Close your eyes',
    'Relax', 'Breathe', 'Recharge',
  ],
  mindset: [
    'Patience', 'Curiosity', 'Discipline', 'Humility', 'Focus', 'Resilience',
    'Consistency', 'Positivity', 'Confidence', 'Calm', 'Determination', 'Open-mindedness',
    'Perseverance', 'Self-awareness', 'Growth mindset', 'Motivation', 'Gratitude',
    'Adaptability', 'Optimism', 'Willingness to learn',
  ],
  landing: [
    'Feet first', 'Timing', 'Soft knees', 'Aim', 'Speed', 'Recovery', 'Style',
    'Bend your knees', 'Look down', 'Grab the ledge', 'Land on a slope', 'Roll', 'Crouch',
    'Balance', 'Steady hands', 'Slow down', 'Land flat', 'Avoid the void',
    'Stick the landing', 'Check your height',
  ],
  bounce: [
    'Trampoline', 'Mushroom', 'Pillow', 'Balloon', 'Spring', 'Cushion', 'Bounce pad',
    'Ball', 'Jelly', 'Rubber', 'Bed', 'Sofa', 'Cloud', 'Bouncy castle', 'Net', 'Mattress',
    'Waterbed', 'Beach ball', 'Yoga ball', 'Pogo stick',
  ],
  post: [
    'It flopped', 'It does bad', 'It leaked a map', 'It was wrong', 'It started drama',
    'It broke a rule', 'You changed your mind', 'It was cringe', 'Someone asked',
    'It was spam', 'It got hate', 'It was off-topic', 'It was a repost', 'Too many comments',
    'It was NSFW', 'It got reported', 'It was outdated', 'It got ratioed', 'It doxxed someone',
    'You quit',
  ],
  melt: [
    'Ice', 'Snow', 'Butter', 'Candle', 'Chocolate', 'Metal', 'Plastic', 'Cheese', 'Wax',
    'Glass', 'Sugar', 'Crayon', 'Glue', 'Soap', 'Ice cream', 'Popsicle', 'Slime', 'Rubber',
    'Foam', 'Cloud',
  ],
  controller: [
    'Quest 3 controller', 'Quest 2 controller', 'Index controller', 'PSVR2 Sense',
    'Pico controller', 'Knuckles', 'WMR controller', 'Touch controller', 'Vive wand',
    'Pro controller', 'Gamepad', 'Thumbstick', 'Trigger', 'Grip', 'Button', 'Joystick',
    'Trackpad', 'Battery', 'Strap', 'Sensor',
  ],
  build: [
    'Monke Blocks', 'Share My Blocks', 'The mall', 'A private room', 'The city',
    'The beach', 'Space', 'Creative', 'Sandbox', 'A flat map', 'The basement',
    'A custom map', 'The hub', 'Spawn', 'A treehouse', 'The arcade', 'A lobby',
    'Your room', 'The void', 'A platform',
  ],
  generic: [
    'Player', 'Map', 'Lobby', 'Tree', 'Rock', 'Wall', 'Jump', 'Climb', 'Cosmetic',
    'Mode', 'Tag', 'Friend', 'Music', 'Water', 'Cloud', 'Light', 'Shadow', 'Ball',
    'Box', 'Sign', 'Door', 'Floor', 'Roof', 'Path', 'Bridge', 'Tunnel', 'Cave', 'Sky',
  ],
};

const DEFAULT_POOL: Record<Category, string> = {
  maps: 'map',
  movement: 'movement',
  cosmetics: 'cosmetic',
  modes: 'mode',
  community: 'social',
  world: 'nature',
  dev: 'dev',
  vr: 'vr',
  play: 'play',
  skill: 'skill',
};

const KEYWORDS: Array<[RegExp, string]> = [
  [/\bleft out\b/, 'leftout'],
  [/\btired\b/, 'rest'],
  [/\bmindset\b/, 'mindset'],
  [/\blanding\b/, 'landing'],
  [/\bbouncy\b/, 'bounce'],
  [/\bgraphics? setting\b/, 'graphics'],
  [/\bheadset\b/, 'headset'],
  [/\bkind of flower\b/, 'flower'],
  [/\bkind of (weather|storm)\b/, 'weather'],
  [/\bkind of cloud\b/, 'cloud'],
  [/\bcontroller\b/, 'controller'],
  [/\bmelt/, 'melt'],
  [/\bpost\b/, 'post'],
  [/\bbuild\b/, 'build'],
  [/\bswim\b/, 'water'],
  [/\bfall into\b/, 'fall'],
  [/^name a map\b/, 'mapName'],
  [/\bmaps?\b.*\b(hard|easy)\b|\b(hard|easy)\b.*\bmaps?\b/, 'mapName'],
  [/\brule\b/, 'rule'],
  [/\bqueue\b/, 'queue'],
  [/\bwin\b/, 'win'],
  [/\blose\b/, 'lose'],
  [/\bseason\b/, 'season'],
  [/\bcosmetic\b|\bwear\b|\bhat\b/, 'cosmetic'],
  [/\bcolou?r\b/, 'color'],
  [/\bmade of\b|\bmaterial\b/, 'material'],
  [/\bsound\b|\bhear\b|\bnoise\b/, 'sound'],
  [/\bsmell\b/, 'smell'],
  [/\breason\b/, 'reason'],
  [/\bplace\b/, 'place'],
  [/\busername\b|\bword\b/, 'word'],
  [/\bheadset\b|\bcontroller\b|\bvr\b/, 'vr'],
  [/\bsky\b|\bstar\b|\bmoon\b|\bsun\b|\bcloud\b|\brainbow\b|\bstorm\b|\bplanet\b/, 'sky'],
  [/\bmode\b/, 'mode'],
];

function formsOf(label: string): string[] {
  return looseForms(normalize(label));
}

let poolFormsCache: Map<string, Set<string>> | null = null;

function poolForms(): Map<string, Set<string>> {
  if (!poolFormsCache) {
    poolFormsCache = new Map();
    for (const [name, pool] of Object.entries(POOLS)) {
      const forms = new Set<string>();
      for (const label of pool) for (const form of formsOf(label)) forms.add(form);
      poolFormsCache.set(name, forms);
    }
  }
  return poolFormsCache;
}

function overlapCount(prompt: Prompt, pool: string): number {
  const forms = poolForms().get(pool)!;
  let score = 0;
  for (const answer of prompt.answers) {
    if (formsOf(answer.label).some((form) => forms.has(form))) score += 1;
  }
  return score;
}

function pickPool(prompt: Prompt): string[] {
  const fallback = DEFAULT_POOL[prompt.category]!;
  let best = '';
  let bestScore = 0;
  for (const name of Object.keys(POOLS)) {
    const score = overlapCount(prompt, name);
    const winsTie = score === bestScore && score > 0 && name === fallback && best !== fallback;
    if (score > bestScore || winsTie) {
      best = name;
      bestScore = score;
    }
  }
  if (bestScore >= 2) {
    for (const [pattern, pool] of KEYWORDS) {
      if (pattern.test(prompt.text) && overlapCount(prompt, pool) === bestScore) return POOLS[pool]!;
    }
    return POOLS[best]!;
  }

  const text = prompt.text.toLowerCase();
  for (const [pattern, name] of KEYWORDS) {
    if (pattern.test(text)) return POOLS[name]!;
  }
  return POOLS[DEFAULT_POOL[prompt.category]]!;
}

const STOP = new Set([
  'the', 'a', 'an', 'it', 'is', 'are', 'was', 'were', 'be', 'they', 'them', 'their',
  'you', 'your', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'for', 'with',
]);

/** Common answers this prompt accepts beyond its curated bank. */
export function commonAnswerLabels(prompt: Prompt): string[] {
  const used = new Set<string>();
  for (const answer of prompt.answers) {
    for (const form of formsOf(answer.label)) used.add(form);
    for (const alt of answer.alts) for (const form of formsOf(alt)) used.add(form);
  }

  const labels: string[] = [];
  const add = (label: string) => {
    const forms = formsOf(label);
    if (forms.some((form) => used.has(form))) return;
    for (const form of forms) used.add(form);
    labels.push(label);
  };

  const needed = ANSWERS_PER_PROMPT - prompt.answers.length;
  const fill = (pool: string[]) => {
    for (const label of pool) {
      if (labels.length >= needed) return;
      add(label);
    }
  };

  fill(pickPool(prompt));
  fill(POOLS[DEFAULT_POOL[prompt.category]]!);
  fill(POOLS.generic!);
  return labels;
}

type CommonIndex = { labels: string[]; lookup: Map<string, string> };
const commonIndexCache = new WeakMap<Prompt, CommonIndex>();

function commonIndex(prompt: Prompt): CommonIndex {
  const cached = commonIndexCache.get(prompt);
  if (cached) return cached;
  const labels = commonAnswerLabels(prompt);
  const lookup = new Map<string, string>();
  for (const label of labels) {
    for (const form of formsOf(label)) if (!lookup.has(form)) lookup.set(form, label);
  }
  const index = { labels, lookup };
  commonIndexCache.set(prompt, index);
  return index;
}

function makeCommon(label: string): Answer {
  return { key: normalize(label), label, tier: 'moss', alts: [] };
}

/** A common, Moss-tier answer from the prompt's topic pool, if the query is one. */
export function commonAnswer(prompt: Prompt, variants: string[]): Answer | null {
  const { labels, lookup } = commonIndex(prompt);

  for (const variant of variants) {
    const label = lookup.get(variant);
    if (label) return makeCommon(label);
  }

  // "loud" still finds "They are loud": a keyword inside a longer pool answer.
  let best = '';
  for (const variant of variants) {
    const tokens = variant.split(' ').filter((token) => !STOP.has(token));
    if (tokens.length === 0 || tokens.length > 3 || variant.length < 4) continue;
    for (const label of labels) {
      const labelTokens = normalize(label).split(' ');
      if (labelTokens.length <= tokens.length) continue;
      let found = false;
      for (let start = 0; start + tokens.length <= labelTokens.length && !found; start += 1) {
        let matches = true;
        for (let offset = 0; offset < tokens.length; offset += 1) {
          if (labelTokens[start + offset] !== tokens[offset]) {
            matches = false;
            break;
          }
        }
        found = matches;
      }
      if (found && (!best || label.length < best.length)) best = label;
    }
  }
  return best ? makeCommon(best) : null;
}
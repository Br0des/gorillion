/**
 * The answer bank.
 *
 * Every prompt is open-answer: several answers are valid, and the tier is the
 * editorial judgment of how quickly a Gorilla Tag player would reach for it.
 * The obvious trio is a Lobby answer; something from an old update is a Deep
 * Cut; the one only a long-time player finds is a Gorillion Answer.
 *
 * "Too Clever" and "Moss" exist so the scale can punish a pick that feels rare
 * but is not, and reward the boring answer that at least keeps you climbing.
 */

import type { Answer, Category, Prompt } from './types';
import { a } from './bank/helpers';
import { maps } from './bank/maps';
import { movement } from './bank/movement';
import { cosmetics } from './bank/cosmetics';
import { modes } from './bank/modes';
import { community } from './bank/community';
import { world } from './bank/world';
import { dev } from './bank/dev';
import { vr } from './bank/vr';
import { play } from './bank/play';
import { skill } from './bank/skill';
import { extraMaps } from './bank/extra/maps';
import { extraMovement } from './bank/extra/movement';
import { extraCosmetics } from './bank/extra/cosmetics';
import { extraModes } from './bank/extra/modes';
import { extraCommunity } from './bank/extra/community';
import { extraWorld } from './bank/extra/world';
import { extraDev } from './bank/extra/dev';
import { extraVr } from './bank/extra/vr';
import { extraPlay } from './bank/extra/play';
import { extraSkill } from './bank/extra/skill';

function p<Id extends string>(
  id: Id,
  text: string,
  answers: Answer[],
): Omit<Prompt, 'category'> & { id: Id } {
  return { id, text, answers };
}

const CORE = [
  p('map', 'Name a Gorilla Tag map.', [
    a('Tutorial', 'moss'),
    a('Forest', 'lobby'),
    a('City', 'lobby'),
    a('Canyon', 'lobby'),
    a('Caves', 'lobby', 'cave'),
    a('Mountains', 'rare', 'mountain'),
    a('Clouds', 'rare', 'cloud'),
    a('Basement', 'rare'),
    a('Beach', 'rare'),
    a('Metropolis', 'deepcut'),
    a('Bayou', 'deepcut'),
    a('Mines', 'deepcut', 'mine'),
    a('Arcade', 'deepcut'),
    a('Monke Blocks', 'deepcut', 'monke block', 'blocks'),
    a('Ghost Reactor', 'deepcut', 'ghost'),
    a('Taiga', 'deepcut'),
    a('Swamp', 'deepcut'),
    a('Hoverpark', 'rare', 'hover park'),
    a('Critters', 'rare', 'critter'),
    a('Share My Blocks', 'deepcut', 'share my block'),
    a('Ranked', 'deepcut'),
    a('Space', 'deepcut'),
    a('Good Monke Mall', 'deepcut', 'good monkey mall', 'monke mall', 'mall'),
    a('Temple', 'rare'),
    a('Crawlspace', 'rare'),
    a('Destinations', 'rare'),
    a('Nucleus', 'deepcut'),
    a('Attic', 'deepcut'),
    a('Cave Mines', 'deepcut', 'cave mine'),
    a('Deep Mines', 'deepcut', 'deep mine'),
    a('Proto Mines', 'deepcut', 'proto mine'),
    a('Pyramid', 'gorillion'),
  ]),

  p('climb', 'Name something you can climb in Gorilla Tag.', [
    a('Tree', 'moss'),
    a('Wall', 'moss'),
    a('Rock', 'lobby'),
    a('Stump', 'lobby'),
    a('Building', 'lobby'),
    a('Ledge', 'lobby'),
    a('Vine', 'rare'),
    a('Rope', 'rare'),
    a('Cliff', 'rare'),
    a('Crystal', 'deepcut'),
    a('Zipline', 'deepcut'),
    a('Scaffolding', 'deepcut'),
    a('Another player', 'gorillion', 'a player', 'player', 'another monke', 'someone'),
    a('Monke Blocks', 'deepcut'),
  ]),

  p('move', 'Name a way to move in Gorilla Tag.', [
    a('Climb', 'moss'),
    a('Jump', 'moss'),
    a('Run', 'moss'),
    a('Fall', 'moss'),
    a('Swing', 'lobby'),
    a('Bounce', 'lobby'),
    a('Push', 'lobby'),
    a('Slide', 'rare'),
    a('Launch', 'rare'),
    a('Wall run', 'rare', 'wallrun', 'wall running'),
    a('Glide', 'deepcut', 'fly', 'flying'),
    a('Rocket', 'deepcut'),
    a('Fling', 'deepcut'),
    a('Wall boost', 'gorillion', 'boost'),
    a('Spring jump', 'deepcut'),
  ]),

  p('mode', 'Name a Gorilla Tag game mode.', [
    a('Tag', 'moss', 'classic tag'),
    a('Casual', 'moss'),
    a('Infection', 'lobby', 'lava monke', 'infected'),
    a('Huntdown', 'lobby', 'hunt'),
    a('Paintbrawl', 'rare', 'paint brawl'),
    a('Guardian', 'rare'),
    a('Ranked', 'rare'),
    a('Monke Ball', 'rare', 'monkey ball'),
    a('Super Infection', 'deepcut', 'superinfection'),
    a('Super Casual', 'deepcut', 'supercasual'),
    a('Ghost Tag', 'deepcut', 'ghosttag'),
    a('Ambush', 'deepcut'),
    a('Party', 'deepcut'),
    a('Freeze Tag', 'deepcut', 'freeze tag'),
    a('Prop Haunt', 'deepcut', 'prophaunt'),
    a('Hoverboard Racing', 'deepcut'),
    a('Custom', 'deepcut'),
    a('Prop Hunt', 'gorillion', 'prop hunt'),
  ]),

  p('headset', 'Name a headset you can play Gorilla Tag on.', [
    a('Quest 2', 'moss'),
    a('Quest 3', 'moss'),
    a('Quest Pro', 'lobby'),
    a('Quest 3S', 'lobby', 'quest 3 s'),
    a('Index', 'rare', 'valve index'),
    a('Rift', 'rare', 'oculus rift'),
    a('Vive', 'rare', 'htc vive'),
    a('PCVR', 'lobby', 'pc vr', 'steamvr'),
    a('PSVR2', 'deepcut', 'playstation vr2', 'ps vr2', 'psvr'),
    a('Steam Frame', 'gorillion'),
  ]),

  p('rocks', 'Name something you can spend shiny rocks on.', [
    a('Hat', 'moss'),
    a('Badge', 'lobby'),
    a('Face', 'lobby'),
    a('Cosmetic', 'lobby'),
    a('Bundle', 'rare'),
    a('Outfit', 'rare'),
    a('Seasonal item', 'deepcut', 'seasonal cosmetic'),
    a('Flashback', 'deepcut'),
    a('Fur', 'lobby'),
    a('Paw', 'rare'),
    a('Skin', 'deepcut'),
    a('Anniversary item', 'gorillion', 'anniversary cosmetic'),
  ]),

  p('city', 'Name something in the City map.', [
    a('Mall', 'moss'),
    a('Cosmetic shop', 'lobby', 'shop'),
    a('Skyscraper', 'lobby'),
    a('Fountain', 'lobby'),
    a('Obstacle course', 'rare'),
    a('Roof', 'rare'),
    a('Dress-up booth', 'deepcut', 'dress up booth'),
    a('Bundle kiosk', 'deepcut'),
    a('Competitive queue', 'deepcut', 'ranked queue'),
    a('Elevator', 'clever'),
    a('Vault', 'gorillion'),
  ]),

  p('basement', 'Name something in the Basement map.', [
    a('Maze', 'moss'),
    a('Monkeye', 'lobby', 'monkey'),
    a('Pillars', 'lobby', 'pillar'),
    a('Boxes', 'lobby', 'box'),
    a('Air current', 'rare'),
    a('Couch', 'rare'),
    a('Posters', 'deepcut', 'poster'),
    a('Cone', 'deepcut'),
    a('Dungeon', 'deepcut'),
    a('Old maze', 'gorillion', 'the original maze'),
  ]),

  p('season', 'Name a season Gorilla Tag makes cosmetics for.', [
    a('Halloween', 'moss', 'spooky season'),
    a('Winter', 'lobby', 'holiday', 'christmas'),
    a('Spring', 'rare'),
    a('Summer', 'rare'),
    a('Autumn', 'deepcut', 'fall'),
    a("Valentine's", 'deepcut', 'valentines', 'valentines day'),
    a('New Year', 'deepcut', 'new years'),
    a('Anniversary', 'gorillion', 'birthday'),
  ]),

  p('hands', 'Name a body part a monke moves with.', [
    a('Hands', 'moss', 'hand'),
    a('Arms', 'moss', 'arm'),
    a('Fingers', 'lobby', 'finger'),
    a('Palms', 'lobby', 'palm'),
    a('Knuckles', 'rare', 'knuckle'),
    a('Wrists', 'rare', 'wrist'),
    a('Elbows', 'deepcut', 'elbow'),
    a('Shoulders', 'deepcut', 'shoulder'),
    a('Fingertips', 'clever', 'fingertip'),
    a('Thumbs', 'gorillion', 'thumb'),
  ]),

  p('sound', 'Name a sound you hear in a Gorilla Tag lobby.', [
    a('Players', 'moss', 'player'),
    a('oo oo ah ah', 'moss', 'ooh ooh ah ah', 'monkey noises', 'monke noises'),
    a('Music', 'lobby'),
    a('Echo', 'lobby'),
    a('Laughter', 'lobby', 'laughing'),
    a('Mic feedback', 'rare', 'feedback'),
    a('Squeakers', 'rare', 'squeaker', 'squeaky kids'),
    a('Waterfall', 'deepcut'),
    a('Crickets', 'deepcut'),
    a('Static', 'clever'),
    a('Tag sound', 'deepcut', 'the tag noise'),
    a('Silence', 'gorillion'),
  ]),

  p('bundle', 'Name a Gorilla Tag cosmetic bundle.', [
    a('Halloween bundle', 'lobby'),
    a('Winter bundle', 'lobby'),
    a('Summer bundle', 'rare'),
    a('Anniversary bundle', 'rare'),
    a('Monke Monk Bundle', 'deepcut', 'monke monk'),
    a('Leaf Ninja Bundle', 'deepcut', 'leaf ninja'),
    a('Flying Monkes', 'deepcut', 'flying monkeys'),
    a('Beekeeper Bundle', 'deepcut', 'beekeeper'),
    a('Early Access Supporter Pack', 'gorillion', 'supporter pack'),
  ]),

  p('tech', 'Name a trick players use to go faster.', [
    a('Climb', 'moss'),
    a('Jump', 'lobby'),
    a('Slide', 'lobby'),
    a('Wall run', 'rare', 'wallrun', 'wall running'),
    a('Wall jump', 'rare'),
    a('Rocket', 'deepcut'),
    a('Spring jump', 'deepcut'),
    a('Fling', 'deepcut'),
    a('Bunny hop', 'clever', 'bhop', 'b hop'),
    a('Wall boost', 'gorillion'),
    a('Chain jump', 'deepcut'),
  ]),

  p('cave', 'Name something in the Caves map.', [
    a('Crystal', 'moss'),
    a('Water', 'lobby'),
    a('River', 'lobby'),
    a('Rocks', 'lobby', 'rock'),
    a('Waterfall', 'rare'),
    a('Mineshaft', 'rare', 'mine shaft'),
    a('Pillars', 'rare', 'pillar'),
    a('Lanterns', 'deepcut', 'lantern'),
    a('Boxes', 'deepcut', 'box'),
    a('Crystal keyboard', 'deepcut', 'keyboard'),
    a('Underground lake', 'gorillion', 'lake'),
  ]),

  p('canyon', 'Name something in the Canyon map.', [
    a('Rocks', 'moss', 'rock'),
    a('Zipline', 'moss'),
    a('Ropes', 'lobby', 'rope'),
    a('Cactus', 'lobby', 'cacti'),
    a('Concrete', 'lobby'),
    a('Scaffolding', 'rare'),
    a('Bushes', 'rare', 'bush'),
    a('Clay building', 'rare', 'clay buildings'),
    a('Pillows', 'gorillion', 'pillow'),
    a('Tables', 'deepcut', 'table'),
  ]),

  p('forest', 'Name something in the Forest map.', [
    a('Tree', 'moss'),
    a('Stump', 'moss'),
    a('Grass', 'moss'),
    a('Wall', 'lobby'),
    a('Treehouse', 'lobby', 'tree house'),
    a('Picnic table', 'lobby'),
    a('Rock', 'lobby'),
    a('Branch', 'rare'),
    a('Leaf', 'rare', 'leaves'),
    a('Bench', 'rare'),
    a('Mushroom', 'clever', 'mushrooms'),
    a('Sign', 'deepcut'),
    a('Tutorial cliff', 'gorillion', 'cliff'),
  ]),

  p('word', 'Name a word Gorilla Tag players use.', [
    a('Monke', 'moss', 'monkey'),
    a('Gtag', 'moss', 'gorilla tag'),
    a('Tryhard', 'lobby'),
    a('Squeaker', 'lobby'),
    a('Noob', 'lobby'),
    a('Modder', 'rare', 'mods'),
    a('OG', 'rare'),
    a('Sweat', 'deepcut'),
    a('Speedrunner', 'deepcut'),
    a('Crasher', 'gorillion', 'game crasher'),
  ]),

  p('username', 'Name a word you would see in a Gorilla Tag username.', [
    a('Monke', 'moss', 'monkey'),
    a('Tag', 'moss'),
    a('VR', 'lobby'),
    a('Pro', 'lobby'),
    a('Gtag', 'lobby', 'gorilla tag'),
    a('123', 'rare', 'numbers'),
    a('YT', 'rare', 'youtube'),
    a('Clips', 'deepcut', 'clip'),
    a('Edits', 'deepcut', 'edit'),
    a('Alt', 'gorillion', 'alt account'),
  ]),

  p('stand', 'Name something you can stand on in Gorilla Tag.', [
    a('Ground', 'moss'),
    a('Rock', 'moss'),
    a('Stump', 'lobby'),
    a('Platform', 'lobby'),
    a('Tree branch', 'rare', 'branch'),
    a('Roof', 'rare'),
    a('Ledge', 'rare'),
    a('Box', 'deepcut'),
    a('Another player', 'gorillion', 'a player', 'player'),
    a('Monke Blocks', 'deepcut'),
  ]),

  p('vibe', 'Name something players do instead of playing tag.', [
    a('Chill', 'moss', 'hang out'),
    a('Talk', 'moss', 'talking'),
    a('Climb', 'lobby'),
    a('Race', 'lobby', 'racing'),
    a('Troll', 'rare', 'trolling'),
    a('1v1', 'rare', 'one v one'),
    a('Dance', 'rare', 'dancing'),
    a('Cosplay', 'deepcut'),
    a('Build', 'deepcut', 'building'),
    a('Speedrun', 'deepcut', 'speedrunning'),
    a('Sit in the stump', 'deepcut', 'sit'),
    a('Stare at the skybox', 'gorillion', 'stare'),
  ]),

  p('added', 'Name something Gorilla Tag added after launch.', [
    a('Beach', 'lobby'),
    a('Metropolis', 'lobby'),
    a('Bayou', 'rare'),
    a('Monke Blocks', 'rare'),
    a('Ranked', 'rare'),
    a('Gliding', 'deepcut', 'glide'),
    a('Hand tracking', 'deepcut'),
    a('PSVR2', 'deepcut', 'playstation'),
    a('Space', 'deepcut'),
    a('Ghost Reactor', 'gorillion'),
  ]),

  p('rotating', 'Name a map that only rotates in sometimes.', [
    a('Swamp', 'moss'),
    a('Taiga', 'lobby'),
    a('Temple', 'lobby'),
    a('Crawlspace', 'rare'),
    a('Cave Mines', 'rare', 'cavemines', 'cave mine'),
    a('Deep Mines', 'deepcut', 'deepmines'),
    a('Proto Mines', 'deepcut', 'protomines'),
    a('Nucleus', 'gorillion'),
  ]),

  p('dev', 'Name a person or studio behind Gorilla Tag.', [
    a('Lemming', 'moss'),
    a('Another Axiom', 'lobby', 'axiom'),
    a('The devs', 'lobby', 'the developers'),
    a('The team', 'rare'),
    a('Kerestell Smith', 'rare', 'kerestell'),
    a('David Yee', 'deepcut'),
    a('The founder', 'gorillion', 'founder', 'the creator'),
  ]),

  p('floor', 'Name something you would find on the floor of a map.', [
    a('Grass', 'moss'),
    a('Dirt', 'moss'),
    a('Rocks', 'lobby', 'rock'),
    a('Water', 'lobby'),
    a('Moss', 'lobby'),
    a('Snow', 'rare'),
    a('Sand', 'rare'),
    a('Leaves', 'deepcut', 'leaf'),
    a('Pillows', 'deepcut', 'pillow'),
    a('The void', 'gorillion', 'void'),
  ]),

  p('hangout', 'Name a place players hang out instead of playing tag.', [
    a('The stump', 'moss', 'stump'),
    a('Spawn', 'moss', 'spawn point'),
    a('The mall', 'lobby', 'mall'),
    a('Treehouse', 'lobby', 'tree house'),
    a('The roof', 'rare', 'roof'),
    a('Tutorial', 'rare', 'the tutorial'),
    a('A zipline', 'deepcut', 'zipline'),
    a('The skybox', 'deepcut', 'skybox'),
    a('The top of the tree', 'gorillion', 'treetop', 'top of the tree'),
  ]),

  p('show', 'Name something you would show a new player.', [
    a('How to climb', 'moss', 'climbing'),
    a('The stump', 'moss', 'stump'),
    a('The mall', 'lobby', 'mall'),
    a('The tutorial', 'lobby', 'tutorial'),
    a('A zipline', 'rare', 'zipline'),
    a('The fastest route', 'rare'),
    a('Wall running', 'deepcut', 'wall run'),
    a('The skybox', 'deepcut', 'skybox'),
    a('Monke Blocks', 'gorillion'),
  ]),

  p('weird', 'Name something Gorilla Tag players are weirdly good at.', [
    a('Climbing', 'moss', 'climb'),
    a('Yelling', 'lobby', 'screaming'),
    a('Jumping', 'lobby', 'jump'),
    a('Wall running', 'rare', 'wall run'),
    a('Falling', 'rare', 'fall'),
    a('Making friends', 'deepcut'),
    a('Breaking controllers', 'deepcut', 'breaking a controller'),
    a('Ignoring gravity', 'gorillion'),
    a('Speedrunning', 'deepcut', 'speedrun'),
  ]),

  p('sky', 'Name something you can see above a Gorilla Tag map.', [
    a('Clouds', 'moss', 'cloud'),
    a('Sky', 'moss'),
    a('Stars', 'lobby', 'star'),
    a('Sun', 'lobby'),
    a('Moon', 'rare'),
    a('Birds', 'rare', 'bird'),
    a('Skybox', 'deepcut'),
    a('Nothing', 'deepcut'),
    a('A rainbow', 'gorillion'),
  ]),

  p('biome', 'Name a kind of place a Gorilla Tag map is set in.', [
    a('Forest', 'moss'),
    a('Cave', 'lobby'),
    a('City', 'lobby'),
    a('Mountain', 'rare'),
    a('Beach', 'rare'),
    a('Canyon', 'rare'),
    a('Swamp', 'deepcut'),
    a('Space', 'deepcut'),
    a('Mall', 'deepcut'),
    a('Basement', 'gorillion'),
  ]),

  p('mod', 'Name something modders add to Gorilla Tag.', [
    a('Skins', 'moss', 'cosmetics'),
    a('Maps', 'lobby', 'custom maps'),
    a('Speed', 'lobby', 'speed boost'),
    a('Flight', 'rare', 'fly', 'flying'),
    a('Weapons', 'rare'),
    a('New modes', 'deepcut', 'game modes', 'modes'),
    a('Teleporting', 'deepcut', 'teleport'),
    a('Long arms', 'deepcut', 'long arm'),
    a('God mode', 'gorillion'),
    a('Custom menus', 'deepcut', 'menus'),
  ]),

  p('sport', 'Name a game players invent inside Gorilla Tag.', [
    a('Tag', 'moss'),
    a('Races', 'lobby', 'racing'),
    a('Hide and seek', 'lobby'),
    a('1v1', 'rare', 'one v one'),
    a('Obstacle course', 'rare'),
    a('Floor is lava', 'deepcut', 'the floor is lava'),
    a('Follow the leader', 'deepcut'),
    a('Zombies', 'deepcut', 'zombie tag'),
    a('Monkey in the middle', 'gorillion'),
  ]),

  p('newbie', 'Name something a new player struggles with.', [
    a('Climbing', 'moss', 'climb'),
    a('No legs', 'moss', 'having no legs'),
    a('No tutorial', 'lobby', 'tutorial'),
    a('The controls', 'lobby', 'controls'),
    a('Motion sickness', 'rare'),
    a('Heights', 'rare', 'height'),
    a('Falling', 'deepcut', 'fall'),
    a('Wall running', 'deepcut', 'wall run'),
    a('Going fast', 'gorillion', 'speed'),
  ]),

  p('indoor', 'Name a Gorilla Tag map that is set indoors.', [
    a('Basement', 'moss'),
    a('Caves', 'lobby', 'cave'),
    a('Arcade', 'lobby'),
    a('Mines', 'rare', 'mine'),
    a('Monke Blocks', 'rare'),
    a('Attic', 'deepcut'),
    a('Ghost Reactor', 'deepcut'),
    a('Good Monke Mall', 'gorillion', 'monke mall'),
  ]),

  p('fun', 'Name something that makes a Gorilla Tag lobby fun.', [
    a('Friends', 'moss', 'friend'),
    a('Tag', 'moss'),
    a('Racing', 'lobby', 'races'),
    a('New players', 'lobby', 'new player'),
    a('Cosmetics', 'rare'),
    a('Minigames', 'rare', 'mini games'),
    a('Events', 'deepcut', 'event'),
    a('No squeakers', 'deepcut', 'quiet lobby'),
    a("Someone else's chaos", 'gorillion', 'chaos'),
  ]),
];

/** Core prompts predate the category banks, so they are filed here by id. */
const CORE_CATEGORY: Record<(typeof CORE)[number]['id'], Category> = {
  map: 'maps',
  city: 'maps',
  basement: 'maps',
  cave: 'maps',
  canyon: 'maps',
  forest: 'maps',
  rotating: 'maps',
  biome: 'maps',
  indoor: 'maps',
  climb: 'movement',
  move: 'movement',
  tech: 'movement',
  stand: 'movement',
  hands: 'movement',
  rocks: 'cosmetics',
  season: 'cosmetics',
  bundle: 'cosmetics',
  mode: 'modes',
  word: 'community',
  username: 'community',
  vibe: 'community',
  fun: 'community',
  hangout: 'community',
  mod: 'community',
  sound: 'world',
  floor: 'world',
  sky: 'world',
  added: 'dev',
  dev: 'dev',
  headset: 'vr',
  show: 'play',
  weird: 'play',
  sport: 'play',
  newbie: 'play',
};

function corePrompt(prompt: (typeof CORE)[number]): Prompt {
  const category = CORE_CATEGORY[prompt.id];
  if (!category) throw new Error(`Core prompt ${prompt.id} has no category`);
  return { ...prompt, category };
}

const RAW_PROMPTS: Prompt[] = [
  ...CORE.map(corePrompt),
  ...maps,
  ...movement,
  ...cosmetics,
  ...modes,
  ...community,
  ...world,
  ...dev,
  ...vr,
  ...play,
  ...skill,
  ...extraMaps,
  ...extraMovement,
  ...extraCosmetics,
  ...extraModes,
  ...extraCommunity,
  ...extraWorld,
  ...extraDev,
  ...extraVr,
  ...extraPlay,
  ...extraSkill,
];

/**
 * A Gorillion Answer is a bank-level budget, not a trophy stapled to every
 * prompt. Only the eighty most specific rare answers keep the 100-point tier;
 * every other gorillion answer is demoted to a deep cut. That keeps the tier at
 * roughly 6% of prompts, so most dives have none and the 625-point One in a
 * Gorillion band (which needs two) stays a genuine outlier rather than the
 * natural end of a good run.
 */
export const GORILLION_BUDGET = 80;

const WEAK_GORILLION = new Set([
  'every year',
  'all of them',
  'your own hands',
  'old maze',
  'test maps',
  'the microsoft store',
  'a lost connection',
  'going fast',
  'most points',
  "someone else's chaos",
  'old glitches',
  'the highest branch',
  'a full monke suit',
  'movement',
  'breaking the rules',
  'patience',
  'grinding',
  'taking turns',
  'harassment',
  'team up',
  'steam',
  'physics',
  'swinging',
  'a giant tree',
  'stretch',
]);

function gorillionScore(prompt: Prompt): number {
  const answer = prompt.answers.find((entry) => entry.tier === 'gorillion');
  if (!answer) return -1;
  const label = answer.label.toLowerCase();
  let score = label.length + label.split(' ').length * 2;
  if (/\d/.test(label)) score += 6;
  if (label.length >= 12) score += 3;
  if (label.length >= 18) score += 3;
  // Joke answers and generic nouns do not deserve the rarest tier.
  if (/^(a|an|the|another|someone|nothing|silence|void|chaos|rainbow|secret|everything|anything)\b/.test(label)) {
    score -= 12;
  }
  if (WEAK_GORILLION.has(label)) score -= 40;
  return score;
}

const gorillionKeep = new Set<string>();
const usedGorillionLabels = new Set<string>();
const gorillionPerCategory = new Map<Category, number>();
// Aim for eight per category. If a category runs out of distinct rare labels,
// the fill pass below borrows from the categories with more candidates.
const gorillionPerCategoryTarget = GORILLION_BUDGET / 10;
const gorillionCandidates = RAW_PROMPTS.filter((prompt) =>
  prompt.answers.some((entry) => entry.tier === 'gorillion'),
).sort(
  (left, right) =>
    gorillionScore(right) - gorillionScore(left) || left.id.localeCompare(right.id),
);

for (const prompt of gorillionCandidates) {
  if (gorillionKeep.size >= GORILLION_BUDGET) break;
  if ((gorillionPerCategory.get(prompt.category) ?? 0) >= gorillionPerCategoryTarget) continue;
  const answer = prompt.answers.find((entry) => entry.tier === 'gorillion')!;
  const label = answer.label.toLowerCase();
  const labelKey = label
    .replace(/\b(item|items|set|sets|pack|packs|bundle|bundles)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (WEAK_GORILLION.has(label) || usedGorillionLabels.has(labelKey)) continue;
  usedGorillionLabels.add(labelKey);
  gorillionKeep.add(prompt.id);
  gorillionPerCategory.set(
    prompt.category,
    (gorillionPerCategory.get(prompt.category) ?? 0) + 1,
  );
}

// One category may not have eight distinct rare labels; fill the last slots
// from the remaining candidates without breaking label uniqueness.
for (const prompt of gorillionCandidates) {
  if (gorillionKeep.size >= GORILLION_BUDGET) break;
  if (gorillionKeep.has(prompt.id)) continue;
  const answer = prompt.answers.find((entry) => entry.tier === 'gorillion')!;
  const label = answer.label.toLowerCase();
  const labelKey = label
    .replace(/\b(item|items|set|sets|pack|packs|bundle|bundles)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (WEAK_GORILLION.has(label) || usedGorillionLabels.has(labelKey)) continue;
  usedGorillionLabels.add(labelKey);
  gorillionKeep.add(prompt.id);
}

function capGorillion(prompt: Prompt): Prompt {
  if (gorillionKeep.has(prompt.id)) return prompt;
  if (!prompt.answers.some((entry) => entry.tier === 'gorillion')) return prompt;
  return {
    ...prompt,
    answers: prompt.answers.map((entry) =>
      entry.tier === 'gorillion' ? { ...entry, tier: 'deepcut' as const } : entry,
    ),
  };
}

// A few gameplay and community questions read like generic advice without the
// game's name. Ground those explicitly; everything else already names a map,
// mode, cosmetic, mechanic or other Gorilla Tag noun.
const GT_EXPLICIT =
  /\b(gorilla|monke|tag|map|lobby|stump|cosmetic|shiny|vr|headset|controller|quest|oculus|mode|infection|hunt|freeze|paintbrawl|guardian|ghost|reactor|mine|cave|forest|city|canyon|mountain|cloud|beach|basement|attic|temple|pyramid|nucleus|destination|arcade|mall|spawn|tutorial|zipline|climb|jump|slide|swing|grab|badge|fur|banana|gadget|hoverboard|rank|queue|server|host|clan|modder|squeak|race|build|practice|route|timer|score|team|trick|fall|land|speed|hand)\b/i;

function clarify(prompt: Prompt): Prompt {
  if (GT_EXPLICIT.test(prompt.text)) return prompt;
  if (prompt.category === 'community') {
    return { ...prompt, text: `${prompt.text.replace(/[.?!]$/, '')} in a Gorilla Tag lobby.` };
  }
  if (prompt.category === 'skill' || prompt.category === 'movement') {
    return { ...prompt, text: `${prompt.text.replace(/[.?!]$/, '')} in Gorilla Tag.` };
  }
  return prompt;
}

export const PROMPTS: Prompt[] = RAW_PROMPTS.map(clarify).map(capGorillion);
export const PROMPT_COUNT = PROMPTS.length;


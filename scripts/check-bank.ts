import { GORILLION_BUDGET, PROMPTS } from '../src/game/prompts';
import { BANDS, MAX_SCORE, TIERS, TIER_ORDER, bandFor } from '../src/game/tiers';
import {
  BANK_CYCLE_DAYS,
  PROMPTS_PER_DIVE,
  ceilingOf,
  diveCeiling,
  divePrompts,
  resultCeiling,
} from '../src/game/engine';
import { normalize, resolveAnswer } from '../src/game/text';
import { commonAnswerEntries } from '../src/game/bank/common';
import { CATEGORIES } from '../src/game/categories';

const errors: string[] = [];
const fail = (msg: string) => errors.push(msg);

const EXPECTED = 1260;
console.log(`prompts: ${PROMPTS.length} (expected ${EXPECTED})`);
if (PROMPTS.length !== EXPECTED) fail(`count ${PROMPTS.length} != ${EXPECTED}`);
console.log(`cycle days: ${BANK_CYCLE_DAYS} (expected 180)`);
if (BANK_CYCLE_DAYS !== 180) fail(`cycle ${BANK_CYCLE_DAYS} != 180`);

const ids = new Set<string>();
const texts = new Map<string, string>();
for (const prompt of PROMPTS) {
  if (ids.has(prompt.id)) fail(`duplicate id ${prompt.id}`);
  ids.add(prompt.id);

  const text = normalize(prompt.text);
  const previous = texts.get(text);
  if (previous) fail(`duplicate text "${prompt.text}" (${previous} / ${prompt.id})`);
  texts.set(text, prompt.id);

  if (!CATEGORIES.some((category) => category.key === prompt.category)) {
    fail(`${prompt.id} has invalid category ${prompt.category}`);
  }
  if (prompt.answers.length < 7) fail(`${prompt.id} has ${prompt.answers.length} answers`);

  const tiers = new Set(prompt.answers.map((answer) => answer.tier));
  if (tiers.size < 4) fail(`${prompt.id} uses only ${tiers.size} tiers`);

  const keys = new Set<string>();
  for (const answer of prompt.answers) {
    if (!TIER_ORDER.includes(answer.tier)) fail(`${prompt.id} bad tier ${answer.tier}`);
    if (!answer.key) fail(`${prompt.id} empty answer key`);
    if (keys.has(answer.key)) fail(`${prompt.id} duplicate answer ${answer.key}`);
    keys.add(answer.key);
    for (const alt of answer.alts) {
      const key = normalize(alt);
      if (!key) fail(`${prompt.id} empty alias`);
      if (key === answer.key) continue;
      if (keys.has(key)) fail(`${prompt.id} alias collision ${key}`);
      keys.add(key);
    }
  }
}

function expectHit(id: string, query: string, label: string) {
  const prompt = PROMPTS.find((candidate) => candidate.id === id);
  if (!prompt) {
    fail(`missing test prompt ${id}`);
    return;
  }
  const result = resolveAnswer(prompt, query);
  if (result.status !== 'hit' || result.answer.label !== label) {
    fail(
      `"${query}" on ${id} -> ${result.status}${
        result.status === 'hit' ? ` ${result.answer.label}` : ''
      }, expected ${label}`,
    );
  }
}

function expectSuggest(id: string, query: string, label: string) {
  const prompt = PROMPTS.find((candidate) => candidate.id === id);
  if (!prompt) {
    fail(`missing test prompt ${id}`);
    return;
  }
  const result = resolveAnswer(prompt, query);
  if (result.status !== 'suggest' || result.answer.label !== label) {
    fail(
      `"${query}" on ${id} -> ${result.status}${
        result.status === 'suggest' ? ` ${result.answer.label}` : ''
      }, expected suggestion ${label}`,
    );
  }
}

function expectMiss(id: string, query: string) {
  const prompt = PROMPTS.find((candidate) => candidate.id === id);
  if (!prompt) {
    fail(`missing test prompt ${id}`);
    return;
  }
  const result = resolveAnswer(prompt, query);
  if (result.status === 'hit') {
    fail(`"${query}" on ${id} should not be accepted, got ${result.answer.label}`);
  }
}

// Every question accepts about forty answers: its curated bank plus the
// common topic pool it falls back to. Gorillion stays curated-only.
for (const prompt of PROMPTS) {
  const entries = commonAnswerEntries(prompt);
  const total = prompt.answers.length + entries.length;
  if (total < 40) fail(`${prompt.id} only has ${total} possible answers`);
  if (entries.some((entry) => entry.tier === 'gorillion')) {
    fail(`${prompt.id} gives a pool answer gorillion tier`);
  }
  if (entries.length >= 6 && new Set(entries.map((entry) => entry.tier)).size < 2) {
    fail(`${prompt.id} pool answers use only one tier`);
  }
  const bankBest = Math.max(...prompt.answers.map((answer) => TIERS[answer.tier].points));
  if (entries.some((entry) => TIERS[entry.tier].points > bankBest)) {
    fail(`${prompt.id} pool answer outscores its curated bank`);
  }
}

{
  const prompt = PROMPTS.find((candidate) => candidate.id === 'forest');
  const stone = prompt && commonAnswerEntries(prompt).find((entry) => entry.label === 'Stone');
  if (!prompt || !stone) {
    fail('forest is missing its Stone pool answer');
  } else {
    const result = resolveAnswer(prompt, 'stone');
    if (result.status !== 'hit' || result.answer.tier !== stone.tier) {
      fail('stone on forest does not keep its pool tier');
    }
  }
}

// Every label and alternate name must still resolve to its own answer. This
// catches a new alias, stem or space-free key hijacking another answer.
for (const prompt of PROMPTS) {
  for (const answer of prompt.answers) {
    for (const form of [answer.label, ...answer.alts]) {
      const result = resolveAnswer(prompt, form);
      if (result.status !== 'hit' || result.answer.label !== answer.label) {
        fail(
          `${prompt.id} "${form}" -> ${result.status}${
            result.status === 'hit' ? ` ${result.answer.label}` : ''
          }, expected ${answer.label}`,
        );
      }
    }
  }
}

// Gorilla Tag shorthand that used to fall through the bank.
expectHit('map', 'caves map', 'Caves');
expectHit('map', 'the forest', 'Forest');
expectHit('map', 'mountain', 'Mountains');
expectHit('map', 'monkey blocks', 'Monke Blocks');
expectHit('map', 'hover park', 'Hoverpark');
expectHit('map', 'critters', 'Critters');
expectHit('map', 'share my blocks', 'Share My Blocks');
expectHit('map', 'good monke mall', 'Good Monke Mall');
expectHit('map', 'mall', 'Good Monke Mall');
expectHit('map', 'blocks', 'Monke Blocks');
expectHit('map', 'ghost', 'Ghost Reactor');
expectHit('x-com-102', 'blocks', 'Monke Blocks');
expectHit('bridge', 'mall', 'Good Monke Mall');
expectHit('map', 'Temple', 'Temple');
expectHit('map', 'Crawlspace', 'Crawlspace');
expectHit('map', 'Destinations', 'Destinations');
expectHit('map', 'Nucleus', 'Nucleus');
expectHit('map', 'Attic', 'Attic');
expectHit('map', 'Cave Mines', 'Cave Mines');
expectHit('map', 'Deep Mines', 'Deep Mines');
expectHit('map', 'Proto Mines', 'Proto Mines');
expectHit('mode', 'freezetag', 'Freeze Tag');
expectHit('mode', 'huntdown', 'Huntdown');
expectHit('mode', 'casual', 'Casual');
expectHit('mode', 'superinfection', 'Super Infection');
expectHit('mode', 'prop haunt', 'Prop Haunt');
expectHit('mode', 'monkey ball', 'Monke Ball');
expectHit('mode', 'hoverboardracing', 'Hoverboard Racing');
expectHit('mode', 'custom', 'Custom');
expectHit('mode', 'ranked', 'Ranked');
expectHit('mode', 'Ghost Tag', 'Ghost Tag');
expectHit('mode', 'ghost', 'Ghost Tag');
expectHit('mode', 'Ambush', 'Ambush');
expectHit('mode', 'Super Casual', 'Super Casual');
expectHit('mode', 'Party', 'Party');
expectHit('addedmode', 'Super Infection', 'Super Infection');
expectHit('addedmode', 'Prop Haunt', 'Prop Haunt');
expectHit('timer', 'Freeze Tag', 'Freeze Tag');
expectHit('headset', 'valve index', 'Index');
expectHit('headset', 'quest', 'Quest 2');
expectHit('controller', 'quest', 'Quest controller');
expectHit('controller', 'valve index', 'Index controller');
expectHit('controller', 'Quest 3 controller', 'Quest 3 controller');
expectHit('controller', 'Quest 2 controller', 'Quest 2 controller');
expectHit('controller', 'Quest 3', 'Quest 3 controller');
expectHit('controller', 'Quest 2', 'Quest 2 controller');
expectHit('controller', 'PSVR2', 'PSVR2 Sense');
expectHit('controller', 'Pico', 'Pico controller');
expectHit('controller', 'WMR', 'WMR controller');
expectHit('controller', 'Steam', 'Steam controller');
expectHit('controller', 'PSVR2 Sense', 'PSVR2 Sense');
expectHit('controller', 'Pico controller', 'Pico controller');
expectHit('controller', 'WMR controller', 'WMR controller');
expectHit('controller', 'Touch Pro', 'Touch Pro');
expectHit('controller', 'Steam controller', 'Steam controller');
expectHit('rocks', 'Fur', 'Fur');
expectHit('rocks', 'Paw', 'Paw');
expectHit('rocks', 'Skin', 'Skin');
expectHit('x-vr-011', 'valve index', 'Index controller');
expectHit('move', 'climbing', 'Climb');
expectHit('move', 'jumping', 'Jump');
expectHit('move', 'running', 'Run');
expectHit('move', 'falling', 'Fall');
expectHit('move', 'swinging', 'Swing');
expectHit('move', 'sliding', 'Slide');
expectHit('move', 'gliding', 'Glide');
expectHit('move', 'wall running', 'Wall run');
expectHit('move', 'wallrunning', 'Wall run');
expectHit('speed', 'wall boost', 'Wall boost');
expectHit('speed', 'wall boosting', 'Wall boost');
expectHit('speed', 'wall boost trick', 'Wall boost');
expectHit('route', 'ziplining', 'Zipline');
expectHit('hand', 'grabbing', 'Grab');
expectHit('slow', 'lagging', 'Lag');
expectHit('controller', 'quest3 controller', 'Quest 3 controller');
expectHit('controller', 'psvr2sense', 'PSVR2 Sense');
expectSuggest('map', 'forst', 'Forest');
expectSuggest('map', 'forst map', 'Forest');
expectSuggest('mode', 'freezetagg', 'Freeze Tag');
expectSuggest('mode', 'gohst tag', 'Ghost Tag');
expectSuggest('mode', 'ghsot tag', 'Ghost Tag');
expectSuggest('move', 'sprin jump', 'Spring jump');
expectSuggest('move', 'wall boostt', 'Wall boost');
expectSuggest('mode', 'ghost tagg', 'Ghost Tag');
expectSuggest('mode', 'freeze tagg', 'Freeze Tag');
expectSuggest('mode', 'super infektion', 'Super Infection');
expectSuggest('controller', 'quest 2 controllerr', 'Quest 2 controller');
expectHit('speed', 'boost', 'Wall boost');
expectHit('move', 'boost', 'Wall boost');
expectHit('x-com-156', 'squeaker', 'They are a squeaker');
expectHit('x-com-130', 'shiny rocks', 'They beg for shiny rocks');
expectHit('x-com-070', 'private lobby', 'A private lobby');
expectHit('x-world-059', 'swamp', 'Swamp');
expectHit('x-world-124', 'void', 'Void');
expectHit('x-com-154', 'it flops', 'It flopped');
expectHit('x-com-154', 'it flopped', 'It flopped');
expectHit('x-com-154', 'does bad', 'It does bad');
expectHit('x-com-154', 'it does bad', 'It does bad');
expectHit('x-com-070', 'make a group', 'Make a group');
expectHit('x-com-087', 'change your outfit', 'Change your outfit');
expectHit('x-com-130', 'they scam', 'They scam');
expectHit('x-com-146', 'they said sorry', 'They said sorry');
expectHit('x-com-156', 'they are young', 'They are young');
expectHit('forest', 'stone', 'Stone');
expectHit('x-com-154', 'it was spam', 'It was spam');
expectHit('x-com-156', 'loud', 'They are loud');
expectHit('move', 'fly', 'Glide');
expectHit('move', 'flying', 'Glide');

// The answers a player would actually type first must be accepted. These are
// the obvious, common answers that the topic pools used to miss.
expectHit('x-map-021', 'climb', 'Climb a tree');
expectHit('x-map-021', 'run', 'Run');
expectHit('x-map-021', 'zipline', 'Take the zipline');
expectHit('getcosmetic', 'buy it', 'Buy it');
expectHit('getcosmetic', 'open a crate', 'Open a crate');
expectHit('x-world-138', 'hat', 'A hat');
expectHit('x-world-138', 'trail', 'A trail');
expectHit('x-com-157', 'their mic broke', 'Their mic broke');
expectHit('x-com-157', 'they got shy', 'They got shy');
expectHit('report', 'they cheat', 'Cheating');
expectHit('report', 'they scream', 'Screaming');
expectHit('x-dev-033', 'test build', 'Test build');
expectHit('x-world-036', 'rubber band', 'Rubber band');
expectHit('x-com-055', 'speedrun clan', 'Speedrun clan');
expectHit('x-vr-031', 'quest 2', 'Quest 2');
expectHit('head', 'visor', 'Visor');
expectHit('biome', 'desert', 'Desert');
expectHit('x-cos-014', 'pumpkins', 'Pumpkins');
expectHit('x-play-099', 'host a map night', 'Host a map night');
expectHit('x-move-081', 'panic jumping', 'Panic jumping');
expectHit('x-world-064', 'a cellar', 'A cellar');
expectHit('x-world-120', 'skybox', 'A skybox');
expectHit('x-move-109', 'fakeout', 'Fakeouts');

// Answer-type routing: a mode question keeps its modes, a "kind of" question
// answers with that kind of thing, and a skill question answers with a skill.
expectHit('x-mode-048', 'infection', 'Infection');
expectHit('x-mode-048', 'hide and seek', 'Hide and seek');
expectHit('x-map-071', 'footsteps', 'Footsteps');
expectHit('x-dev-036', 'freeze tag', 'Freeze Tag');
expectHit('x-dev-001', 'steam', 'SteamVR');
expectHit('x-dev-001', 'sidequest', 'Sidequest');
expectHit('x-com-046', 'tryhard', 'Tryhard');
expectHit('x-com-052', 'og', 'OG');
expectHit('x-com-117', 'nice', 'Nice');
expectHit('x-world-074', 'smog', 'Smog');
expectHit('x-dev-023', 'report', 'Report');
expectHit('x-skill-003', 'modding', 'Modding');
expectHit('x-world-082', 'mirror', 'A mirror');
expectHit('x-world-017', 'chirp', 'Chirp');
expectHit('x-world-019', 'fish', 'Fish');
expectHit('x-world-023', 'moss', 'Moss');
expectHit('x-world-024', 'blue', 'Blue');
expectHit('x-world-073', 'blizzard', 'Blizzard');
expectHit('x-world-080', 'silhouette', 'Silhouette');
expectHit('x-com-056', 'clan server', 'Clan server');
expectHit('x-com-041', 'quick match', 'Quick match');
expectHit('x-skill-044', 'montage', 'Montage');

// Wrong-type families audit 2 named: each answer below belongs to the thing the
// question asked about, not to the map or the update around it.
expectHit('colour', 'red', 'Red');
expectHit('x-move-032', 'ice', 'Ice');
expectHit('x-move-050', 'branch', 'A branch');
expectHit('x-move-086', 'lag spike', 'Lag');
expectHit('x-move-086', 'dead battery', 'A dead battery');
expectHit('x-world-063', 'mirror', 'Mirror');
expectHit('x-world-063', 'chrome ball', 'A chrome ball');
expectHit('moves', 'platform', 'A platform');
expectHit('x-map-119', 'sign', 'Sign');
expectHit('x-map-119', 'rule board', 'A rule board');
expectHit('x-vr-024', 'quest 1', 'Quest 1');
expectHit('x-vr-042', 'fitxr', 'FitXR');
expectHit('x-play-016', 'stretch', 'Stretch');
expectHit('x-dev-028', 'fps', 'FPS');
expectHit('x-dev-046', 'new spawn', 'New spawn');
expectHit('x-dev-046', 'new shortcut', 'A new shortcut');
expectHit('x-world-135', 'old map', 'An old map');
expectHit('x-com-060', 'bracket tournament', 'A bracket tournament');
expectHit('x-com-051', 'silent lurker', 'A silent lurker');
expectHit('x-play-106', 'win a race', 'Win a race');

// Questions that used to assume a feature Gorilla Tag does not have (hand
// tracking movement, a jump button, referees, digging, flying) now ask about
// things a real player can answer, and the answers are the real ones.
expectHit('x-move-065', 'jump', 'Jump');
expectHit('x-move-065', 'leave and rejoin', 'Leave and rejoin');
expectHit('x-move-059', 'swing', 'Swing');
expectHit('x-move-060', 'movement mode', 'Movement mode');
expectHit('x-move-063', 'refresh rate', 'Refresh rate');
expectHit('x-move-064', 'fresh battery', 'Fresh battery');
expectHit('x-move-117', 'movement mode', 'Movement mode');
expectHit('x-move-018', 'wall run', 'Wall run');
expectHit('x-move-024', 'grab a rail', 'Grab a rail');
expectHit('x-skill-048', 'movement mode', 'Movement mode');
expectHit('x-play-123', 'use your thumb', 'Use your thumb');
expectHit('x-dev-045', 'climb speed', 'Climb speed');
expectHit('x-dev-022', 'videos', 'Videos');
expectHit('x-mode-024', 'ghost tag', 'Ghost Tag');
expectHit('x-mode-038', 'casual', 'Casual');
expectHit('x-mode-046', 'freeze tag', 'Freeze Tag');
expectHit('x-mode-055', 'paintbrawl', 'Paintbrawl');
expectHit('x-mode-056', 'the map', 'The map');
expectHit('x-mode-059', 'prop hunt', 'Prop Hunt');
expectHit('x-mode-071', 'infection', 'Infection');
expectHit('x-mode-073', 'monke ball', 'Monke Ball');
expectHit('x-mode-074', 'paintbrawl', 'Paintbrawl');
expectHit('x-mode-075', 'custom', 'Custom');
expectHit('x-mode-077', 'ambush', 'Ambush');
expectHit('x-mode-078', 'casual', 'Casual');
expectHit('x-com-013', 'report them', 'Report them');
expectHit('x-map-121', 'dock', 'A dock');
expectHit('x-map-090', 'arcade', 'Arcade');
expectHit('x-map-091', 'city', 'City');
expectHit('x-map-107', 'forest', 'Forest');
expectHit('x-map-110', 'basement', 'Basement');
expectHit('x-vr-003', 'track your hands', 'Track your hands');
expectHit('x-vr-004', 'strap', 'Strap');
expectHit('x-vr-005', 'your head', 'Your head');
expectMiss('x-move-056', 'hand tracking');
expectMiss('x-move-060', 'hand tracking');
expectMiss('x-move-117', 'hand tracking');
expectMiss('x-vr-003', 'index');
expectMiss('x-vr-005', 'quest 3');
expectHit('x-mode-073', 'tag', 'Tag');
expectHit('x-mode-065', 'freeze tag', 'Freeze Tag');
expectMiss('x-move-060', 'cable');
expectMiss('x-move-060', 'controller');
expectMiss('x-move-056', 'battery');
expectMiss('x-move-056', 'strap');
expectMiss('button', 'headset');
expectHit('x-move-057', 'climb', 'Climb');
expectHit('x-world-113', 'nostalgia', 'Nostalgia');
expectHit('x-world-113', 'memories', 'Memories');
expectHit('x-world-113', 'updates', 'Updates');
expectHit('x-world-113', 'graphics', 'Graphics');
expectHit('x-map-013', 'maze', 'Maze');
expectHit('x-map-013', 'tv', 'TV');
expectHit('x-map-013', 'fan', 'Fan');
expectHit('x-map-013', 'computer', 'Computer');
expectHit('x-map-013', 'leader board', 'Leaderboard');
expectHit('x-map-013', 'cosmetic stand', 'Cosmetic stand');
expectHit('x-world-045', 'maze', 'Maze');
expectHit('x-world-045', 'tv', 'TV');
expectHit('x-world-045', 'fan', 'Fan');
expectHit('x-world-045', 'computer', 'Computer');
expectHit('x-world-045', 'leaderboard', 'Leaderboard');
expectHit('x-world-045', 'cosmetic stand', 'Cosmetic stand');
expectHit('x-map-013', 'television', 'Television');
expectHit('x-map-013', 'cosmetic shelf', 'Cosmetic shelf');
expectHit('x-map-013', 'cosmetic shelves', 'Cosmetic shelves');
expectHit('x-map-013', 'gorilla os', 'GorillaOS');
expectHit('x-map-013', 'building mat', 'Building mat');
expectHit('x-map-013', 'game mode changer', 'Gamemode changer');
expectHit('x-map-013', 'wind thingy', 'Wind thingy');
expectHit('x-world-045', 'wind thingy', 'Wind thingy');
expectMiss('x-move-117', 'sound');
expectMiss('x-move-063', 'quest 3');
expectMiss('x-move-064', 'strap');
expectMiss('x-move-065', 'crouch');
expectMiss('x-mode-070', 'the mall');
expectMiss('x-mode-076', 'finish first');
expectMiss('x-vr-003', 'battery');
expectMiss('x-vr-004', 'cable');
expectMiss('x-vr-005', 'your light');
expectMiss('x-map-021', 'minecart');
expectHit('version', 'a bug', 'A bug');
expectHit('updateyear', 'cosmetics', 'Cosmetics');
expectHit('added2024', 'forest', 'Forest');
expectHit('modegoal', 'get tagged', 'Get tagged');
expectHit('x-world-069', 'sunbeam', 'Sunbeam');
expectHit('x-world-134', 'limited cosmetic', 'A limited cosmetic');
expectHit('x-world-136', 'portal', 'A portal');
expectHit('x-world-095', 'balloon', 'A balloon');
// Fragile things a player would actually type, plus the material fallback
// answers that used to sneak in (steel, concrete) and must not score.
expectHit('x-world-087', 'window', 'Window');
expectHit('x-world-087', 'bottle', 'Bottle');
expectHit('x-world-087', 'mirror', 'Mirror');
expectHit('x-world-087', 'balloon', 'Balloon');
expectHit('x-world-087', 'light bulb', 'Light bulb');
expectHit('x-world-087', 'cup', 'Cup');
expectHit('x-world-087', 'plate', 'Plate');
expectHit('x-world-087', 'pot', 'Pot');
expectHit('x-world-087', 'jar', 'Jar');
expectHit('x-world-087', 'snowflake', 'Snowflake');
expectHit('x-world-087', 'icicle', 'Icicle');
expectHit('x-world-087', 'ice', 'Ice');
expectHit('x-world-087', 'thin ice', 'Ice');
expectHit('x-world-087', 'leaf', 'Leaf');
expectHit('x-world-087', 'leaves', 'Leaf');
expectHit('x-world-087', 'branch', 'Branch');
expectHit('x-world-087', 'cardboard', 'Cardboard');
expectHit('x-world-087', 'cardboard box', 'Cardboard');
expectHit('x-world-087', 'ornament', 'Ornament');
expectHit('x-world-087', 'eggshell', 'Eggshell');
expectHit('x-world-087', 'snow globe', 'Snow globe');
expectHit('x-world-087', 'snowglobe', 'Snow globe');
expectHit('x-world-087', 'snowglobes', 'Snow globe');
expectHit('x-world-087', 'windowpane', 'Window');
expectHit('x-world-087', 'windowpanes', 'Window');
expectHit('x-world-087', 'lenses', 'Lens');
expectHit('x-world-087', 'hourglass', 'Hourglass');
expectHit('x-world-087', 'hour glass', 'Hourglass');
expectHit('x-world-087', 'candle', 'Candle');
expectHit('x-world-087', 'lantern', 'Lantern');
expectHit('x-world-087', 'terrarium', 'Terrarium');
expectMiss('x-world-087', 'steel');
expectMiss('x-world-087', 'concrete');
expectMiss('x-world-087', 'stone');
expectMiss('x-world-087', 'sand');
expectMiss('x-world-087', 'wood');

// Every one of this prompt's 40 answers must resolve to itself, so a pool
// entry shadowed by a curated word cannot sit in the answer list unclaimed.
{
  const fragile = PROMPTS.find((prompt) => prompt.id === 'x-world-087');
  if (!fragile) {
    fail('missing test prompt x-world-087');
  } else {
    for (const entry of commonAnswerEntries(fragile)) {
      expectHit('x-world-087', entry.label, entry.label);
    }
  }
}
expectHit('x-world-097', 'bee', 'A bee');
expectHit('x-world-143', 'time', 'Time');
expectHit('x-world-142', 'depth', 'Depth');
expectHit('x-com-132', 'drama', 'Drama');

let totalAnswers = 0;
let gorillionAnswers = 0;
let promptsWithGorillion = 0;
for (const prompt of PROMPTS) {
  const gorillions = prompt.answers.filter((answer) => answer.tier === 'gorillion').length;
  totalAnswers += prompt.answers.length;
  gorillionAnswers += gorillions;
  if (gorillions > 0) promptsWithGorillion += 1;
  if (gorillions > 1) fail(`${prompt.id} has ${gorillions} gorillion answers`);
}
console.log(
  `answers: ${totalAnswers} · gorillion answers: ${gorillionAnswers} (${(
    (gorillionAnswers / totalAnswers) *
    100
  ).toFixed(1)}%) · prompts with one: ${promptsWithGorillion} (budget ${GORILLION_BUDGET})`,
);
if (promptsWithGorillion !== GORILLION_BUDGET) {
  fail(`gorillion prompts ${promptsWithGorillion} != budget ${GORILLION_BUDGET}`);
}
if (gorillionAnswers !== GORILLION_BUDGET) {
  fail(`gorillion answers ${gorillionAnswers} != budget ${GORILLION_BUDGET}`);
}
console.log('gorillion prompts:');
for (const prompt of PROMPTS) {
  const answer = prompt.answers.find((entry) => entry.tier === 'gorillion');
  if (answer) console.log(`  ${prompt.id} — ${prompt.text} → ${answer.label}`);
}

for (const category of CATEGORIES) {
  const count = PROMPTS.filter((prompt) => prompt.category === category.key).length;
  const rare = PROMPTS.filter(
    (prompt) =>
      prompt.category === category.key &&
      prompt.answers.some((answer) => answer.tier === 'gorillion'),
  ).length;
  console.log(`  ${category.key.padEnd(10)} ${count} · gorillion ${rare}`);
  if (count === 0) fail(`category ${category.key} is empty`);
  if (rare === 0) fail(`category ${category.key} has no gorillion prompt`);
}

const STOP = new Set(
  'name something a an the in of to you your can that is it with for on at from and or do does would gorilla tag'.split(
    ' ',
  ),
);
function tokens(text: string): Set<string> {
  return new Set(
    normalize(text)
      .split(' ')
      .filter((word) => word.length > 2 && !STOP.has(word)),
  );
}
function jaccard(a: Set<string>, b: Set<string>): number {
  let intersection = 0;
  for (const value of a) if (b.has(value)) intersection += 1;
  const union = a.size + b.size - intersection;
  return union === 0 ? 1 : intersection / union;
}

const tokenSets = PROMPTS.map((prompt) => tokens(prompt.text));
const near: Array<{ score: number; a: string; b: string }> = [];
for (let i = 0; i < PROMPTS.length; i += 1) {
  for (let j = i + 1; j < PROMPTS.length; j += 1) {
    const score = jaccard(tokenSets[i]!, tokenSets[j]!);
    if (score >= 0.72) near.push({ score, a: PROMPTS[i]!.id, b: PROMPTS[j]!.id });
  }
}
near.sort((a, b) => b.score - a.score);
console.log(`near-duplicate prompt texts (>=0.72): ${near.length}`);
for (const pair of near.slice(0, 25)) {
  console.log(`  ${pair.score.toFixed(2)} ${pair.a} / ${pair.b}`);
}
if (near.some((pair) => pair.score >= 0.9)) fail('near-identical prompt text at >=0.90');

const answerSets = PROMPTS.map((prompt) => new Set(prompt.answers.map((answer) => answer.key)));
const shared: Array<{ score: number; a: string; b: string }> = [];
for (let i = 0; i < PROMPTS.length; i += 1) {
  for (let j = i + 1; j < PROMPTS.length; j += 1) {
    if (PROMPTS[i]!.category !== PROMPTS[j]!.category) continue;
    const score = jaccard(answerSets[i]!, answerSets[j]!);
    if (score >= 0.72) shared.push({ score, a: PROMPTS[i]!.id, b: PROMPTS[j]!.id });
  }
}
shared.sort((a, b) => b.score - a.score);
console.log(`shared answer banks (>=0.72): ${shared.length}`);
for (const pair of shared.slice(0, 15)) {
  console.log(`  ${pair.score.toFixed(2)} ${pair.a} / ${pair.b}`);
}
const collisions = shared.filter((pair) => pair.score >= 0.9);
console.log(`answer banks at >=0.90: ${collisions.length}`);
for (const pair of collisions) {
  console.log(`  ! ${pair.score.toFixed(2)} ${pair.a} / ${pair.b}`);
}
if (collisions.length > 0) fail('near-identical answer bank at >=0.90');

const seen = new Map<string, number>();
for (let day = 1; day <= 180; day += 1) {
  const prompts = divePrompts(day);
  const dayIds = new Set(prompts.map((prompt) => prompt.id));
  if (prompts.length !== PROMPTS_PER_DIVE) fail(`day ${day} has ${prompts.length} prompts`);
  if (dayIds.size !== PROMPTS_PER_DIVE) fail(`day ${day} repeats a prompt`);
  for (const prompt of prompts) {
    const first = seen.get(prompt.id);
    if (first) fail(`${prompt.id} repeats on days ${first} and ${day}`);
    seen.set(prompt.id, day);
  }
}
console.log(`180-day coverage: ${seen.size} unique prompts`);
if (seen.size !== PROMPTS.length) fail(`coverage ${seen.size} != ${PROMPTS.length}`);

const ceilings = new Map<number, number>();
for (let day = 1; day <= 180; day += 1) ceilings.set(day, diveCeiling(day));
const ceilingTally = new Map<number, number>();
for (const value of ceilings.values()) {
  ceilingTally.set(value, (ceilingTally.get(value) ?? 0) + 1);
}
console.log(
  `180-day ceilings: ${[...ceilingTally]
    .sort((left, right) => left[0] - right[0])
    .map(([value, count]) => `${value}×${count}`)
    .join(' · ')}`,
);
if (![...ceilings.values()].some((value) => value >= 625)) {
  fail('no scheduled dive can reach the top band');
}

const dayOne = divePrompts(1);
const perfectDayOne = dayOne.map((prompt) => {
  const best = prompt.answers.reduce((left, right) =>
    TIERS[right.tier].points > TIERS[left.tier].points ? right : left,
  );
  return {
    promptId: prompt.id,
    key: best.key,
    label: best.label,
    tier: best.tier,
    points: TIERS[best.tier].points,
    timedOut: false,
  };
});
if (
  resultCeiling({
    id: 'day-one-perfect',
    mode: 'daily',
    dive: 1,
    at: 0,
    score: ceilingOf(dayOne),
    answers: perfectDayOne,
  }) !== ceilingOf(dayOne)
) {
  fail('result ceiling does not match the dive ceiling');
}

const maxOneGorillion =
  TIERS.gorillion.points + (PROMPTS_PER_DIVE - 1) * TIERS.deepcut.points;
const minTwoGorillion =
  2 * TIERS.gorillion.points + (PROMPTS_PER_DIVE - 2) * TIERS.deepcut.points;
const top = BANDS[BANDS.length - 1]!;
console.log(
  `top band: ${top.name} at ${top.min}; best one-gorillion climb: ${maxOneGorillion}; minimum two-gorillion climb: ${minTwoGorillion}`,
);
if (top.min <= maxOneGorillion) fail(`top band ${top.min} is reachable with one gorillion`);
if (top.min !== minTwoGorillion) fail(`top band ${top.min} != ${minTwoGorillion}`);
if (top.tier !== 'gorillion') fail('top band is not the gorillion band');
if (top.minGorillions !== 2) fail('top band does not require two gorillion answers');
for (const band of BANDS) {
  if (!band.color) fail(`band ${band.name} has no colour`);
}

const noGorillion = Array.from({ length: PROMPTS_PER_DIVE }, () => ({ tier: 'deepcut' as const }));
const twoGorillion = noGorillion.map((entry, index) =>
  index < 2 ? { tier: 'gorillion' as const } : entry,
);
if (bandFor(minTwoGorillion, noGorillion).name !== 'Canopy') {
  fail('625 without two gorillions is not Canopy');
}
if (bandFor(minTwoGorillion, twoGorillion).name !== 'One in a Gorillion') {
  fail('625 with two gorillions is not the top band');
}
if (bandFor(minTwoGorillion - 1, twoGorillion).name !== 'Canopy') {
  fail('624 with two gorillions is not Canopy');
}
if (bandFor(MAX_SCORE, []).name !== 'Canopy') {
  fail('a perfect score with no entries is not gated');
}
if (bandFor(minTwoGorillion, []).name !== 'Canopy') {
  fail('the top band can be reached without entries');
}

let cursor = -1;
for (const band of BANDS) {
  if (band.min !== cursor + 1) fail(`band ${band.name} starts at ${band.min}, expected ${cursor + 1}`);
  cursor = band.max;
}
if (cursor !== MAX_SCORE) fail(`bands end at ${cursor}, expected ${MAX_SCORE}`);

if (errors.length > 0) {
  console.error(`\nBANK FAILED with ${errors.length} issue(s)`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log('\nBANK OK');

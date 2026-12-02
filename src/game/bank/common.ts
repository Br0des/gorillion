import type { Answer, Category, Prompt } from '../types';
import { TIERS, type TierKey } from '../tiers';
import { looseForms, normalize } from '../text';

/** Every question should accept about this many answers. */
export const ANSWERS_PER_PROMPT = 40;

/**
 * Common answers, grouped by topic, that top up every prompt to
 * ANSWERS_PER_PROMPT. Fill order is:
 *
 *   1. a pinned pool for prompts whose topic the guess cannot know
 *   2. the answer's kind, for "name a kind / type of X" questions
 *   3. a decisive head noun or phrase ("returning feature", "moderation tool")
 *   4. the question's shape, for way / reason / place questions
 *   5. a topic keyword, then the pool that overlaps the curated answers
 *
 * Two rules keep the fill honest:
 *  - Pool answers are everyday Gorilla Tag vocabulary. If a normal player would
 *    not say it in a lobby, it does not belong in a pool.
 *  - The answer's type matters more than its topic. "Name a way to get around
 *    the Forest map" is answered with movement, not with scenery; "name a
 *    reason to mute someone" is answered with reasons, not with map parts.
 *
 * Extra answers climb from Moss to Rare as they get less obvious; Gorillion
 * stays reserved for the curated bank's single top answer.
 */
const POOLS: Record<string, string[]> = {
  mapName: [
    'Forest', 'City', 'Canyon', 'Caves', 'Mountains', 'Clouds', 'Basement', 'Beach',
    'Metropolis', 'Bayou', 'Mines', 'Arcade', 'Monke Blocks', 'Ghost Reactor', 'Taiga',
    'Swamp', 'Hoverpark', 'Critters', 'Share My Blocks', 'Ranked', 'Space',
    'Good Monke Mall', 'Temple', 'Crawlspace', 'Destinations', 'Nucleus', 'Attic',
    'Cave Mines', 'Deep Mines', 'Proto Mines', 'Pyramid', 'Tutorial', 'A custom map',
    'A private map', 'A modded map', 'A community map', 'A minigame map', 'The hub',
    'The lobby', 'A new map', 'An old map',
  ],
  // Things a player can point at in a map. Ordered so the everyday scenery a
  // lobby talks about comes first; the odd set piece sits at the rare end.
  map: [
    'Tree', 'Rock', 'Stone', 'Grass', 'Bench', 'Sign', 'Lamp', 'Bridge', 'Crate',
    'Platform', 'Ladder', 'Tunnel', 'Cave', 'Water', 'Mushroom', 'Flower', 'Fence',
    'Gate', 'Door', 'Window', 'Roof', 'Stairs', 'Ramp', 'Slide', 'Zipline', 'Rope',
    'Campfire', 'Tent', 'Flag', 'Statue', 'Fountain', 'Chest', 'Key', 'Button',
    'Lever', 'Scoreboard', 'Timer', 'Spawn', 'Portal', 'Robot', 'Reactor', 'Minecart',
    'Barrel', 'Box', 'Shelf', 'Counter', 'Chair', 'Table', 'Trash can', 'Car', 'Road',
    'Streetlight', 'Building', 'Billboard', 'Sidewalk', 'Bus', 'Traffic light', 'Sand',
    'Snow', 'Crystal', 'Waterfall', 'River', 'Log', 'Stump', 'Vine', 'Leaf', 'Branch',
    'Wall', 'Floor', 'Ceiling', 'Picnic table', 'Treehouse', 'Elevator',
    'Vending machine', 'Mannequin', 'Poster', 'Banner', 'Pipe', 'Vent', 'Well', 'Boat',
    'Ball', 'Trampoline', 'Swing', 'Spider web', 'Finish line',
  ],
  mode: [
    'Tag', 'Infection', 'Huntdown', 'Freeze Tag', 'Ghost Tag', 'Prop Hunt',
    'Super Infection', 'Casual', 'Ranked', 'Custom', 'Minigames', 'Hide and seek',
    '1v1', 'Party', 'Roleplay', 'Chill', 'Warmup', 'Speedrun', 'Obby', 'Parkour',
    'Spleef', 'Floor is lava', 'Simon says', 'Musical chairs', 'Dodgeball', 'Soccer',
    'Basketball', 'Racing', 'Monke Ball', 'Paintbrawl', 'Guardian', 'Ambush',
    'Hoverboard Racing', 'Prop Haunt', 'Capture the flag', 'King of the hill',
    'Last man standing', 'Team tag', 'Sword fight', 'Sumo', 'Boxing', 'Trivia',
    'Karaoke', 'Zombie', 'VIP', 'Super Casual', 'Private', 'Public', 'Event', 'Seasonal',
  ],
  // Kinds of place a map is built in.
  biome: [
    'Forest', 'Cave', 'City', 'Mountain', 'Beach', 'Canyon', 'Swamp', 'Space', 'Mall',
    'Basement', 'Desert', 'Snow', 'Jungle', 'Ruins', 'Underwater', 'Sky', 'Volcano',
    'Island', 'Temple', 'Mines', 'Village', 'Castle', 'Dungeon', 'Sewer', 'Arcade',
    'Metropolis', 'Suburb', 'Farm', 'Park', 'Harbor', 'Space station', 'Clouds',
    'Attic', 'Tunnel', 'Taiga', 'Bayou', 'Pyramid', 'Crawlspace', 'Nucleus',
  ],
  // Tag effects a monke can wear.
  tageffect: [
    'Candy corn', 'Bats', 'Hearts', 'Rainbow', 'Snow', 'Fire', 'Sparkles', 'Stars',
    'Skulls', 'Lightning', 'Ghosts', 'Pumpkins', 'Snowflakes', 'Confetti', 'Bubbles',
    'Flames', 'Smiley', 'Flowers', 'Leaves', 'Music notes', 'Zaps', 'Orbs', 'Trails',
    'Ice', 'Lava', 'Slime', 'Glitch', 'Neon', 'Smoke', 'Spirals', 'Planets', 'Moons',
    'Candy', 'Rings', 'Runes', 'Pixel hearts', 'Spark trails', 'Bubbles pop',
  ],
  rule: [
    'Last one standing', 'No camping', 'No teaming', 'No mods', 'Time limit', 'One life',
    'No grabbing', 'Stay in bounds', 'Tag backs', 'No hiding', 'Sudden death',
    'Random tagger', 'No flying', 'No glitching', 'First to 10', 'No rematches',
    'Friendly fire off', 'Everyone starts', 'Host picks', 'No spawn camping',
    'No spawn killing', 'No glitch abuse', 'No exploits', 'No hacking', 'No cheating',
    'No swearing', 'No bullying', 'No spawn trapping', 'No camping the goal',
    'No hiding the flag', 'No stealing', 'No griefing', 'No building in spawn',
    'No blocking doors', 'No team killing', 'No quitting', 'No pausing', 'No stalling',
    'No outside help', 'No alt accounts',
  ],
  queue: [
    'Casual', 'Ranked', 'Competitive', 'Quick match', 'Custom', 'Private', 'Public',
    'Party', 'Solo', 'Duo', 'Squad', '1v1', 'Minigames', 'Event', 'Seasonal',
    'Ranked solo', 'Ranked duo', 'Casual solo', 'Custom lobby', 'Practice',
    'Ranked party', 'Casual party', 'Custom match', 'Private match', 'Public match',
    'Solo queue', 'Duo queue', 'Squad queue', 'Ranked queue', 'Casual queue',
    'Event queue', 'Seasonal queue', 'Minigame queue', 'Practice queue', 'Warmup queue',
    'Competitive queue', 'Quick play', 'Find match', 'Join friend', 'Invite only',
  ],
  win: [
    'Tag everyone', 'Survive', 'Last one standing', 'Touch the flag', 'Reach the top',
    'Finish first', 'Capture the flag', 'Score the most', 'Do not get tagged',
    'Hide until the timer', 'Complete the course', 'Get the most points',
    'Knock them off', 'Stay on the platform', 'Find the hidden item', 'Collect the most',
    'Be the last monke', 'Finish the race', 'Hold the point', 'Win the 1v1',
    'Tag the most', 'Survive the longest', 'Reach the goal', 'Score first', 'Score last',
    'Capture the point', 'Defend the point', 'Find the secret', 'Escape the map',
    'Defeat the boss', 'Win the race', 'Finish the course', 'Knock everyone off',
    'Hold the flag', 'Return the flag', 'Get the highest score', 'Complete the objective',
    'Be the last one', 'Tag the last player', 'Hide the longest',
  ],
  lose: [
    'Get tagged', 'Fall off', 'Time out', 'Disconnect', 'Get kicked', 'Miss the jump',
    'Get caught', 'Lose the race', 'Get last', 'Break a rule', 'Get infected',
    'Run out of time', 'Fall in the void', 'Get cornered', 'Get eliminated',
    'Get outplayed', 'Team loses', 'Miss the target', 'Get stuck', 'Give up',
    'Get eliminated first', 'Get tagged out', 'Fall in lava', 'Fall in water',
    'Miss the platform', 'Hit the wall', 'Get stuck in a tree', 'Get stuck in a wall',
    'Lag out', 'Crash', 'Run out of lives', 'Get timed out', 'Get disqualified',
    'Get reported', 'Get banned', 'Get kicked from the lobby', 'Lose your team',
    'Lose the objective', 'Get spawn trapped', 'Give up early',
  ],
  cosmetic: [
    'Hat', 'Mask', 'Badge', 'Fur', 'Paw', 'Shirt', 'Glasses', 'Wings', 'Tail', 'Horns',
    'Crown', 'Backpack', 'Shoes', 'Gloves', 'Scarf', 'Cape', 'Helmet', 'Trail',
    'Face paint', 'Skin', 'Bucket hat', 'Propeller hat', 'Hockey mask', 'Earring',
    'Necklace', 'Bracelet', 'Ring', 'Belt', 'Suspenders', 'Jacket', 'Hoodie', 'Pants',
    'Shorts', 'Socks', 'Boots', 'Sandals', 'Wig', 'Beard', 'Mustache', 'Monocle',
    'Tiara', 'Bandana', 'Headband', 'Badge holder', 'Name tag',
  ],
  color: [
    'Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Pink', 'Orange', 'Black', 'White',
    'Gold', 'Silver', 'Neon', 'Holographic', 'Rainbow', 'Brown', 'Gray', 'Cyan',
    'Lime', 'Magenta', 'Teal', 'Maroon', 'Navy', 'Turquoise', 'Indigo', 'Violet',
    'Peach', 'Coral', 'Salmon', 'Mint', 'Olive', 'Beige', 'Ivory', 'Charcoal',
    'Crimson', 'Scarlet', 'Amber', 'Emerald', 'Sapphire', 'Lilac', 'Rose gold',
  ],
  material: [
    'Wood', 'Metal', 'Stone', 'Glass', 'Plastic', 'Fabric', 'Paper', 'Rubber',
    'Concrete', 'Clay', 'Ice', 'Crystal', 'Brick', 'Cloth', 'Leather', 'Foam',
    'Cardboard', 'Steel', 'Sand', 'Water', 'Snow', 'Gold', 'Silver', 'Copper', 'Iron',
    'Diamond', 'Ruby', 'Emerald', 'Quartz', 'Marble', 'Granite', 'Obsidian', 'Amber',
  ],
  vr: [
    'Headset', 'Controller', 'Trigger', 'Grip', 'Thumbstick', 'Button', 'Battery',
    'Charger', 'Cable', 'Boundary', 'Guardian', 'Strap', 'Lens', 'Foam', 'Trackpad',
    'Haptics', 'Passthrough', 'Refresh rate', 'Field of view', 'Tracking', 'Quest',
    'Index', 'PSVR2', 'Play space', 'Eye tracking', 'Face tracking',
    'Inside-out tracking', 'Base station', 'Camera', 'Sensor', 'Microphone', 'Speaker',
    'USB-C', 'Link cable', 'Air Link', 'SteamVR', 'Standalone', 'PCVR', 'Mixed reality',
    'Lens cover', 'Battery pack',
  ],
  // Ways a player actually moves. The first block is what a lobby says first.
  movement: [
    'Climb', 'Jump', 'Run', 'Swing', 'Slide', 'Wall run', 'Wall jump', 'Wall boost',
    'Fling', 'Launch', 'Glide', 'Bounce', 'Chain jump', 'Spring jump', 'Zipline',
    'Rope', 'Ladder', 'Boost pad', 'Bunny hop', 'Walk', 'Hop', 'Leap', 'Sprint',
    'Dash', 'Strafe', 'Climb the wall', 'Roll', 'Dive', 'Push', 'Pull', 'Grab', 'Mantle',
    'Vault', 'Ledge grab', 'Climb up', 'Climb down', 'Swing across', 'Jump across',
    'Jump off', 'Drop down', 'Wall climb', 'Push off the wall', 'Kick off the wall',
    'Swing your arms', 'Land', 'Fall', 'Spin', 'Flip', 'Zigzag', 'Weave', 'Duck',
    'Turn', 'Stop', 'Slow down', 'Speed up', 'Keep your arms up', 'Look ahead',
  ],
  // Getting from one side of a map to the other. Thinner than `movement` and
  // focused on the routes a map actually offers.
  traverse: [
    'Walk', 'Run', 'Climb', 'Jump', 'Swing', 'Slide', 'Zipline', 'Rope', 'Ladder',
    'Stairs', 'Ramp', 'Bridge', 'Tunnel', 'Cave', 'Launch', 'Glide', 'Wall run',
    'Wall jump', 'Wall boost', 'Chain jump', 'Bunny hop', 'Sprint', 'Hop',
    'Climb a tree', 'Swing on a vine', 'Take the zipline', 'Use the bridge',
    'Follow the path', 'Go through the cave', 'Take the tunnel', 'Climb the wall',
    'Use the ladder', 'Take the elevator', 'Use the launch pad',
    'Jump the gap', 'Slide down', 'Swing across', 'Climb up', 'Go around',
    'Take the shortcut', 'Use the slide', 'Drop down', 'Climb over', 'Walk across',
    'Jump across', 'Hop the fence', 'Take the stairs', 'Use the portal', 'Ride the boat',
    'Use the boost pad', 'Swing from a branch', 'Jump from tree to tree',
  ],
  nature: [
    'Tree', 'Rock', 'Grass', 'Water', 'Flower', 'Mushroom', 'Vine', 'Leaf', 'Branch',
    'Bush', 'Moss', 'Dirt', 'Sand', 'Snow', 'Ice', 'Crystal', 'Log', 'Fern', 'Cactus',
    'Puddle', 'Rose', 'Daisy', 'Tulip', 'Lily', 'Bird', 'Fish', 'Bug', 'Firefly',
    'Boulder', 'Pebble', 'Twig', 'Root', 'Pinecone', 'Acorn', 'Berry', 'Fruit', 'Seed',
    'Honey', 'Web', 'Nest', 'Wave', 'Seaweed', 'Cloud', 'Sun', 'Sky',
  ],
  sky: [
    'Cloud', 'Sun', 'Moon', 'Star', 'Sky', 'Rainbow', 'Sunset', 'Sunrise', 'Fog',
    'Storm', 'Bird', 'Skybox', 'Planet', 'Aurora', 'Lightning', 'Meteor', 'Balloon',
    'Plane', 'Kite', 'Haze', 'Clouds', 'Clear sky', 'Blue sky', 'Night sky', 'Stars',
    'Moonlight', 'Sunlight', 'Sunbeams', 'Horizon', 'Mountains', 'Birds', 'Planes',
    'Helicopter', 'Drone', 'Fireworks', 'Balloons', 'Kites', 'Northern lights',
    'Shooting star', 'Eclipse',
  ],
  property: [
    'Ice', 'Snow', 'Butter', 'Chocolate', 'Cheese', 'Wax', 'Candle', 'Plastic', 'Metal',
    'Glass', 'Sugar', 'Crayon', 'Glue', 'Soap', 'Rock', 'Ball', 'Trampoline', 'Spring',
    'Leaf', 'Feather', 'Balloon', 'Bubble', 'Shadow', 'Mirror', 'Gold', 'Silver',
    'Copper', 'Iron', 'Steel', 'Lead', 'Tin', 'Aluminum', 'Diamond', 'Ruby', 'Emerald',
    'Sapphire', 'Pearl', 'Coral', 'Amber', 'Obsidian', 'Granite', 'Marble', 'Quartz',
    'Slate',
  ],
  sound: [
    'Wind', 'Birds', 'Waterfall', 'Crickets', 'Echo', 'Drip', 'Rain', 'Leaves', 'Fire',
    'Wind chimes', 'Rumble', 'Hum', 'Creak', 'Splash', 'Footsteps', 'Music', 'Laughter',
    'Tag sound', 'Mic feedback', 'Screaming', 'Silence', 'Chime', 'Static', 'Bell', 'Horn',
    'Whistle', 'Drum', 'Guitar', 'Piano', 'Radio', 'TV', 'Fan', 'Clock', 'Alarm',
    'Doorbell', 'Phone', 'Notification', 'Typing', 'Click', 'Pop', 'Crash', 'Boom',
    'A door', 'A zipline', 'A minecart', 'A portal', 'A robot', 'A crowd', 'A squeaker',
  ],
  smell: [
    'Pine', 'Rain', 'Mud', 'Smoke', 'Salt', 'Moss', 'Flowers', 'Grass', 'Dirt',
    'Sweat', 'Rubber', 'Plastic', 'Fire', 'Food', 'Candy', 'Popcorn', 'Sea',
    'Cave air', 'Fresh air', 'Burning', 'Fresh cut grass', 'Rain on dirt', 'Wet dog',
    'Old wood', 'Paint', 'Gasoline', 'Bleach', 'Soap', 'Shampoo', 'Perfume',
    'Cologne', 'Coffee', 'Tea', 'Chocolate', 'Vanilla', 'Cinnamon', 'Mint', 'Lemon',
    'Orange', 'Bacon', 'Bread', 'Cookies',
  ],
  // What players actually do to each other in a lobby. This is also the pool for
  // every "name a way to greet / celebrate / troll / get someone to ..." prompt.
  social: [
    'Wave', 'Say hi', 'Jump', 'Climb', 'Chat', 'Emote', 'Dance', 'Run', 'Hide',
    'Tag', 'Kick', 'Mute', 'Report', 'Invite', 'Friend', 'Gift', 'Team', 'Troll',
    'Scream', 'Laugh', 'Build', 'Explore', 'Chill', 'Race', 'Party up', 'Add friend',
    'Join', 'Leave', 'Host', 'Ban', 'Block', 'Share', 'Follow', 'Copy', 'Ignore',
    'Help', 'Teach', 'Carry', 'High five', 'Fist bump', 'Thumbs up', 'Salute', 'Bow',
    'Nod', 'Point', 'Clap', 'Cheer', 'Group hug', 'Say GG', 'Say bye', 'Wave goodbye',
    'Make a joke', 'Tell a story', 'Compliment them', 'Ask to play', 'Share a code',
    'Send an invite', 'Start a countdown', 'Pick teams', 'Show a trick', 'Play music',
    'Sing', 'Chase them', 'Copy them', 'Hide from them', 'Change lobbies',
    'Ignore them', 'Kick them', 'Mute them', 'Report them', 'Apologize',
  ],
  // Reasons a player does something in a lobby. Every entry is a phrase a
  // player would actually type, never an encyclopedia entry.
  reason: [
    'The lobby was full', 'The lobby was empty', 'It was too loud', 'It was too quiet',
    'It lagged', 'The host left', 'The map was bad', 'The mode was bad', 'It got boring',
    'It got toxic', 'They wanted to play something else', 'Their friends were on',
    'They had to go', 'School started', 'It got late', 'They were tired',
    'Their headset died', 'The update dropped', 'They wanted a fresh start',
    'They wanted a new name', 'They wanted to try a new outfit', 'They wanted to troll',
    'They wanted to be alone', 'They wanted to chill', 'They wanted to build',
    'They wanted to race', 'They wanted to trade', 'They wanted to make a video',
    'They wanted a clip', 'They wanted to join a clan', 'They wanted to host',
    'They wanted a private lobby', 'They wanted more players', 'They wanted less lag',
    'It was a weekend', 'It was a school night', 'It was on sale', 'It looked fun',
    'A friend asked', 'It was a dare', 'It was a joke', 'It was a mistake',
    'To say sorry', 'To be nice', 'To make friends', 'To have fun', 'To get better',
    'To show off', 'To win', 'To help out', 'To learn a trick', 'To see the update',
    'To join the event',
  ],
  // Reasons to block, mute, report or kick. Only the bad behaviour belongs here.
  reasonBad: [
    'They scream', 'They spam', 'They beg', 'They are toxic', 'They are loud',
    'They are rude', 'They cheat', 'They team', 'They troll', 'They follow you',
    'They copy you', 'They ignore you', 'They break rules', 'They scam',
    'They are a squeaker', 'They beg for shiny rocks', 'They play music', 'They sing',
    'They swear', 'They insult you', 'They spam invites', 'They spam friend requests',
    'They ask for shiny rocks', 'They backseat', 'Their mic is bad', 'Their fan is loud',
    'Their dog barks', 'Their TV is on', 'They are young', 'They are annoying',
    'They are eating', 'They talk over you', 'They bully you', 'They grab you',
    'They block the door', 'They camp spawn', 'They team with the tagger',
    'They cheat in a race', 'They fake a code', 'They leak a code',
  ],
  // Reasons to friend, forgive, invite or team with. Only the good behaviour.
  reasonGood: [
    'They are funny', 'They helped you', 'They are your friend',
    'They taught you a trick', 'They gave you a cosmetic', 'They invited you',
    'They shared a code', 'They showed you a route', 'They carried you', 'They said GG',
    'They were nice', 'They were chill', 'They welcomed you', 'They defended you',
    'They reported the troll', 'They hosted a game', 'They built something cool',
    'They raced you', 'They played fair', 'They said sorry', 'They made you laugh',
    'They are a pro', 'They have a cool outfit', 'They have a good mic',
    'They are fun to play with', 'They are on your team', 'You had fun',
    'You want to play again', 'You want to learn from them', 'You like their videos',
  ],
  place: [
    'The stump', 'Spawn', 'The treehouse', 'The mall', 'The rooftop', 'The balcony',
    'Behind a tree', 'In a bush', 'Under the bridge', 'In a cave', 'In the tunnel',
    'On the platform', 'Behind a rock', 'In the basement', 'The attic', 'The beach',
    'The campsite', 'The campfire', 'The zipline', 'The waterfall', 'The fountain',
    'The arcade', 'The shop', 'The lobby', 'The hub', 'The park', 'The stadium',
    'The tower', 'The bridge', 'The slide', 'The trampoline', 'The pool',
    'A secret room', 'The skybox', 'The backrooms', 'The void', 'The spawn point',
    'The scoreboard', 'The mine', 'The temple', 'The clouds', 'The forest', 'The city',
    'The canyon', 'The mountains', 'The roof', 'The tunnel', 'The tree',
  ],
  role: [
    'Squeaker', 'Tryhard', 'Casual', 'Modder', 'Speedrunner', 'Roleplayer', 'Builder',
    'Noob', 'OG', 'Sweat', 'Racer', 'Clipper', 'Streamer', 'YouTuber', 'Host',
    'Moderator', 'Lurker', 'Veteran', 'Newbie', 'Alt', 'Teammate', 'Rival',
    'Explorer', 'Fighter', 'Defender', 'Attacker', 'Support', 'Leader', 'Follower',
    'Teacher', 'Student', 'Trader', 'Collector', 'Decorator', 'Trickster', 'Camper',
    'Rusher', 'Scout', 'Organizer', 'Clan leader', 'Troll', 'Spammer', 'Beggar',
    'Griefer', 'Cheater', 'Teamer', 'Copycat', 'Hater', 'Fan', 'Creator', 'Editor',
    'Artist', 'Friend', 'Superfan',
  ],
  event: [
    'Halloween event', 'Winter event', 'Anniversary', 'Community event', 'Charity event',
    'Tournament', 'Meetup', 'Giveaway', 'Contest', 'Party', 'Update',
    'Cosmetics drop', 'Dev stream', 'Fan art contest', 'Race night', 'Clan night',
    'Movie night', 'Hide and seek night', '1v1 tournament', 'Map release', 'Mode release',
    'Cosmetic release', 'Daily challenge', 'Weekly challenge',
    'Community night', 'Dev Q&A', 'Patch stream', 'Art contest', 'Screenshot contest',
    'Build contest', 'Race tournament', 'Tag tournament', 'Hide and seek event',
    'Costume contest', 'Secret Santa', 'Birthday event', 'New year event',
  ],
  season: [
    'Halloween', 'Winter', 'Spring', 'Summer', 'Autumn', 'Christmas', 'New Year',
    'Anniversary', "Valentine's", 'Easter', 'Thanksgiving', 'Birthday', 'Spooky season',
    'Holiday', 'Fall', 'Snow', 'Summer event', 'Winter event', 'Spring event',
    'Anniversary event', 'Summer sale', 'Winter sale', 'Spring sale', 'Fall sale',
    'Spooky event', 'Holiday event', 'New year event', 'Valentines event',
    'Easter event', 'Thanksgiving event', 'Birthday event', 'Beach event', 'Snow event',
    'Flower event', 'Harvest event', 'Festival', 'Carnival', 'Oktoberfest', 'Earth day',
    'Winterfest', 'Summerfest', 'Springfest', 'Harvest festival', 'Beach party',
    'Snow day',
  ],
  // Practice and mentality. Also the pool for "name a way to practice / stay
  // calm / handle a loss" prompts, so every entry is an action a player takes.
  skill: [
    'Practice', 'Warm up', 'Play more', 'Watch clips', 'Watch replays',
    'Learn the map', 'Learn a route', 'Time your jumps', 'Keep your arms up',
    'Look ahead', 'Land cleanly', 'Stay calm', 'Take breaks', 'Sleep', 'Stretch',
    'Drink water', 'Play ranked', 'Join a clan', 'Ask a pro', 'Copy a pro', 'Do drills',
    'Use a timer', 'Set a goal', 'Review mistakes', 'Play with friends',
    'Practice alone', 'Speedrun', 'Race', '1v1', 'Play the same map',
    'Run the route again', 'Learn the trick', 'Try a new mode', 'Have fun',
    'Do not tilt', 'Breathe', 'Reset', 'Take a day off', 'Play casually',
    'Focus on one thing', 'Slow down', 'Track progress', 'Celebrate wins',
    'Stay positive', 'Ask for feedback', 'Record your run',
  ],
  play: [
    'Join a lobby', 'Join a public code', 'Join a private code', 'Make a lobby',
    'Host a lobby', 'Invite friends', 'Play with friends', 'Play solo', 'Join a clan',
    'Play a tournament', 'Mute your mic', 'Chat', 'Emote', 'Wave', 'High five',
    'Explore', 'Build', 'Race', 'Practice', 'Chill', 'Troll', 'Dance', 'Hide', 'Tag',
    'Speedrun', '1v1', 'Take photos', 'Show off', 'Make friends', 'Minigames',
    'Roleplay', 'Warm up', 'Log off', 'Try a new map', 'Try a new mode',
    'Do a challenge', 'Speedrun a map', 'Build something', 'Explore a map',
    'Watch players', 'Afk', 'Scream', 'Laugh', 'Climb', 'Swing', 'Jump around',
    'Take a break', 'Change lobbies', 'Leave the lobby', 'Play tag',
    'Play a custom game', 'Make your own rules',
  ],
  // Playing with a content creator is a lobby-code question, not a general
  // "what do you do in Gorilla Tag" question, so it gets its own pool.
  creator: [
    'Join their public code', 'Join their private code', 'Join their viewer lobby',
    'Ask for their join code', 'Wait for the code in chat', 'Join their Discord',
    'Join their stream lobby', 'Join their fan club', 'Join their clan',
    'Join their event lobby', 'Join their charity lobby', 'Join a viewer game night',
    'Play their custom map', 'Play their game mode', 'Play their challenge',
    'Do a trick they ask for', 'Build with them in Monke Blocks',
    'Play hide and seek with their viewers', 'Do their Simon says',
    'Team with them in Tag', '1v1 them in a private lobby', 'Race them on their map',
    'Speedrun their route', 'Trade cosmetics with them', 'Do a fashion show for them',
    'Take a photo with them', 'Clip their trick', 'Get in their video',
    'Get featured in their montage', 'Be a guest in their video',
    'Donate to get in their lobby', 'Win their giveaway', 'Join their tournament',
    'Find them in a public lobby', 'Send them your code',
    'Ask them to join your lobby', 'Ask for a lobby invite', 'Watch their VOD',
    'Play a mode they are hosting', 'Copy their route', 'Practice with them',
    'Follow their group in the lobby', 'Join their photo shoot',
  ],
  dev: [
    'Update', 'Patch notes', 'Hotfix', 'New map', 'New cosmetic', 'New mode', 'Event',
    'Bug fix', 'Balance change', 'Store', 'Bundle', 'Season', 'Anniversary',
    'Dev stream', 'Discord', 'Playtest', 'Beta', 'Known bug', 'Roadmap',
    'Collaboration', 'Bug report', 'Feedback', 'Suggestion', 'Test build',
    'Public test', 'Private test', 'Release', 'Launch', 'Delay', 'Rollback', 'Server',
    'Queue', 'Matchmaking', 'Anti-cheat', 'Report system', 'Mod tools', 'Map editor',
    'Cosmetic shop', 'Currency', 'Daily challenge', 'New lobby', 'New badge',
    'New trail', 'New gadget',
  ],
  // How the devs talk to players, ship an update or support creators. Also the
  // pool behind "name a way the devs ..." prompts.
  devway: [
    'Dev stream', 'Discord post', 'Patch notes', 'X post', 'YouTube video',
    'Blog post', 'Reddit thread', 'Teaser', 'Roadmap', 'Livestream', 'Q&A',
    'Community update', 'Update video', 'Trailer', 'Email', 'Newsletter',
    'GitHub issue', 'Feedback form', 'Bug report', 'Support ticket',
    'Discord announcement', 'In-game message', 'Loading screen tip', 'Changelog',
    'Dev log', 'Behind the scenes', 'AMA', 'Poll', 'Test build', 'Closed beta',
    'Public test', 'Patch', 'Hotfix', 'Early access', 'Creator program',
    'Fan art feature', 'Contest', 'Mod support', 'Map spotlight', 'Cosmetics drop',
    'Season reveal', 'Announcement', 'Community night', 'Dev Q&A', 'Patch stream',
  ],
  devsupport: [
    'Buy shiny rocks', 'Buy a bundle', 'Buy the supporter pack', 'Buy merch',
    'Watch the stream', 'Share the game', 'Tell a friend', 'Make fan art',
    'Make a video', 'Join the Discord', 'Report bugs', 'Give feedback',
    'Play the event', 'Join a charity stream', 'Donate', 'Leave a review',
    'Follow on X', 'Subscribe on YouTube', 'Join the fan club', 'Buy the DLC',
    'Play on update day', 'Use a creator code', 'Post a clip', 'Make a map',
    'Join a tournament', 'Join the beta', 'Fill out a survey', 'Send a bug report',
    'Wear the cosmetic', 'Join the playtest', 'Share the update',
  ],
  devcreator: [
    'Feature their clip', 'Share their video', 'Host a creator event',
    'Give them a code', 'Give them early access', 'Invite them to a playtest',
    'Add their map', 'Add their cosmetic', 'Sponsor a stream', 'Run a contest',
    'Share their art', 'Put them in patch notes', 'Give them a badge',
    'Host a tournament', 'Give them a custom lobby', 'Join their stream',
    'Raid their stream', 'Promote their Discord', 'Show their clip in a dev stream',
    'Give them a creator code', 'Pay them', 'Send them merch',
    'Add them to the creator program', 'Give them a fan club',
    'Host a charity stream', 'Do a collab', 'Make them a partner',
    'Give them a preview', 'Ask for feedback', 'Put them in the credits',
  ],
  devtest: [
    'Playtest', 'Beta branch', 'Test server', 'Closed beta', 'Public test', 'QA pass',
    'Bug report', 'Internal build', 'Private lobby', 'Test map', 'Stress test',
    'Invite creators', 'Ask for feedback', 'Survey', 'Dev stream', 'Hotfix',
    'Patch notes', 'Rollback', 'Automated test', 'Test account', 'Test headset',
    'Community playtest', 'Early access', 'Preview build', 'Feedback form',
    'Discord thread', 'Reddit thread', 'Bug tracker', 'Test lobby', 'Test build',
  ],
  body: [
    'Hands', 'Arms', 'Fingers', 'Palms', 'Knuckles', 'Wrists', 'Elbows', 'Shoulders',
    'Fingertips', 'Thumbs', 'Head', 'Legs', 'Feet', 'Toes', 'Eyes', 'Neck', 'Back',
    'Knees', 'Chest', 'Hips', 'Forehead', 'Cheeks', 'Chin', 'Jaw', 'Ears', 'Nose',
    'Mouth', 'Teeth', 'Tongue', 'Throat', 'Spine', 'Ribs', 'Stomach', 'Thighs',
    'Calves', 'Ankles', 'Heels', 'Soles', 'Forearm', 'Upper arm', 'Shin', 'Belly',
    'Lower back', 'Collarbone', 'Tailbone',
  ],
  // Only slang and player vocabulary belongs here. Ordinary nouns such as
  // "Team", "Event" or "Store" used to sit in this pool, and because prompts are
  // matched to a pool by answer overlap, every community question that happened
  // to share one of them was answered with this grab bag instead of its own
  // topic. Keep this list to words a player would say and nothing broader.
  word: [
    'Monke', 'Gtag', 'Tryhard', 'Squeaker', 'Noob', 'Modder', 'OG', 'Sweat',
    'Speedrunner', 'Crasher', 'Sweaty', 'Shiny rocks', 'Clips', 'Edits', 'Alt',
    'Grinding', 'Trolling', 'Smurf', 'Bot', 'Throwing', 'Carried', 'Cracked',
    'Goated', 'Ratio', 'GG', 'EZ', 'Muted', 'Banned', 'Reported', 'Toxic',
    'Chill', 'Vibes', 'Ape', 'Banana', 'Tag', 'VR', 'Pro', 'Party', 'Squad',
    'Clan', 'Aura', 'Gap', 'Clipped',
  ],
  username: [
    'Monke', 'Tag', 'VR', 'Pro', 'Gtag', '123', 'YT', 'Clips', 'Edits', 'Alt',
    'Tryhard', 'Squeaker', 'Noob', 'Modder', 'OG', 'Sweat', 'Speedrunner', 'Crasher',
    'Ghost', 'Wolf', 'Dark', 'Fire', 'Ice', 'King', 'Queen', 'Beast', 'Slayer',
    'Reaper', 'Shadow', 'Frost', 'Blaze', 'Storm', 'Ninja', 'Knight', 'Boss', 'Kid',
    'Gamer', 'Monkey', 'Ape', 'Banana', 'Cool', 'Epic', 'YT shorts', 'TikTok',
  ],
  flower: [
    'Rose', 'Daisy', 'Tulip', 'Lily', 'Orchid', 'Sunflower', 'Poppy', 'Violet',
    'Lavender', 'Daffodil', 'Carnation', 'Hibiscus', 'Peony', 'Iris', 'Marigold',
    'Bluebell', 'Jasmine', 'Lotus', 'Clover', 'Fern', 'Dandelion', 'Buttercup',
    'Snapdragon', 'Hydrangea', 'Azalea', 'Magnolia', 'Wisteria', 'Begonia', 'Petunia',
    'Zinnia', 'Primrose', 'Crocus', 'Hyacinth', 'Foxglove', 'Hollyhock', 'Chrysanthemum',
    'Anemone', 'Cosmos', 'Dahlia', 'Geranium', 'Pansy', 'Sweet pea',
  ],
  weather: [
    'Rain', 'Snow', 'Hail', 'Thunder', 'Lightning', 'Wind', 'Storm', 'Fog', 'Sleet',
    'Drizzle', 'Blizzard', 'Hurricane', 'Tornado', 'Heatwave', 'Frost', 'Mist',
    'Rainbow', 'Cloudy', 'Sunny', 'Downpour', 'Cyclone', 'Typhoon', 'Monsoon', 'Squall',
    'Gale', 'Dust storm', 'Sandstorm', 'Snowstorm', 'Ice storm', 'Freezing rain',
    'Hailstorm', 'Thunderstorm', 'Overcast', 'Showers', 'Cold front', 'Warm front',
  ],
  cloud: [
    'Cumulus', 'Stratus', 'Cirrus', 'Storm cloud', 'Fog', 'Contrail', 'Fluffy cloud',
    'Wispy cloud', 'Dark cloud', 'Rain cloud', 'Cloud', 'Haze', 'Mist', 'Altocumulus',
    'Sunset cloud', 'Thunderhead', 'Overcast', 'Sky', 'Smoke', 'Cirrostratus',
    'Cirrocumulus', 'Stratocumulus', 'Cumulonimbus', 'Nimbostratus', 'Lenticular',
    'Mammatus', 'Wall cloud', 'Shelf cloud', 'Funnel cloud', 'Anvil cloud', 'Pileus',
    'Dust cloud', 'Ash cloud', 'Steam', 'Vapor', 'Spray', 'Fog bank', 'Storm front',
    'Grey cloud', 'Puffy cloud', 'White cloud',
  ],
  water: [
    'Water', 'Lake', 'River', 'Pond', 'Ocean', 'Sea', 'Swamp', 'Fountain', 'Waterfall',
    'Pool', 'Puddle', 'Stream', 'Creek', 'Lagoon', 'Bay', 'Well', 'Drain',
    'Underground lake', 'Flooded tunnel', 'Dock', 'Reservoir', 'Canal', 'Spring',
    'Geyser', 'Marsh', 'Bog', 'Quarry', 'Harbor', 'Reef', 'Tide pool', 'Whirlpool',
    'Rapids', 'Delta', 'Estuary', 'Inlet', 'Cove', 'Gulf', 'Channel', 'Moat', 'Basin',
    'Hot spring',
  ],
  fall: [
    'Pit', 'Hole', 'Lava', 'Trap', 'Tunnel', 'Void', 'Water', 'Cliff', 'Gap', 'Spikes',
    'Acid', 'Darkness', 'Quicksand', 'Bottomless pit', 'Off the map', 'Trapdoor',
    'Cave', 'Ravine', 'Chasm', 'The void', 'A steep drop', 'A hole in the map',
    'The skybox', 'A glitch', 'The backrooms', 'A secret room', 'The basement',
    'A river', 'A lake', 'A pool', 'A waterfall', 'A ditch', 'A crater', 'A volcano',
    'A swamp', 'A well', 'A mine', 'A canyon', 'A crack', 'A portal', 'A trap pit',
    'A hidden room',
  ],
  headset: [
    'Quest 2', 'Quest 3', 'Quest Pro', 'Quest 3S', 'Index', 'Rift', 'Vive', 'PCVR',
    'PSVR2', 'Pico', 'Apple Vision Pro', 'Meta Quest', 'Valve Index', 'Reverb G2',
    'Pimax', 'Quest 1', 'Rift S', 'Vive Pro', 'Vive Cosmos', 'Pico 4', 'PSVR',
    'Oculus Go', 'Gear VR', 'Cardboard', 'Bigscreen Beyond', 'Varjo Aero',
    'Samsung Odyssey', 'WMR', 'Quest 3S', 'Pico Neo 3',
  ],
  graphics: [
    'Resolution', 'Shadows', 'Textures', 'Anti-aliasing', 'Render scale', 'Brightness',
    'Effects', 'Refresh rate', 'Field of view', 'FPS', 'V-Sync', 'Motion blur',
    'Quality', 'Low', 'Medium', 'High', 'Ultra', 'Gamma', 'Contrast', 'Sharpness',
    'Bloom', 'Ambient occlusion', 'Depth of field', 'Lens flare', 'MSAA', 'FXAA', 'TAA',
    'Supersampling', 'Upscaling', 'Ray tracing', 'Draw distance', 'Texture filtering',
    'Particle quality', 'Water quality', 'Grass quality', 'Post processing',
  ],
  hand: [
    'Climb', 'Grab', 'Push', 'Slap', 'Wave', 'Point', 'Swing', 'Let go', 'Hold',
    'Throw', 'Pull', 'Punch', 'Clap', 'Reach', 'Touch', 'Grip', 'Catch', 'Drop',
    'Shake', 'Snap', 'High five', 'Fist bump', 'Thumbs up', 'Peace sign', 'Salute',
    'Knock', 'Tap', 'Pat', 'Rub', 'Squeeze', 'Twist', 'Flip', 'Spin', 'Balance',
    'Catch a ball', 'Throw a ball', 'Press a button', 'Pull a lever', 'Open a door',
    'Wave back',
  ],
  leftout: [
    'Do not invite them', 'Change lobbies', 'Mute them', 'Block them',
    'Ignore their invites', 'Exclude them', 'Talk to others', 'Walk away',
    'Leave them behind', 'Turn away', 'Use a private room', 'Not share',
    'Ignore them', 'Whisper', 'Leave them out', 'Make a private lobby',
    'Talk over them', 'Kick them', 'Laugh at them', 'Form a group',
    'Stop talking when they join', 'Make plans without them', 'Hide the lobby',
    'Kick them from the party', 'Ignore their messages', 'Unfriend them',
    'Remove them from the group', 'Start a new lobby', 'Pick teams without them',
    'Say the lobby is full', 'Pretend not to hear them', 'Give short answers',
    'Look away', 'Walk off', 'Make inside jokes', 'Use a group chat', 'Lock the room',
    'Put them on mute', 'Leave when they join', 'Say goodbye early',
  ],
  rest: [
    'Log off', 'Take a break', 'Sit down', 'Drink water', 'Go to bed', 'Stretch', 'Rest',
    'Chill', 'Watch videos', 'Scroll Discord', 'Nap', 'Eat', 'Walk around',
    'Take off the headset', 'Play casually', 'Turn down the volume', 'Close your eyes',
    'Relax', 'Breathe', 'Recharge', 'Shower', 'Get a snack', 'Lie down',
    'Listen to music', 'Go outside', 'Sleep', 'Call a friend', 'Watch a movie',
    'Do homework', 'Touch grass', 'Put on pajamas', 'Brush teeth', 'Dim the lights',
    'Yawn', 'Stretch your legs', 'Take a nap', 'Rest your eyes', 'Hydrate', 'Meditate',
    'Do nothing',
  ],
  mindset: [
    'Patience', 'Curiosity', 'Discipline', 'Humility', 'Focus', 'Resilience',
    'Consistency', 'Positivity', 'Confidence', 'Calm', 'Determination',
    'Open-mindedness', 'Perseverance', 'Self-awareness', 'Growth mindset',
    'Motivation', 'Gratitude', 'Adaptability', 'Optimism', 'Willingness to learn',
    'Competitive drive', 'Sportsmanship', 'Respect', 'Honesty', 'Accountability',
    'Creativity', 'Problem-solving', 'Attention to detail', 'Trust', 'Team spirit',
    'Letting go of mistakes', 'Embracing failure', 'Asking for help', 'Staying present',
    'Enjoying the process', 'Celebrating progress', 'Avoiding tilt', 'Keeping it fun',
    'Believing in yourself', 'Patience with yourself',
  ],
  landing: [
    'Feet first', 'Timing', 'Soft knees', 'Aim', 'Speed', 'Recovery', 'Style',
    'Bend your knees', 'Look down', 'Grab the ledge', 'Land on a slope', 'Roll',
    'Crouch', 'Balance', 'Steady hands', 'Slow down', 'Land flat', 'Avoid the void',
    'Stick the landing', 'Check your height', 'Tuck your legs', 'Spread your arms',
    'Land on a platform', 'Land on a wall', 'Grip the wall', 'Use your hands',
    'Lean forward', 'Lean back', 'Absorb the impact', 'Bounce', 'Slide', 'Stop',
    'Look at the ground', 'Practice', 'Muscle memory', 'Depth perception',
    'Timing the jump', 'Watch your speed', 'Keep calm', 'Commit',
  ],
  bounce: [
    'Trampoline', 'Mushroom', 'Pillow', 'Balloon', 'Spring', 'Cushion', 'Bounce pad',
    'Ball', 'Jelly', 'Rubber', 'Bed', 'Sofa', 'Cloud', 'Bouncy castle', 'Net',
    'Mattress', 'Beach ball', 'Yoga ball', 'Pogo stick', 'Basketball', 'Soccer ball',
    'Tennis ball', 'Volleyball', 'Bouncy ball', 'Rubber band', 'Inner tube',
    'Pool noodle', 'Foam mat', 'Air mattress', 'Hoverboard', 'Slime', 'Gel',
    'Ball pit', 'Inflatable', 'Bubble wrap', 'Jello', 'Marshmallow', 'Sponge',
  ],
  post: [
    'It flopped', 'It does bad', 'It leaked a map', 'It was wrong', 'It started drama',
    'It broke a rule', 'You changed your mind', 'It was cringe', 'Someone asked',
    'It was spam', 'It got hate', 'It was off-topic', 'It was a repost',
    'Too many comments', 'It was NSFW', 'It got reported', 'It was outdated',
    'It got ratioed', 'It doxxed someone', 'You quit', 'It was a joke', 'It was fake',
    'It was misleading', 'It was rude', 'It was a leak', 'It was stolen',
    'It was low quality', 'It had bad timing', 'It was a duplicate', 'It was too long',
    'It was too short', 'It had bad grammar', 'It was a rant', 'It was drama bait',
    'It was harassment', 'It was a scam', 'It was advertising', 'It was political',
    'It was irrelevant', 'It was embarrassing', 'It was a mistake',
  ],
  melt: [
    'Ice', 'Snow', 'Butter', 'Candle', 'Chocolate', 'Metal', 'Plastic', 'Cheese', 'Wax',
    'Glass', 'Sugar', 'Crayon', 'Glue', 'Soap', 'Ice cream', 'Popsicle', 'Slime',
    'Rubber', 'Foam', 'Cloud', 'Jelly', 'Gummy', 'Marshmallow', 'Candy', 'Caramel',
    'Honey', 'Syrup', 'Taffy', 'Gum', 'Chocolate bar', 'Ice cube', 'Snowman', 'Frost',
    'Hail', 'Lead', 'Tin', 'Aluminum', 'Copper', 'Gold', 'Silver', 'Iron', 'Slush',
  ],
  controller: [
    'Quest 3 controller', 'Quest 2 controller', 'Index controller', 'PSVR2 Sense',
    'Pico controller', 'Knuckles', 'WMR controller', 'Touch controller', 'Vive wand',
    'Pro controller', 'Gamepad', 'Thumbstick', 'Trigger', 'Grip', 'Button', 'Joystick',
    'Trackpad', 'Battery', 'Strap', 'Sensor', 'Oculus Touch', 'Vive controller',
    'Index Knuckles', 'PS Move', 'PSVR controller', 'Quest controller',
    'Rift controller', 'Xbox controller', 'PlayStation controller', 'Switch controller',
    'Joy-Con', 'GameCube controller', 'VR gloves', 'Steam controller', 'Finger tracking',
  ],
  build: [
    'Monke Blocks', 'Share My Blocks', 'The mall', 'A private room', 'The city',
    'The beach', 'Space', 'Creative', 'Sandbox', 'A flat map', 'The basement',
    'A custom map', 'The hub', 'Spawn', 'A treehouse', 'The arcade', 'A lobby',
    'Your room', 'The void', 'A platform', 'The forest', 'The canyon', 'The caves',
    'The mountains', 'The clouds', 'The mines', 'The temple', 'The bayou', 'The attic',
    'The rooftop', 'The stadium', 'A skatepark', 'A maze', 'A house', 'A castle',
    'A bridge', 'A tower', 'A statue', 'A park', 'A course',
  ],
  naturalSound: [
    'Wind', 'Rain', 'Bird', 'Water', 'Thunder', 'Leaves', 'Crackle', 'Ocean', 'Waves',
    'Stream', 'Waterfall', 'Crickets', 'Frogs', 'Owls', 'Insects', 'Bees', 'River',
    'Drip', 'Splash', 'Rustle', 'Howl', 'Echo', 'Rumble', 'Geyser', 'Snow crunch',
    'Ice crack', 'Fire', 'Campfire', 'Pebbles', 'Sand', 'Grass', 'Wood creak',
    'Bubbles', 'Hail', 'Storm', 'Wind gust', 'Birdsong', 'Wolf howl', 'Cricket chirp',
    'Rain on leaves',
  ],
  naturalSmell: [
    'Pine', 'Rain', 'Flower', 'Mud', 'Smoke', 'Salt', 'Moss', 'Grass', 'Dirt',
    'Fresh air', 'Sea', 'Cave air', 'Old wood', 'Leaves', 'Bark', 'Honey', 'Fruit',
    'Mint', 'Lavender', 'Rose', 'Soil', 'Compost', 'Pond', 'Lake', 'Ocean',
    'Campfire', 'Bonfire', 'Snow', 'Frost', 'Rain on dirt', 'Cut grass', 'Hay', 'Straw',
    'Cedar', 'Sap', 'Pine needles', 'Wildflowers', 'Clover', 'Earth', 'Mushroom',
  ],
  naturalTexture: [
    'Rough', 'Smooth', 'Soft', 'Spiky', 'Slimy', 'Fuzzy', 'Grainy', 'Bumpy',
    'Slippery', 'Sticky', 'Hard', 'Wet', 'Dry', 'Cold', 'Warm', 'Sharp', 'Jagged',
    'Silky', 'Coarse', 'Leathery', 'Squishy', 'Prickly', 'Velvety', 'Gritty', 'Waxy',
    'Scaly', 'Hairy', 'Feathery', 'Spongy', 'Crunchy', 'Damp', 'Chalky', 'Powdery',
    'Brittle', 'Sandy', 'Mossy', 'Slick', 'Muddy', 'Bark-like', 'Rubbery',
  ],
  naturalColor: [
    'Green', 'Blue', 'Brown', 'White', 'Orange', 'Purple', 'Gold', 'Red', 'Yellow',
    'Pink', 'Gray', 'Black', 'Silver', 'Cyan', 'Amber', 'Crimson', 'Scarlet', 'Olive',
    'Beige', 'Ivory', 'Emerald', 'Sapphire', 'Lilac', 'Violet', 'Turquoise', 'Indigo',
    'Peach', 'Coral', 'Salmon', 'Mint', 'Teal', 'Lime', 'Rust', 'Copper', 'Bronze',
    'Moss green', 'Sky blue', 'Forest green', 'Sand', 'Clay',
  ],
  mineral: [
    'Gold', 'Iron', 'Copper', 'Silver', 'Coal', 'Salt', 'Quartz', 'Diamond', 'Ruby',
    'Emerald', 'Sapphire', 'Granite', 'Marble', 'Obsidian', 'Amber', 'Pearl', 'Coral',
    'Sulfur', 'Feldspar', 'Calcite', 'Pyrite', 'Magnetite', 'Graphite', 'Talc',
    'Nickel', 'Zinc', 'Lead', 'Tin', 'Platinum', 'Uranium', 'Opal', 'Jade', 'Onyx',
    'Topaz', 'Garnet', 'Turquoise',
  ],
  landmark: [
    'Waterfall', 'Mountain', 'Cave', 'Canyon', 'Beach', 'River', 'Cliff', 'Giant tree',
    'Volcano', 'Glacier', 'Lake', 'Ocean', 'Valley', 'Hill', 'Peak', 'Ridge', 'Forest',
    'Swamp', 'Desert', 'Island', 'Gorge', 'Plateau', 'Dune', 'Reef', 'Lagoon', 'Geyser',
    'Hot spring', 'Boulder', 'Arch', 'Crater', 'Basin', 'Delta', 'Estuary', 'Fjord',
    'Cove', 'Bay', 'Peninsula', 'Spring', 'Meadow', 'Woods', 'Jungle', 'Tundra', 'Mesa',
    'Butte', 'Atoll', 'Oasis', 'Iceberg', 'Stalactite', 'Stalagmite', 'Sinkhole',
  ],
  manmade: [
    'Plank', 'Wall', 'Sign', 'Bench', 'Treehouse', 'Rope', 'Zipline', 'Fence', 'Bridge',
    'Ladder', 'Platform', 'Stairs', 'Ramp', 'Rail', 'Pipe', 'Tower', 'Lamp', 'Lantern',
    'Crate', 'Box', 'Barrel', 'Door', 'Window', 'Roof', 'Pillar', 'Statue', 'Fountain',
    'Campfire', 'Tent', 'Flag', 'Banner', 'Path', 'Road', 'Tunnel', 'Elevator',
    'Minecart', 'Chair', 'Table', 'Gate', 'Arch', 'Well', 'Shed', 'Cabin', 'Deck',
    'Fence post', 'Signpost', 'Trash can', 'Torch', 'Cable', 'Lamp post',
  ],
  tree: [
    'Pine', 'Oak', 'Palm', 'Birch', 'Willow', 'Maple', 'Redwood', 'Cedar', 'Spruce',
    'Fir', 'Elm', 'Ash', 'Beech', 'Sycamore', 'Aspen', 'Poplar', 'Cypress', 'Sequoia',
    'Banyan', 'Acacia', 'Eucalyptus', 'Magnolia', 'Cherry', 'Dogwood', 'Joshua tree',
    'Mangrove', 'Bonsai', 'Dead tree', 'Stump', 'Log', 'Sapling', 'Branch', 'Canopy',
    'Treetop', 'Pinecone', 'Mossy tree', 'Tall tree', 'Short tree', 'Climbable tree',
    'Big tree',
  ],
  rock: [
    'Stone', 'Boulder', 'Pebble', 'Crystal', 'Ore', 'Obsidian', 'Meteorite', 'Granite',
    'Marble', 'Sandstone', 'Limestone', 'Basalt', 'Slate', 'Quartz', 'Flint', 'Chalk',
    'Coal', 'Geode', 'Shale', 'Pumice', 'Gravel', 'Cobble', 'Slab', 'Cliff', 'Rock wall',
    'Lava rock', 'Ice rock', 'Mossy rock', 'Red rock', 'Flat rock', 'Sharp rock',
    'Heavy rock', 'Small rock', 'Big rock', 'Cave rock', 'Crystal rock', 'Glowing rock',
    'Cracked rock', 'Stacked rock', 'Smooth rock',
  ],
  plant: [
    'Fern', 'Moss', 'Vine', 'Cactus', 'Flower', 'Tree', 'Bush', 'Grass', 'Bamboo', 'Ivy',
    'Algae', 'Lily pad', 'Reed', 'Shrub', 'Sapling', 'Weed', 'Seaweed', 'Clover',
    'Dandelion', 'Thistle', 'Hanging vine', 'Potted plant', 'Garden', 'Planter', 'Hedge',
    'Moss patch', 'Tall grass', 'Flower bed', 'Root', 'Stem', 'Leaf', 'Seed', 'Sprout',
    'Bloom', 'Petal', 'Thorn', 'Bromeliad', 'Orchid', 'Sunflower', 'Tulip',
  ],
  metal: [
    'Ladder', 'Rail', 'Pipe', 'Elevator', 'Minecart', 'Robot', 'Reactor', 'Chain', 'Gear',
    'Bolt', 'Beam', 'Plate', 'Grill', 'Vent', 'Wire', 'Cable', 'Antenna', 'Lamp post',
    'Signpost', 'Fence', 'Bucket', 'Barrel', 'Safe', 'Anvil', 'Hammer', 'Wrench', 'Sword',
    'Shield', 'Helmet', 'Armor', 'Key', 'Padlock', 'Spring', 'Turbine', 'Nail',
    'Screw', 'Hinge', 'Railing', 'Metal door', 'Metal grate',
  ],
  store: [
    'Shelf', 'Counter', 'Sign', 'Cosmetic shelf', 'Shiny rock price', 'Vending machine',
    'Bundle', 'Register', 'Display case', 'Mannequin', 'Price tag', 'Basket', 'Cart',
    'Aisle', 'Checkout', 'Shopkeeper', 'Poster', 'Window display', 'Sale sign', 'Hat rack',
    'Badge case', 'Fur dye', 'Tag effect', 'Holdable', 'Backpack', 'Gloves', 'Shoes',
    'Shirt', 'Pants', 'Mask', 'Bundle stand', 'Gift card', 'Receipt', 'Bag',
    'Cash register', 'Coin tray', 'Try-on mirror', 'Sticker rack', 'Toy bin', 'Snack stand',
  ],
  screen: [
    'FOV', 'Controls', 'Scale', 'Motion', 'Sound', 'UI', 'Framerate', 'Resolution',
    'Latency', 'Graphics', 'Frame timing', 'Field of view', 'Head tracking',
    'Refresh rate', 'Pixels', 'Screen door effect', 'Aspect ratio', 'Camera', 'Crosshair',
    'Cursor', 'Menu', 'HUD', 'Chat', 'Button prompts', 'Text size', 'Brightness',
    'Color', 'Depth', 'Immersion', 'Comfort', 'Turning', 'Movement', 'Height', 'Shaders',
    'Lighting', 'Draw distance', 'Anti-aliasing', 'V-Sync', 'Monitor', 'Keyboard',
  ],
  light: [
    'Lantern', 'Neon', 'Crystal', 'Fire', 'Reactor', 'Glowstick', 'Laser', 'Lamp', 'Torch',
    'Candle', 'Campfire', 'Spotlight', 'Beacon', 'Glow mushroom', 'Firefly', 'Star', 'Moon',
    'Sun', 'Screen', 'Portal', 'Lava', 'Spark', 'Flashlight', 'Streetlight',
    'String lights', 'Glowing sign', 'Glowing eyes', 'Hologram', 'Beam', 'Glow trail',
    'Lantern post', 'Fire pit', 'Light shaft', 'Glow orb', 'Neon sign', 'Campfire ember',
    'Glow stick', 'Light beam',
  ],
  blunt: [
    'Hammer', 'Rock', 'Branch', 'Plank', 'Pipe', 'Log', 'Fist', 'Shovel', 'Bat', 'Club',
    'Crate', 'Barrel', 'Statue', 'Wall', 'Floor', 'Boulder', 'Anvil', 'Safe', 'Table',
    'Chair', 'Bench', 'Beam', 'Post', 'Pillar', 'Knee', 'Elbow', 'Head', 'Shoulder', 'Back',
    'Tail', 'Snowball', 'Ball', 'Brick', 'Block', 'Stone', 'Slab', 'Railing', 'Crate lid',
    'Metal plate', 'Paddle',
  ],
  heavy: [
    'Boulder', 'Reactor core', 'Stone block', 'Minecart', 'Statue', 'Beam', 'Crate', 'Safe',
    'Elevator', 'Bridge', 'Wall', 'Pillar', 'Column', 'Metal door', 'Locker', 'Furnace',
    'Boiler', 'Generator', 'Turbine', 'Engine', 'Weight', 'Barrel', 'Box', 'Table',
    'Safe door', 'Stone pillar', 'Iron gate', 'Concrete slab', 'Minecart cart',
    'Reactor block', 'Tunnel support', 'Steel beam', 'Rock pile', 'Water tank',
    'Metal crate', 'Stone bench', 'Lava rock', 'Rubble pile', 'Concrete pipe', 'Giant cog',
  ],
  sink: [
    'Rock', 'Metal', 'Minecart', 'Statue', 'Crate', 'Treasure', 'Anvil', 'Anchor',
    'Boulder', 'Safe', 'Barrel', 'Box', 'Chain', 'Sword', 'Hammer', 'Pipe', 'Gear',
    'Cannonball', 'Weight', 'Gravel', 'Pebble', 'Stone', 'Iron', 'Steel', 'Gold', 'Silver',
    'Concrete', 'Clay', 'Glass', 'Bone', 'Sand', 'Mud', 'Metal pipe', 'Heavy crate',
    'Stone statue', 'Iron anchor', 'Coin pile', 'Sinking platform', 'Weighted box',
  ],
  spin: [
    'Fan', 'Turbine', 'Top', 'Wheel', 'Crystal', 'Planet', 'Tornado', 'Windmill', 'Spinner',
    'Rotor', 'Gear', 'Drill', 'Propeller', 'Ceiling fan', 'Pinwheel', 'Water wheel',
    'Turbine blade', 'Hoverboard wheel', 'Minecart wheel', 'Zipline wheel', 'Portal',
    'Vortex', 'Whirlpool', 'Dance spin', 'Spinning top', 'Rotating platform',
    'Windmill blade', 'Fan blade', 'Tornado funnel', 'Crystal spinner', 'Lava whirlpool',
    'Turbine rotor', 'Minecart axle', 'Zipline pulley', 'Hoverboard rotor', 'Portal ring',
    'Vortex ring', 'Spinning crystal', 'Rotating sign', 'Windmill rotor',
  ],
  shape: [
    'Circle', 'Square', 'Triangle', 'Rectangle', 'Oval', 'Star', 'Heart', 'Diamond',
    'Cross', 'Arrow', 'Spiral', 'Cube', 'Sphere', 'Cylinder', 'Cone', 'Pyramid',
    'Arch', 'Ring', 'Hexagon', 'Octagon', 'Pentagon', 'Dot', 'Line', 'Curve', 'Wave',
    'Zigzag', 'Grid', 'Checkerboard', 'Stripes', 'Polka dots', 'Crescent', 'Moon',
    'Sun', 'Flower', 'Snowflake', 'Leaf', 'Trapezoid', 'Rhombus', 'Parallelogram',
    'Semicircle', 'Teardrop', 'Infinity', 'Loop', 'Swirl', 'Starburst', 'Torus',
    'Prism', 'Helix',
  ],
  texture: [
    'Rough', 'Smooth', 'Soft', 'Spiky', 'Slimy', 'Fuzzy', 'Grainy', 'Bumpy',
    'Slippery', 'Sticky', 'Hard', 'Wet', 'Dry', 'Cold', 'Warm', 'Sharp', 'Jagged',
    'Silky', 'Coarse', 'Leathery', 'Rubbery', 'Squishy', 'Prickly', 'Velvety',
    'Gritty', 'Waxy', 'Glossy', 'Matte', 'Scaly', 'Hairy', 'Feathery', 'Spongy',
    'Crunchy', 'Damp', 'Chalky', 'Powdery', 'Oily', 'Gooey', 'Brittle', 'Bendy',
    'Furry', 'Sandy',
  ],
  devRole: [
    'Programmer', 'Artist', 'Designer', 'Community manager', 'Moderator', 'QA tester',
    'Sound designer', 'Animator', 'Level designer', 'Game designer', 'Producer',
    'Marketing', 'Support', 'Tester', 'Engineer', 'Writer', 'Composer', 'Social media',
    'Customer support', 'Community lead', 'Creative director', 'Technical artist',
    'UI designer', 'UX designer', '3D artist', 'VFX artist', 'Rigger', 'Localization',
    'Legal', 'Finance', 'HR', 'Intern', 'Volunteer', 'Contractor', 'Founder', 'CEO',
    'CTO', 'Scrum master', 'Product manager', 'Art director',
  ],
  infection: [
    'Tag', 'Infect', 'Avoid the infected', 'Survive', 'Run', 'Hide',
    'Last one standing', 'Tag backs', 'No camping', 'One life', 'No hiding',
    'Stay in bounds', 'No teaming', 'No tagging the infected', 'Infect everyone',
    'Run away', 'Climb', 'Safe zone', 'Timer', 'No spawn camping',
    'No glitching', 'No teaming with infected', 'Touch the infected',
    'Avoid the tagger', 'Last survivor', 'No rematches', 'Friendly fire off',
    'Everyone starts', 'Host picks', 'Random tagger', 'Sudden death', 'No mods',
    'No flying', 'No hiding in spawn',
  ],
  mod: [
    'Skins', 'Maps', 'Flight', 'God mode', 'Teleporting', 'Long arms', 'Speed',
    'Weapons', 'New modes', 'Custom menus', 'A mod menu', 'A script', 'A trainer',
    'Infinite jump', 'No cooldown', 'Custom cosmetics', 'A texture pack',
    'A sound mod', 'A model swap', 'A map port', 'An admin panel', 'Cosmetic unlocker',
    'A badge', 'A pet', 'A prop', 'A custom lobby', 'A shader', 'A trail',
    'A tag effect', 'A spawn point', 'A gravity change', 'A size change',
    'A speed boost', 'Wall running', 'No clip', 'A jetpack', 'A hitbox change',
    'Custom music', 'A menu theme', 'Floating platforms',
  ],
  loading: [
    'Logo', 'Tip', 'Map art', 'Progress bar', 'Spinner', 'Hint', 'Credits', 'Artwork',
    'A quote', 'The dev logo', 'A monke', 'A banana', 'Patch notes', 'A warning',
    'A percentage', 'A controller icon', 'A loading tip', 'A seasonal splash',
    'A map name', 'A message', 'A spinning monke', 'A cursor', 'A health warning',
    'A privacy notice', 'An update note', 'A thumbnail', 'A gradient', 'A skip button',
    'A progress ring', 'A screenshot', 'A watermark', 'A version number',
    'A build number', 'A credits scroll', 'A thank you', 'A community post',
    'A promo for a map', 'A loading bar', 'A sound effect', 'The map name',
  ],
  // Topics that used to fall through to `generic` and collect answers that did
  // not answer the question at all.
  lobbySetting: [
    'Mode', 'Map', 'Players', 'Mic', 'Time', 'Region', 'A join code', 'The host',
    'The timer', 'The rules', 'The score limit', 'Music', 'Voice chat', 'An emote',
    'A trail', 'Team size', 'Spawn point',
    'Round length', 'Max players', 'Privacy', 'Invite only',
    'Map rotation', 'Start countdown', 'End condition',
    'Allowed cosmetics', 'Speed', 'Jump height', 'Warmup',
    'Host power', 'Kick power', 'The queue', 'Mode rotation', 'The lobby name',
    'The player limit',
  ],
  update: [
    'A new map', 'A new mode', 'A new cosmetic', 'A gadget', 'A feature', 'An event',
    'A badge', 'Patch notes', 'A hotfix', 'A bug fix', 'A balance change', 'A season',
    'A rework', 'A spawn change', 'A UI change', 'A shop item', 'A trail', 'An emote',
    'Photo mode', 'A leaderboard', 'A new lobby', 'Crossplay',
    'Hand tracking', 'A physics tweak', 'A price change', 'A map remake', 'A sound',
    'A texture', 'A player model', 'A hat', 'A mask', 'A fur pattern', 'Voice chat',
    'A moderation tool', 'A server region', 'A report system', 'A friends list',
    'Cloud save', 'A tutorial', 'A limited event', 'A collaboration',
  ],
  shop: [
    'A cosmetic', 'A bundle', 'Shiny rocks', 'A hat', 'A mask', 'A fur', 'A badge',
    'A trail', 'An emote', 'A DLC pack', 'A supporter pack', 'An event pass',
    'A fan club', 'A crate', 'A token', 'A gift', 'A code', 'A season pass', 'A skin',
    'A prop', 'A banner', 'A name tag', 'A photo frame', 'A sticker', 'A music track',
    'A dance', 'A pet', 'A wristband', 'A watch', 'A ring', 'A cape', 'A wings set',
    'A backpack', 'A shirt', 'Shoes', 'A monocle', 'A crown', 'A party hat',
    'A seasonal item', 'A bundle deal', 'A limited item', 'A shiny rock pack',
  ],
  // Ways to actually earn a cosmetic. The shop used to answer "name a way to
  // get a cosmetic" with items, which is the wrong shape for the question.
  earn: [
    'Buy it', 'Save shiny rocks', 'Spend shiny rocks', 'Visit the shop', 'Open a crate',
    'Do a daily challenge', 'Claim a daily reward', 'Use a code', 'Get a gift',
    'Trade for it', 'Win a giveaway', 'Join a tournament', 'Finish the season',
    'Level up', 'Buy the season pass', 'Buy a bundle', 'Check the store',
    'Redeem a code', 'Watch a stream', 'Join a fan club', 'Buy the supporter pack',
    'Complete a challenge', 'Play the event', 'Join a charity stream', 'Buy a DLC pack',
    'Claim a free item', 'Get it from a friend', 'Earn it', 'Grind shiny rocks',
    'Do a quest', 'Finish the tutorial', 'Log in daily', 'Enter a contest',
    'Win a race', 'Place in a tournament', 'Find a secret', 'Check the vault',
    'Use a gift card', 'Claim the event reward', 'Buy the bundle deal',
  ],
  platform: [
    'Crossplay', 'Cloud save', 'Achievements', 'Friends list', 'Party', 'Voice chat',
    'An invite code', 'Private lobby', 'Matchmaking', 'Reporting', 'Muting',
    'Blocking', 'Leaderboard', 'Store', 'Code redemption', 'Photo mode',
    'Server regions', 'Ping display', 'Account linking', 'Moderation', 'Player count',
    'Friend requests', 'Block list', 'Text chat', 'Push to talk', 'Spectator mode',
    'Replays', 'Cloud sync', 'Anti-cheat', 'Age gate', 'Privacy settings',
    'Language options', 'Control remapping', 'Tutorial', 'Practice mode',
    'Ranked queue', 'Custom lobby', 'Cross-platform', 'Season progress',
    'Friends-only lobbies', 'Reporting a player',
  ],
  stats: [
    'Score', 'Rank', 'Time', 'Name', 'Streak', 'Best', 'Team', 'Points', 'Place',
    'Map', 'Mode', 'Round', 'Tags', 'Time left', 'Wins', 'Losses', 'Ping',
    'Player count', 'Objectives', 'Goals', 'Assists', 'Speed', 'Combo', 'Multiplier',
    'Level', 'Badge', 'Streak record', 'Top score', 'Leaderboard position',
    'Personal best', 'Rank points', 'Match time', 'Map name', 'Player names',
    'Team names', 'Score limit', 'Round number', 'The timer', 'The host',
    'Your best climb',
  ],
  make: [
    'Maps', 'Mods', 'Clips', 'Edits', 'Art', 'Memes', 'A game', 'A skin', 'A texture',
    'A model', 'A montage', 'A thumbnail', 'A poster', 'A song', 'A remix',
    'A mod menu', 'A script', 'A filter', 'A Discord server', 'A clan', 'A tournament',
    'A challenge', 'A route', 'A tutorial', 'A guide', 'A wiki', 'A tool', 'A bot',
    'A map remake', 'A build', 'A minigame', 'A roleplay', 'An avatar', 'A render',
    'An animation', 'Fan art', 'A short', 'A compilation', 'A meme edit', 'A fan game',
    'A costume', 'A badge idea',
  ],
  compliment: [
    'Nice run', 'Good clip', 'Clean', 'Cracked', 'Nice trick', 'GG', 'Insane',
    'Goated', 'Nice save', 'Nice climb', 'Nice swing', 'Nice wall run', 'Nice tag',
    'Nice jump', 'Nice slide', 'Nice launch', 'Nice build', 'Nice fit', 'Nice cosmetic',
    'Nice badge', 'Nice fur', 'Nice name', 'Good game', 'Well played', 'Clip that',
    'You are cracked', 'That was clean', 'So fast', 'Nice timing', 'Nice recovery',
    'Nice dodge', 'Respect', 'Big brain', 'Nice one', 'Fair play', 'Nice zip',
    'Nice route', 'Nice speed', 'Nice hands', 'Clean route', 'Nice landing',
    'Nice wall boost',
  ],
  privacy: [
    'Mic', 'Voice chat', 'Account', 'Parental controls', 'Friend requests',
    'Location', 'Name', 'Block list', 'Reporting', 'Age gate', 'Push to talk',
    'Voice chat volume', 'Who can invite you', 'Who can message you',
    'Party privacy', 'Lobby privacy', 'Profile visibility', 'Friend list visibility',
    'Activity status', 'Mute all', 'Mute others', 'Deafen', 'Camera access',
    'Motion data', 'Microphone permission', 'Notifications', 'Data sharing',
    'Blocked users', 'Remove friend', 'Report history', 'Account email', 'Password',
    'Two-factor', 'Linked accounts', 'Crossplay setting', 'Region setting',
    'Language', 'Chat filter', 'Friend approval', 'Invite approval', 'Camera permission',
    'Voice chat reporting',
  ],
  devPeople: [
    'Another Axiom', 'Lemming', 'Kerestell Smith', 'David Yee', 'The devs', 'The team',
    'A programmer', 'A 3D artist', 'An animator', 'A sound designer', 'A map designer',
    'A playtester', 'A QA tester', 'A community manager', 'A moderator', 'A support rep',
    'The founder', 'The art team', 'The music team', 'The QA team', 'A volunteer mod',
    'A map creator', 'A content creator', 'A YouTuber', 'A streamer', 'A fan',
    'A beta tester', 'An artist', 'A writer', 'A physics dev', 'A network dev',
    'A UI designer', 'A producer', 'A contractor', 'An intern', 'A partner studio',
    'A collaboration', 'A guest dev', 'The community', 'The publisher',
    'The support team', 'The moderation team',
  ],
  free: [
    'An update', 'A patch', 'A bug fix', 'The tutorial', 'A new map', 'A badge',
    'An event', 'A mode', 'A lobby', 'Chat', 'Voice chat', 'A starter cosmetic',
    'A default hat', 'A daily reward', 'A login reward', 'A code', 'A gift',
    'A friends list', 'Crossplay', 'Practice mode', 'Unlimited mode', 'Photo mode',
    'A custom lobby', 'A guest pass', 'A free season', 'A community map',
    'Modding tools', 'A workshop', 'A clip', 'A stream', 'A guide', 'A wiki',
    'Discord', 'An emote', 'A default skin', 'A name change', 'A party',
    'A tournament entry', 'A challenge', 'A shiny rock bundle', 'A trial',
    'A test build',
  ],
  // Reasons people play. The pool behind "name a reason people play Gorilla
  // Tag", so the answers are motivations, not lobby etiquette.
  whyplay: [
    'To have fun', 'To hang out with friends', 'To make friends', 'To climb', 'To swing',
    'To run', 'To play tag', 'To get better', 'To race', 'To build', 'To trade',
    'To troll', 'To chill', 'To dance', 'To explore', 'To show off', 'To compete',
    'To speedrun', 'To play minigames', 'To join a clan', 'To watch a stream',
    'To meet people', 'To pass time', 'To relax', 'Because it is free',
    'Because my friends play it', 'Because it is fun in VR', 'To get exercise',
    'To sweat', 'To laugh', 'To escape', 'To try mods', 'To try new maps',
    'To try new modes', 'To join events', 'To win', 'To practice', 'To learn tricks',
    'To make videos', 'To climb the leaderboard', 'To beat a friend', 'To see the update',
    'To play the event', 'To hang out at the stump', 'To meet creators',
  ],
  // Reasons the devs ship an update.
  whyupdate: [
    'Fix a bug', 'Add a map', 'Add a mode', 'Add a cosmetic', 'Add a feature',
    'Balance a mode', 'Improve performance', 'Fix lag', 'Fix a crash', 'Add an event',
    'Start a season', 'Fix an exploit', 'Add a gadget', 'Fix a glitch',
    'Add a lobby setting', 'Improve the UI', 'Add a badge', 'Add a trail',
    'Fix a texture', 'Fix a sound', 'Add a collab', 'Add a challenge',
    'Add a leaderboard', 'Add trading', 'Fix a spawn', 'Add a tutorial',
    'Add a server region', 'Add crossplay', 'Fix matchmaking', 'Add moderation',
    'Add a report system', 'Add a friend list', 'Change a price', 'Add a bundle',
    'Add photo mode', 'Add hand tracking', 'Add a map remake', 'Add voice chat',
    'Fix a physics bug', 'Add a new lobby',
  ],
  // Reasons a headset dies, needs an upgrade or goes back to the store.
  whyvr: [
    'The battery died', 'I forgot to charge it', 'It overheated', 'The cable came loose',
    'It ran out of power', 'An update froze it', 'The strap broke', 'The lens scratched',
    'The screen cracked', 'It got wet', 'I dropped it', 'The controller drifted',
    'The battery does not last', 'It is too heavy', 'It hurts my neck', 'It gets too hot',
    'The tracking broke', 'I want better graphics', 'I want a bigger screen',
    'I want a new model', 'I want more storage', 'It is old', 'It broke',
    'The fan is loud', 'It will not charge', 'The port is loose',
    'I need a better strap', 'I need a new battery', 'The controllers stopped working',
    'The headset is slow', 'I want passthrough', 'I want mixed reality',
    'I want a lighter headset', 'I want a better screen', 'The old one died',
    'It was on sale', 'My friend has one', 'I tried one', 'I want to upgrade',
    'It was a gift', 'I got a new one', 'The old one is out of date',
  ],
  // Staying comfortable in a headset.
  comfort: [
    'Take breaks', 'Sit down', 'Adjust the strap', 'Loosen the strap',
    'Turn on passthrough', 'Lower the brightness', 'Turn down the volume', 'Use a fan',
    'Drink water', 'Open a window', 'Clear your room', 'Use a mat', 'Wear socks',
    'Use snap turn', 'Turn on comfort mode', 'Lower the FOV', 'Play seated', 'Stretch',
    'Rest your eyes', 'Look away', 'Blink', 'Take the headset off',
    'Play in short sessions', 'Use a battery pack', 'Charge it', 'Use a better strap',
    'Use a cushion', 'Play in a cool room', 'Play in the morning', 'Warm up first',
    'Slow down', 'Breathe', 'Lower the resolution', 'Adjust the height', 'Recalibrate',
    'Clean the lens', 'Reset your boundary', 'Sit on a chair', 'Put your hair up',
    'Take off your glasses',
  ],
  // Putting a headset away safely.
  storage: [
    'In a case', 'On a stand', 'In a drawer', 'On a shelf', 'In a bag', 'In the box',
    'On a desk', 'Away from sunlight', 'In a dry room', 'With the lens cover',
    'On a hook', 'In a cabinet', 'Under the desk', 'On a charging dock',
    'In a backpack', 'On a wall mount', 'In a safe place', 'On a table',
    'Next to the charger', 'In the original box',
  ],
  // Where Gorilla Tag news actually shows up.
  news: [
    'Discord', 'YouTube', 'X', 'Reddit', 'The blog', 'The website', 'A dev stream',
    'The Steam page', 'TikTok', 'Instagram', 'The Discord announcements channel',
    'The patch notes', 'The roadmap', 'A trailer', 'A teaser', 'The newsletter',
    'A community post', 'The fan wiki', 'A creator video', 'The Modding Discord',
    'A livestream', 'The store page', 'A blog post', 'The changelog', 'The event page',
    'A subreddit', 'The official server', 'A Discord server', 'A YouTube short',
    'A tweet', 'A pinned message', 'The lobby board',
  ],
  // Why a mic goes quiet.
  mic: [
    'Their parents walked in', 'They were eating', 'They were shy', 'Their mic broke',
    'Their headset died', 'They joined a call', 'They were listening to music',
    'They had to go', 'They got muted', 'They muted themselves', 'They were in class',
    'They were doing homework', 'They were tired', 'They got bored',
    'They lost their voice', 'They got shy', 'Their mic was echoing',
    'Their fan was too loud',
    'Their dog was barking', 'They were recording', 'They were watching something',
    'They were talking to someone', 'They left the lobby', 'They went quiet',
    'They were on the phone', 'They did not want to talk', 'They were new',
    'They were nervous', 'They were being bullied', 'Someone was screaming',
    'The lobby was too loud', 'Their battery was low', 'Their controller died',
    'They were charging it', 'They were on a break', 'They were eating dinner',
  ],
  // Why a player turns the mic back on.
  turnon: [
    'To talk to friends', 'To say hi', 'To ask a question', 'To ask for a code',
    'To call out', 'To give a callout', 'To warn a friend', 'To join the game',
    'To make friends', 'To say GG', 'To laugh with them', 'To tell a joke',
    'To ask for help', 'To give help', 'To plan a route', 'To start a race',
    'To host a game', 'To say bye', 'To apologize', 'To say thank you',
    'To compliment them', 'To ask to join', 'To trade', 'To sing', 'To play music',
    'To tell a story', 'To meet people', 'To say yes', 'To answer a question',
    'To cheer someone up', 'To calm someone down', 'To ask them to stop',
    'To report a player', 'To explain a rule', 'To teach a trick', 'To share a clip',
    'To plan a rematch',
  ],
  // Things whose colour changed. The question asks for objects, not colours.
  colorful: [
    'A hat', 'A trail', 'A fur', 'A badge', 'A cosmetic', 'A mask', 'A shirt', 'The sky',
    'The water', 'The grass', 'The trees', 'A flower', 'A mushroom', 'A crystal',
    'A light', 'A sign', 'A banner', 'A portal', 'A robot', 'A reactor', 'A ball',
    'A balloon', 'A car', 'The clouds', 'The sunset', 'A torch', 'A lamp', 'Neon',
    'A glowstick', 'A map', 'The lobby', 'A name tag', 'A poster', 'A mural',
    'The skybox', 'A gem', 'A coin', 'A chest', 'A door', 'A wall', 'The sand',
    'The snow', 'A badge holder', 'A flag',
  ],
  // Things whose shape changed.
  shapechange: [
    'A hat', 'A mask', 'A map', 'A building', 'A tree', 'A rock', 'A platform',
    'A ramp', 'A door', 'A window', 'A sign', 'A cosmetic', 'A badge', 'A trail',
    'A gadget', 'The skybox', 'A portal', 'A crystal', 'A statue', 'A fountain',
    'A bridge', 'A tunnel', 'A cave', 'A lobby', 'A mode icon', 'A button', 'A coin',
    'A chest', 'A car', 'A robot', 'A reactor', 'A swing', 'A slide', 'A zipline',
    'A monke model', 'A hand', 'A ball', 'A portal ring', 'A map border',
  ],
  // Things whose sound changed.
  soundchange: [
    'A tag sound', 'The music', 'A voice line', 'An emote', 'A door', 'A button',
    'A gadget', 'A cosmetic', 'A trail', 'A bell', 'A horn', 'A whistle', 'A splash',
    'A footstep', 'A laugh', 'The lobby music', 'An update sound', 'A menu sound',
    'A loading sound', 'A siren', 'A bird', 'A waterfall', 'A zipline', 'A minecart',
    'A portal', 'A robot', 'A reactor', 'A crowd', 'A scream', 'A dance', 'A tag',
    'A jump', 'A grab', 'A slide',
  ],
  // Things whose location changed.
  movechange: [
    'A map', 'A spawn', 'A shop', 'A portal', 'A tree', 'A rock', 'A chest', 'A code',
    'A lobby', 'A door', 'A button', 'A lever', 'A zipline', 'A slide', 'A ramp',
    'A statue', 'A fountain', 'A campfire', 'A tent', 'A sign', 'A scoreboard',
    'A timer', 'A coin', 'A cosmetic', 'A badge', 'A shop stand', 'A vending machine',
    'A mannequin', 'The hub', 'The tutorial', 'A minigame', 'A crate', 'A secret',
    'A room', 'A platform', 'A wall', 'A tunnel', 'A bridge', 'A treehouse',
  ],
  // Kinds of clan a lobby actually runs.
  clan: [
    'Tag clan', 'Race clan', 'Build clan', 'Roleplay clan', 'Competitive clan',
    'Modding clan', 'Friend clan', 'Speedrun clan', '1v1 clan', 'Hide and seek clan',
    'Trade clan', 'Chill clan', 'Event clan', 'Tournament clan', 'Minigame clan',
    'Parkour clan', 'Obby clan', 'Cosplay clan', 'Photo clan', 'Clip clan', 'Meme clan',
    'Charity clan', 'Fan club', 'Creator clan', 'Map clan', 'Mod clan', 'Sword clan',
    'Sumo clan', 'Paintbrawl clan', 'Guardian clan', 'Prop hunt clan', 'Infection clan',
    'Big clan', 'Small clan', 'Private clan', 'Public clan', 'Old clan', 'New clan',
  ],
  // Things a player actually uses to clean a headset.
  cleaning: [
    'Microfiber cloth', 'Lens pen', 'Cleaning spray', 'Wipes', 'Air blower', 'Brush',
    'Cleaning kit', 'Cloth', 'Spray', 'Water', 'Soap', 'Alcohol wipe', 'Cotton swab',
    'Air duster', 'Towel', 'Paper towel', 'Lens cloth', 'Screen cleaner', 'Dust cloth',
    'Vacuum', 'Compressed air', 'Cleaning solution', 'Dish soap', 'Rubbing alcohol',
    'Anti-fog spray', 'Soft brush', 'Lens wipe', 'Microfiber towel', 'Cleaning wipe',
    'A dry cloth', 'A can of air', 'A lens brush', 'Lens tissue', 'Sanitizer',
    'Cleaning gel', 'Screen wipe', 'Microfiber pad', 'Cleaning brush', 'Air spray',
  ],
  // Cosmetics that sit on a monke's head.
  headwear: [
    'Mask', 'Glasses', 'Cap', 'Bucket hat', 'Propeller hat', 'Hockey mask', 'Wig',
    'Tiara', 'Bandana', 'Headband', 'Beanie', 'Beret', 'Visor', 'Top hat', 'Party hat',
    'Bunny ears', 'Cat ears', 'Devil horns', 'Halo', 'Crown', 'Helmet', 'Hat', 'Antlers',
    'Ears', 'Sunglasses', 'Goggles', 'Monocle', 'Eye patch', 'Face paint', 'Hood',
    'Flower crown', 'Cowboy hat', 'Viking helmet', 'Knight helmet', 'Witch hat',
    'Santa hat', 'Elf hat',
  ],
  // Things that happen in a lobby and make a player feel something. This is the
  // pool for "name something that makes you ..." questions.
  cause: [
    'A squeaker', 'A troll', 'A modder', 'A glitch', 'A ragdoll', 'A fail', 'A fall',
    'A jump', 'A miss', 'A wipeout', 'A scream', 'A funny name', 'A joke', 'A meme',
    'A clip', 'A dance', 'A trick', 'A wall run', 'A swing', 'A launch', 'A race',
    'A chase', 'A tag', 'A friend', 'A teammate', 'A crowd', 'A squeaky voice', 'A mic',
    'A song', 'A lag spike', 'A crash', 'A long fall', 'A close call', 'A lucky grab',
    'A hard jump', 'A new map', 'A new mode', 'An update', 'A rare cosmetic',
    'A leaderboard', 'A timer', 'A rule', 'A host', 'A mod menu', 'A speed glitch',
    'A broken map', 'A secret', 'A shortcut', 'A high fall', 'A wall boost', 'A tree',
    'A rock', 'A wall', 'A ledge', 'A narrow tunnel', 'A moving platform',
    'A low ceiling', 'A slide', 'A zipline', 'A minecart', 'A portal', 'A friend request',
    'A server error',
  ],
  // Tricks a player shows off or practices.
  trick: [
    'Wall run', 'Wall boost', 'Bunny hop', 'Backflip', 'Frontflip', 'Spin', 'Fling',
    'Launch', 'Swing', 'Chain jump', 'Rocket jump', 'Speed glitch', 'Wall climb',
    'Long jump', 'Trick jump', 'Kickflip', 'Grind', 'Slide', 'Juke', 'Fakeout',
    'Wall bounce', 'Spring jump', 'Zip trick', 'Double jump', 'Ledge grab', 'Vault',
    'Fling jump', 'Slide hop', 'Wall jump', 'Air strafe', '360', 'Flip', 'No-look grab',
    'Handplant', 'Balance trick',
  ],
  // What makes a map feel alive, empty, old, cozy, creepy or huge.
  mood: [
    'Fog', 'Glow', 'Low gravity', 'Stars', 'Floating island', 'Silence', 'Music',
    'Lights', 'A skybox', 'Clouds', 'Space', 'A portal', 'A sunset', 'A storm',
    'Fireflies', 'A campfire', 'A city', 'Ruins', 'A shrine', 'A statue', 'A mural',
    'Birds', 'Wind', 'Echo', 'Rain', 'Snow', 'Lanterns', 'Neon', 'A big tree',
    'A waterfall', 'A tunnel', 'A cave', 'A castle', 'A tower', 'A bridge', 'A path',
    'A sign', 'A robot', 'A reactor', 'A crowd', 'A shop', 'A ladder', 'A hole',
    'A secret', 'Darkness', 'Sunlight',
  ],
  // Habits a player has to unlearn.
  habit: [
    'Holding the trigger', 'Looking at your hands', 'Jumping too early',
    'Grabbing too late', 'Running out of stamina', 'Copying pros', 'Chasing every clip',
    'Panic jumping', 'Spamming jumps', 'Not looking ahead', 'Landing flat',
    'Skipping warmup', 'Playing tilted', 'Holding your breath', 'Forgetting to stretch',
    'Playing too long', 'Not using your legs', 'Only using one hand',
    'Grabbing the wrong spot', 'Letting go too early', 'Overreaching', 'Leaning too far',
    'Ignoring the timer', 'Copying a route blindly', 'Never practicing basics',
    'Skipping breaks', 'Playing on a dead battery', 'Rushing the start',
    'Choking on the last jump', 'Blaming lag', 'Never watching replays',
    'Changing settings every day', 'Buying gear instead of practicing',
  ],
  // What a lobby host is trying to pull off.
  hostgoal: [
    'Fill a lobby', 'Run a game', 'Host an event', 'Build a community',
    'Run a tournament', 'Get regulars', 'Host a charity', 'Make friends', 'Keep it fair',
    'Start a clan', 'Grow a Discord', 'Host a map night', 'Run a tag game',
    'Teach new players', 'Keep the lobby chill', 'Get a regular crowd', 'Host a 1v1',
    'Host a race night', 'Bring creators in', 'Make a safe lobby', 'Stop trolls',
    'Moderate chat', 'Host a giveaway', 'Plan an event', 'Get a full lobby',
    'Keep players coming back', 'Make a clan', 'Build a map', 'Run a league',
    'Host a party', 'Set a schedule', 'Hit 100 players', 'Host a clan night',
    'Run a map rotation', 'Host a hide and seek night', 'Start a Discord',
    'Host a creator lobby', 'Keep the server full', 'Run a charity stream',
    'Make a safe space', 'Host a tournament night',
  ],
  // Parts of a map that never see light.
  dark: [
    'The void', 'A cave', 'A basement', 'A deep mine', 'Space', 'A crawlspace',
    'A closet', 'A tunnel', 'The backrooms', 'A shadow', 'A corner', 'A locked room',
    'The attic', 'Under the floor', 'The mines', 'A pit', 'A hole',
    'The skybox at night', 'The back of a cave', 'A sealed room', 'A vent', 'A sewer',
    'A dark hallway', 'A room with no lights', 'A dungeon', 'A basement corner',
    'Under the stairs', 'A closet shelf', 'The bottom of a well', 'A cellar',
    'A crypt', 'A closed room', 'A cave corner', 'A shaft', 'A mine shaft',
    'A basement tunnel', 'A sealed basement',
  ],
  // Video a player would watch or clip to learn from.
  clip: [
    'A speedrun', 'A trick run', 'A race', 'A tag game', 'A build', 'A map tour',
    'A montage', 'An edit', 'A highlight', 'A fail', 'A funny moment', 'A stream clip',
    'A tournament match', 'A 1v1', 'A route', 'A tutorial', 'A guide', 'A short',
    'A TikTok', 'A YouTube video', 'A replay', 'A clip', 'A VOD', 'A goal', 'A save',
    'A close call', 'A wall run', 'A landing', 'A run', 'A trick', 'A combo', 'A finish',
  ],
  // Badges a player can earn.
  badge: [
    'Speedster', 'Climber', 'Runner', 'Jumper', 'Swinger', 'Racer', 'Trickster',
    'Wall runner', 'Marathon', 'Explorer', 'Mapper', 'Builder', 'Collector', 'Host',
    'Veteran', 'OG', 'Founder', 'Beta tester', 'Champion', 'Winner', 'Streak', 'Daily',
    'Event', 'Seasonal', 'Anniversary', 'Supporter', 'Creator', 'Modder', 'Artist',
    'Helper', 'Teacher', 'Team player', 'Good sport', 'First place', '100 wins',
    '1000 tags',
  ],
  // Parts of a headset that break.
  headsetpart: [
    'Strap', 'Lens', 'Battery', 'Foam', 'Port', 'Screen', 'Charger', 'Speaker',
    'Microphone', 'Headband', 'Face cushion', 'Sensor', 'Hinge', 'Button',
    'Battery cover', 'Lens cover', 'USB-C port', 'Fan', 'Camera', 'Nose pad',
    'Face gasket', 'IPD slider', 'Lens spacer', 'Top strap', 'Cushion', 'Vent',
    'Frame', 'LED', 'Volume button', 'Power button', 'Proximity sensor',
    'Depth sensor', 'Tracking camera', 'Padding', 'USB port', 'Headphone jack',
    'Lens ring', 'Foam insert', 'Head strap', 'Charging port',
  ],
  // Things a VR headset can actually do.
  headsetuse: [
    'Track your hands', 'Track your eyes', 'Passthrough', 'Mixed reality', 'Play games',
    'Watch videos', 'Show notifications', 'Take screenshots', 'Record video',
    'Play sound', 'Connect to a PC', 'Charge', 'Update', 'Display', 'Adjust IPD',
    'Set a boundary', 'Map your room', 'Track your head', 'Track your controllers',
    'Standalone mode', 'Wireless PC link', 'Hand tracking', 'Eye tracking',
    'Face tracking', 'Inside-out tracking', 'Refresh rate', 'Field of view',
    'Resolution', 'Microphone', 'Speakers', 'Play music', 'Browse the web',
    'Stream your screen', 'Show the time', 'Take calls', 'Cast to a screen',
    'Track your body', 'Scan your room', 'Remember your boundary', 'Pair controllers',
  ],
  // Settings that change how you move in VR.
  vrsetting: [
    'Turn speed', 'Snap turn', 'Smooth turn', 'Height', 'Movement mode',
    'Comfort vignette', 'Refresh rate', 'Frame rate', 'Resolution', 'Field of view',
    'Brightness', 'Volume', 'Movement speed', 'Dead zone', 'Tracking mode',
    'Play space', 'Seated mode', 'Standing mode', 'Roomscale', 'Recenter',
    'Height offset', 'Handedness', 'Smoothing', 'Vignette strength', 'Turn mode',
    'Haptics', 'Microphone', 'Voice chat', 'Notifications', 'Language', 'Subtitles',
    'Colorblind mode', 'UI scale', 'Music volume', 'SFX volume', 'Battery saver',
    'Power save', 'Bluetooth', 'Wi-Fi', 'Privacy',
  ],
  // Things you press on a VR controller.
  controllerpress: [
    'Trigger', 'Grip', 'Thumbstick', 'Button', 'A button', 'B button', 'X button',
    'Y button', 'Menu button', 'Home button', 'Touchpad', 'Joystick', 'Face button',
    'Shoulder button', 'Bumper', 'Touch sensor', 'Index trigger', 'Grip button',
    'System button', 'Record button', 'Mute button', 'Stick click', 'Trackpad click',
    'Squeeze', 'Tap', 'Click', 'Hold', 'Release', 'Trigger press', 'Grip press',
    'Button press', 'Thumbstick click', 'Touch pad',
  ],
  // Headset traits that affect how movement feels.
  headsetmove: [
    'Tracking', 'Refresh rate', 'Field of view', 'Latency', 'Comfort', 'Battery',
    'Weight', 'Fit', 'IPD', 'Lenses', 'Resolution', 'Frame rate', 'Passthrough',
    'Guardian', 'Boundary', 'Tracking cameras', 'Play space', 'Roomscale',
    'Controllers', 'Sensors', 'Base stations', 'Comfort mode', 'Padding',
    'Face cushion', 'Strap tightness', 'Cable', 'Charging', 'Overheating', 'Mirrors',
    'Lighting', 'Batteries', 'Controller tracking', 'Head tracking', 'Haptics',
    'Brightness', 'Screen', 'Foam', 'Head strap', 'Counterweight', 'Eye tracking',
  ],
  // Things that help controller tracking.
  trackinghelp: [
    'Fresh battery', 'Clear line of sight', 'Bright room', 'Charged controllers',
    'Good lighting', 'No mirrors', 'Close to the headset', 'New batteries',
    'A clean lens', 'No sunlight', 'No reflective surfaces', 'Enough space',
    'Recalibrate', 'Reset tracking', 'Update firmware', 'Restart the headset',
    'Stand up', 'Face the cameras', 'Keep controllers in view',
    'Do not cover the cameras', 'Clean the cameras', 'Replace batteries',
    'Charge controllers', 'Use a mat', 'Move furniture', 'A full battery',
    'Base stations', 'Sensors', 'Tracking cameras', 'Infrared light',
    'Avoid blankets', 'Avoid long sleeves', 'Dry hands', 'Good posture', 'A reset',
    'Restart the controllers', 'Re-pair controllers', 'A firmware update',
    'A bigger room', 'A second sensor',
  ],
  // Things players build in a lobby.
  buildthing: [
    'A tower', 'A base', 'A house', 'A ramp', 'A bridge', 'A fort', 'A statue',
    'A slide', 'A wall', 'A stair', 'A platform', 'A roof', 'A tunnel', 'A maze',
    'A parkour course', 'A castle', 'A treehouse', 'A car', 'A boat', 'A plane',
    'A bed', 'A couch', 'A table', 'A chair', 'A door', 'A window', 'A fence',
    'A gate', 'A sign', 'A light', 'A garden', 'A pool', 'A fountain',
    'A campfire', 'A tent', 'A swing', 'A zipline', 'A net', 'A goal', 'A track',
  ],
  // Things VR can track.
  trackable: [
    'Your head', 'Your hands', 'Your eyes', 'Your face', 'Your body', 'Your fingers',
    'Your feet', 'Your voice', 'Your controllers', 'Your position', 'Your rotation',
    'Your room', 'Your floor', 'Your walls', 'Your furniture', 'Your play space',
    'Your height', 'Your movement', 'Your distance', 'Your depth', 'Your headset',
    'Your cameras', 'Your base stations', 'Your trackers', 'Your gloves', 'Your pet',
    'Your phone', 'Your TV', 'Your desk', 'Your bed', 'Your door', 'Your window',
    'Your mirror', 'Your plants', 'Your friends', 'Your arms', 'Your legs',
    'Your shoulders', 'Your hips', 'Your knees',
  ],
  // Controller inputs a player actually uses.
  input: [
    'Thumbstick', 'Trigger', 'Grip', 'Button', 'Joystick', 'Trackpad', 'Stick',
    'A button', 'B button', 'X button', 'Y button', 'Menu button', 'Home button',
    'Squeeze', 'Press', 'Hold', 'Push', 'Click', 'Scroll', 'Touch', 'Swipe', 'Pull',
    'Release', 'Tap',
  ],
  // Kinds of bug that live in a map.
  bug: [
    'Beetle', 'Butterfly', 'Moth', 'Ant', 'Spider', 'Firefly', 'Bee', 'Fly', 'Ladybug',
    'Cricket', 'Worm', 'Snail', 'Dragonfly', 'Mosquito', 'Grasshopper', 'Caterpillar',
    'Centipede', 'Scorpion', 'Praying mantis', 'Stink bug', 'June bug', 'Pill bug',
    'Cicada', 'Wasp', 'Hornet', 'Termite', 'Roach', 'Slug', 'Tadpole', 'Fish',
  ],
  // Kinds of stream a creator runs.
  stream: [
    'A speedrun stream', 'A trick stream', 'A tag stream', 'A race stream',
    'A build stream', 'A Q&A stream', 'A charity stream', 'A tournament stream',
    'A map showcase', 'A mod stream', 'A chill stream', 'A 24 hour stream',
    'A giveaway stream', 'A clan stream', 'A challenge stream', 'A reaction stream',
    'A patch stream', 'A dev stream', 'A viewer lobby', 'A custom game stream',
    'A 1v1 stream', 'A hide and seek stream', 'A horror map stream',
    'A nostalgia stream', 'A first look', 'A rank grind', 'A compilation stream',
    'A community night',
  ],
  // What a player is trying to achieve, whatever their role.
  goal: [
    'Fill a collection', 'Get every badge', 'Learn a trick', 'Win a race', 'Build a map',
    'Hit a milestone', 'Unlock a cosmetic', 'Beat your record', 'Finish the set',
    'Get a rare item', 'Complete the vault', 'Max your rank', 'Join a clan',
    'Host an event', 'Teach a new player', 'Get 100 wins', 'Finish the pass',
    'Collect every hat', 'Land a hard trick', 'Run a full map', 'Win a tournament',
    'Get a clip featured', 'Grow a channel', 'Hit 1000 followers', 'Make a montage',
    'Reach the canopy', 'Beat a pro', 'Improve your route', 'Help a new player',
    'Keep a streak', 'Get a gorillion answer', 'Top the leaderboard', 'Clear a map',
    'Win 3 races', 'Get 10 tags', 'Finish a session', 'Earn a badge', 'Try a new mode',
    'Beat a friend', 'Join a tournament',
  ],
  // Self-imposed rules a player turns into a game.
  challenge: [
    'Land a new trick', 'Beat a course', 'Race a friend', 'No deaths', 'One hand',
    'No mic', 'Do 10 flips', 'Speedrun a map', 'Blind run', 'No touching the floor',
    'Tag everyone', 'Hide the whole round', 'Win without a grab', 'Climb only',
    'No ziplines', 'One life', 'Time limit', 'No mods', 'Reverse route',
    'Beat your best time', 'No stopping', 'Touch every checkpoint', 'Collect every coin',
    'Finish in one run', 'No sprinting', 'Only wall jumps', 'Do a flip per jump',
    'Land on one foot', 'Cross the map backwards', 'Beat a pro time', 'Do it blindfolded',
    'Finish with no mic',
  ],
  // Surfaces and props that make a player slide, spin or bounce.
  physics: [
    'Ice', 'Water', 'A ramp', 'A slope', 'Banana peel', 'Wax', 'Soap', 'Oil',
    'A slick floor', 'Snow', 'A moving platform', 'A spinning platform', 'A trampoline',
    'A spring', 'A bouncy castle', 'A mushroom', 'Lava', 'A ledge', 'A gap', 'A slide',
    'A zipline', 'A minecart', 'A fan', 'A vent', 'A boost pad', 'A conveyor',
    'A seesaw', 'A swing', 'A rope', 'A ladder', 'A pole', 'A hill', 'A drop',
  ],
  // Problems a headset actually gives a player.
  vrissue: [
    'Long loading', 'Stuck on a black screen', 'Infinite loading', 'A crash', 'A freeze',
    'Disconnected', 'Update stuck', 'Low battery', 'Overheat', 'Tracking lost',
    'Headset not found', 'Controller not tracked', 'A black screen', 'A frozen screen',
    'A stuck update', 'A failed download', 'No audio', 'No mic', 'A drift',
    'A dead battery', 'A loose cable', 'A full storage', 'A failed login',
    'A server error', 'A lost boundary', 'A blurry lens', 'A foggy lens',
    'A broken strap', 'A dead controller',
  ],
  // Mindsets that hold a player back.
  badmindset: [
    'Impatience', 'Tilt', 'Arrogance', 'Fear', 'Excuses', 'Overconfidence', 'Laziness',
    'Giving up', 'Comparing yourself', 'Rage', 'Nervousness', 'Self-doubt',
    'Perfectionism', 'Stubbornness', 'Blaming lag', 'Blaming teammates',
    'Chasing clips', 'Copying pros', 'Skipping practice', 'Playing tired',
    'Playing angry', 'Ignoring advice', 'Fear of losing', 'Fear of ranked',
    'Needing to win', 'Showing off', 'Talking instead of practicing',
    'Never warming up', 'Changing settings', 'Quitting early', 'Not asking for help',
    'Hiding mistakes',
  ],
  // Places Gorilla Tag runs.
  gtplatform: [
    'Quest', 'Steam', 'Meta Quest', 'PCVR', 'SteamVR', 'Pico', 'PSVR2', 'Rift',
    'Index', 'Sidequest', 'App Lab', 'Android', 'iOS', 'Windows', 'Mac', 'Linux',
    'Browser', 'Cloud', 'Xbox', 'PlayStation', 'Switch', 'Mobile',
  ],
  // Features the devs have put off.
  delayed: [
    'A new map', 'A new mode', 'A cosmetic', 'Ranked', 'A lobby update',
    'Voice chat', 'Crossplay', 'Mod tools', 'A map editor', 'A season', 'An event',
    'Photo mode', 'A leaderboard', 'A new gadget', 'Hand tracking', 'A remake',
    'A collab', 'A battle pass', 'A store update', 'A badge', 'A trail',
    'A new lobby setting', 'A server region', 'A report system', 'A friend list',
    'Cloud save', 'A tutorial',
  ],
  // Things that can hurt a player in a map.
  danger: [
    'Lava', 'A pit', 'A fall', 'Spikes', 'A minecart', 'A cave-in', 'Deep water',
    'A cliff', 'TNT', 'A trap', 'A dark tunnel', 'A tight gap', 'A moving platform',
    'A saw', 'Fire', 'A hole', 'A chasm', 'A slide', 'A ramp', 'A zipline', 'A drop',
    'A collapsing floor', 'A laser', 'A crusher', 'A spike wall', 'Quicksand', 'Acid',
    'A rockfall', 'A swinging log', 'A trapdoor', 'A spinning blade', 'A deep pool',
  ],
  // Things inside the Arcade map.
  arcade: [
    'Arcade machine', 'Claw machine', 'Ticket', 'Token', 'Prize', 'Neon', 'Screen',
    'Joystick', 'Button', 'Cabinet', 'Pinball', 'Basketball hoop', 'Air hockey',
    'Skee ball', 'Dance pad', 'Racing seat', 'Prize counter', 'Plush', 'Sticker',
    'Pool table', 'Dartboard', 'Foosball', 'Jukebox', 'Vending machine', 'High score',
    'Marquee', 'Carpet', 'Couch', 'Table', 'Lights', 'Prizes',
  ],
  // Groups players form.
  group: [
    'A clan', 'A squad', 'A party', 'A team', 'A crew', 'A guild', 'A friend group',
    'A lobby group', 'A tournament team', 'A fan club', 'A Discord server',
    'A group chat', 'A meetup', 'A clan alliance', 'A modding group', 'A build team',
    'A race team', 'A tag team', 'A roleplay group', 'A chill group', 'A public group',
    'A private group', 'A creator fan group', 'A trading group', 'A 1v1 group',
  ],
  // Discord servers and group chats.
  space: [
    'A clan server', 'A fan server', 'A modding server', 'An art server',
    'A creator server', 'A help server', 'A tournament server', 'A map server',
    'A 1v1 server', 'A chill server', 'A public server', 'A private server',
    'A clan chat', 'A friend chat', 'A party chat', 'A trade chat', 'A map chat',
    'An event chat', 'A mod chat', 'A creator chat', 'A lobby chat', 'A group chat',
    'A voice chat', 'A text chat', 'A DM', 'A thread', 'A channel',
  ],
  // Posts, comments, videos and everything else players publish.
  content: [
    'Clip', 'Meme', 'Screenshot', 'Question', 'Announcement', 'Art', 'Poll',
    'Compliment', 'Joke', 'Complaint', 'Advice', 'Timestamp', 'Comment', 'Post', 'Edit',
    'Montage', 'Tutorial', 'Guide', 'Thumbnail', 'Title', 'Fan art', 'Animation', 'Song',
    'Stream', 'Podcast', 'Trailer', 'Short', 'Reaction', 'Highlight', 'Meme edit', 'Hate',
    'Spam', 'GG', 'Nice', 'W', 'L', 'Ratio', 'Story', 'Documentary', 'Clutch', 'Trick',
    'Race', 'Fail', 'Clickbait', 'All caps', 'A question', 'A number', 'A face',
    'A red circle', 'An arrow', 'Drawing', 'Sketch', 'Painting', '3D model', 'Render',
    'Comic', 'Pixel art', 'Wallpaper', 'Poster', 'Cartoon', 'Stop motion',
    'Stick figure', 'Dance', 'Emote', 'Sound', 'Hand sign', 'Username', 'Glitch',
    'Text meme', 'Sound meme', 'Clip meme', 'Face meme', 'Dance meme', 'Remix',
    'Parody', 'Rap', 'Beat', 'Cover',
  ],
  // Kinds of bird in a map.
  bird: [
    'Robin', 'Sparrow', 'Crow', 'Pigeon', 'Owl', 'Eagle', 'Hawk', 'Parrot', 'Duck',
    'Seagull', 'Blue jay', 'Cardinal', 'Finch', 'Woodpecker', 'Hummingbird', 'Penguin',
    'Chicken', 'Turkey', 'Vulture', 'Falcon', 'Swallow', 'Magpie', 'Raven', 'Dove',
    'Heron', 'Crane', 'Pelican', 'Toucan', 'Flamingo',
  ],
  // Kinds of fish in a map.
  fish: [
    'Bass', 'Trout', 'Salmon', 'Carp', 'Catfish', 'Goldfish', 'Koi', 'Shark', 'Minnow',
    'Perch', 'Cod', 'Tuna', 'Eel', 'Ray', 'Pufferfish', 'Clownfish', 'Swordfish',
    'Guppy', 'Sardine', 'Herring', 'Mackerel', 'Flounder', 'Piranha', 'Crab',
    'Lobster', 'Squid', 'Tadpole', 'Whale', 'Dolphin',
  ],
  // Kinds of fungus in a map.
  fungus: [
    'Mushroom', 'Toadstool', 'Mold', 'Mildew', 'Yeast', 'Truffle', 'Puffball', 'Morel',
    'Portobello', 'Chanterelle', 'Bracket fungus', 'Lichen', 'Fairy ring',
    'Mushroom cap', 'Spore', 'Rust', 'Shitake', 'Oyster mushroom', 'Button mushroom',
    'Glowing mushroom', 'Cave mushroom', 'Moss', 'Algae',
  ],
  // Kinds of crystal in a map.
  crystal: [
    'Quartz', 'Amethyst', 'Diamond', 'Ruby', 'Emerald', 'Sapphire', 'Topaz', 'Opal',
    'Geode', 'Crystal shard', 'Glowing crystal', 'Ice crystal', 'Salt crystal', 'Prism',
    'Crystal cluster', 'Jade', 'Onyx', 'Garnet', 'Turquoise', 'Lapis', 'Citrine',
    'Moonstone', 'Crystal ball', 'Crystal cave',
  ],
  // Kinds of storm in a map.
  storm: [
    'Thunderstorm', 'Rainstorm', 'Snowstorm', 'Sandstorm', 'Dust storm', 'Hailstorm',
    'Lightning storm', 'Wind storm', 'Ice storm', 'Blizzard', 'Squall', 'Tempest',
    'Cyclone', 'Monsoon', 'Supercell', 'Flash storm', 'Storm cloud', 'Thunder',
    'Lightning', 'Heavy rain', 'Dark clouds', 'Tornado', 'Hurricane', 'Downpour', 'Sleet',
  ],
  // Kinds of fog in a map.
  fog: [
    'Mist', 'Haze', 'Steam', 'Smoke', 'Cloud', 'Ground fog', 'Sea fog', 'Thick fog',
    'Thin fog', 'Morning fog', 'Night fog', 'Fog bank', 'Vapor', 'Smog', 'Dust',
    'Fog wall', 'Rolling fog', 'Cold fog', 'Warm fog', 'Fog patch', 'Spooky fog',
    'Low fog', 'Heavy fog', 'Light fog',
  ],
  // Kinds of shadow in a map.
  shadow: [
    'A tree shadow', 'A player shadow', 'A rock shadow', 'A cloud shadow',
    'A building shadow', 'A long shadow', 'A moving shadow', 'A fake shadow',
    'A glitch shadow', 'A monster shadow', 'A hand shadow', 'A shadow on the wall',
    'A shadow on the floor', 'A dark corner', 'A silhouette', 'A statue shadow',
    'A cave shadow', 'A night shadow', 'A lamp shadow', 'A flickering shadow',
  ],
  // Things that are smooth.
  smooth: [
    'Glass', 'Ice', 'Metal', 'Water', 'Marble', 'Silk', 'Bone', 'A slide', 'A mirror',
    'A screen', 'A lens', 'A table', 'A floor', 'A ball', 'A stone', 'A pipe',
    'A crystal', 'A counter', 'A rail', 'A car', 'A sword', 'A gem', 'A window',
    'A desk', 'A wall', 'Plastic', 'A polished floor', 'A metal rail',
  ],
  // Things that are rough.
  rough: [
    'Rock', 'Bark', 'Sandpaper', 'Wall', 'Concrete', 'Rust', 'Coral', 'A tree',
    'A brick', 'Asphalt', 'Gravel', 'A stump', 'A log', 'A cliff', 'Stone',
    'A cave wall', 'A rough floor', 'A rope', 'A net', 'A brush', 'A sponge', 'Sand',
    'Dirt', 'A boulder',
  ],
  // Things that are fragile. Deliberately not the material pool: steel and
  // concrete are not answers to "name something fragile".
  fragile: [
    'Snowflake', 'Icicle', 'Branch', 'Twig', 'Ornament', 'Lens', 'Screen',
    'Visor', 'Shell', 'Petal', 'Terrarium', 'Snow globe', 'Hourglass',
    'Candle', 'Lantern', 'Porcelain', 'Pinata', 'Eggshell', 'Teacup', 'Bowl',
    'Figurine',
  ],
  // Tools a lobby uses to moderate.
  modtool: [
    'Report', 'Mute', 'Block', 'Kick', 'Ban', 'Vote kick', 'Lobby settings',
    'A warning', 'A timeout', 'A chat filter', 'A word filter', 'A spam filter',
    'A block list', 'A report queue', 'A ban list', 'A strike system', 'A mute button',
    'A kick button', 'A co-host', 'A moderator', 'A log', 'A dashboard', 'Slow mode',
    'A lock', 'A whitelist',
  ],
  // Skills a player can learn.
  skillname: [
    'Climbing', 'Jumping', 'Swinging', 'Wall running', 'Wall boosting', 'Bunny hopping',
    'Ziplining', 'Sliding', 'Tagging', 'Hiding', 'Racing', 'Building',
    'Modding', 'Editing', 'Speedrunning', 'Trick jumps', 'Flips', 'Grabs', 'Landings',
    'Routes', 'Aim', 'Timing', 'Teamwork', 'Callouts', 'Juking', 'Faking', 'Wall jumps',
    'Long jumps', 'Balance', 'Focus',
  ],
  // Features that can come back in an update.
  feature: [
    'Ranked', 'A new map', 'A new mode', 'Voice chat', 'Crossplay',
    'Mod tools', 'A map editor', 'Photo mode', 'A leaderboard', 'A gadget', 'A badge',
    'A trail', 'A shop', 'A season', 'An event', 'A collab', 'Hand tracking',
    'A report system', 'A friend list', 'A party', 'Custom lobbies', 'A tutorial',
    'A battle pass', 'Skins', 'A queue', 'A server region', 'A remake', 'A cosmetic',
    'Cloud save', 'A new lobby setting',
  ],
  // Things you can slide on.
  slideon: [
    'Ice', 'Water', 'A slide', 'A ramp', 'A slope', 'Snow', 'A slick floor', 'A wet floor',
    'A puddle', 'A polished floor', 'A rail', 'A pipe', 'A ledge', 'A hill', 'A roof',
    'A platform', 'A metal floor', 'Wax', 'Soap', 'Oil', 'A banana peel', 'A conveyor',
    'A chute', 'A drain', 'A skate ramp', 'A slide roof', 'A frozen lake', 'A waxed rail',
    'A soapy floor', 'A snowy hill', 'A mudslide', 'A water slide', 'A metal ramp',
    'A smooth rock', 'A glass floor', 'A moving walkway', 'A skate deck', 'A wet slide',
    'A snowy roof', 'A slick ledge',
  ],
  // Things that break under you.
  breakable: [
    'Ice', 'A branch', 'A plank', 'A bridge', 'A platform', 'A crate', 'Glass', 'A chair',
    'A table', 'A railing', 'A ladder', 'A vine', 'A rope', 'A rock', 'A tile', 'A floor',
    'A roof', 'A beam', 'A box', 'A barrel', 'A log', 'A stump',     'A shelf', 'A window', 'A glass pane', 'A thin platform', 'A cracked tile', 'A weak floor',
    'A fence', 'A crate stack', 'A tree branch', 'A rope bridge', 'A clay pot',
    'A cardboard box', 'A wall panel', 'A bucket', 'A thin wall', 'A glass roof',
    'A rotten board', 'A weak plank',
  ],
  // Things that ruin a run.
  runruin: [
    'A fall', 'A lag spike', 'A crash', 'A missed jump', 'A bad grab', 'A wall', 'A rock',
    'A tree', 'A pit', 'A trap', 'A moving platform', 'A crowd', 'A troll', 'A squeaker',
    'A modder', 'A glitch', 'A timer', 'A dead battery', 'A bad route', 'A wrong turn',
    'A low ceiling', 'A tight gap', 'A teamer', 'A camper', 'A wrong jump', 'A slip',
    'A bad slide', 'A missed wall boost', 'A missing checkpoint', 'A sudden wall',
    'A closing door', 'A trap door', 'A spawn kill', 'A host kick', 'A mic spammer',
    'A squeaky kid',
  ],
  // Things that reflect light.
  reflect: [
    'A mirror', 'Water', 'Glass', 'Metal', 'A window', 'A lens', 'A crystal', 'A screen',
    'A polished floor', 'A puddle', 'Ice', 'A car', 'A sword', 'A coin', 'A gem', 'A statue',
    'A metal rail', 'A chrome ball', 'A lake', 'A fountain', 'A portal', 'A lamp', 'A spoon',
    'A nail', 'A bell', 'A glass bottle', 'A metal door', 'A wet rock', 'A shiny badge',
    'A hologram', 'A mirror ball', 'A diamond', 'A gold bar', 'A trail', 'A doorknob',
    'A watch face', 'A belt buckle', 'A windshield', 'A solar panel',
  ],
  // Things in a map that move on their own.
  moving: [
    'A platform', 'A door', 'A fan', 'A windmill', 'A water wheel', 'A minecart', 'A lift',
    'An elevator', 'A rotating sign', 'A swinging log', 'A pendulum', 'A conveyor',
    'A spinner', 'A train', 'A boat', 'A balloon', 'A flag', 'A tree', 'A waterfall',
    'A robot', 'A reactor', 'A portal', 'A clock', 'A gate', 'A moving wall', 'A car', 'A bus',
    'A bird', 'A fish', 'A bug', 'A cloud', 'A tumbleweed', 'A wrecking ball', 'A crane',
    'A satellite', 'A ghost',
  ],
  // Things you can read in a map.
  readable: [
    'A sign', 'A poster', 'A book', 'A note', 'A label', 'A banner', 'A billboard',
    'A screen', 'A scoreboard', 'A map', 'A guide', 'A plaque', 'A warning', 'A name tag',
    'A message', 'A rule board', 'Graffiti', 'A newspaper', 'A ticket', 'A menu',
    'A receipt', 'A chart', 'A clock', 'A warning sign', 'A shop sign', 'A street sign',
    'A billboard ad', 'A chat bubble', 'A name plate', 'A number', 'A letter', 'A word',
    'A hint', 'A tutorial sign',
  ],
  // Straps and pads on a VR headset.
  strap: [
    'Head strap', 'Face cushion', 'Top strap', 'Side strap', 'Chin strap', 'Foam pad',
    'Battery strap', 'Controller strap', 'Wrist strap', 'Hand strap', 'Headband',
    'Strap adjuster', 'Velcro strap', 'Silicone cover', 'Lens cover', 'Padding',
    'Buckle', 'Clip', 'Elastic band', 'Back strap', 'Shoulder strap', 'Foam insert',
    'Nose pad', 'Lens spacer', 'Cable clip', 'Battery pack', 'Counterweight',
    'Fabric cover', 'Sweat band', 'Replacement strap', 'Adjustment dial', 'A top strap',
    'A rear pad', 'A strap cover', 'A foam wedge', 'A cable tie',
  ],
  // VR apps people use to work out.
  fitnessapp: [
    'FitXR', 'Supernatural', 'Beat Saber', 'Pistol Whip', 'Gorilla Tag',
    'Thrill of the Fight', 'Synth Riders', 'Audio Trip', 'OhShape',
    'Les Mills Bodycombat', 'Creed', 'BoxVR', 'Holofit', 'VZfit', 'Liteboxer',
    'Dance Central', 'Just Dance', 'Ragnarock', 'Squat', 'Step', 'Stretch',
    'Workout', 'Trainer', 'Table Tennis', 'Racket Club', 'The Climb', 'Sprint Vector',
    'Until You Fall', 'Blade and Sorcery', 'Gorn', 'Walkabout Mini Golf', 'Job Simulator',
    'Hot Squat', 'Plank', 'A boxing game', 'A dance game', 'A rhythm game',
    'A climbing game', 'A golf game',
  ],
  // Ways to warm up before playing.
  warmup: [
    'Stretch', 'Jumping jacks', 'Arm circles', 'Practice swings', 'An easy map',
    'Practice jumps', 'Wall runs', 'A tag game', 'A race', 'A 1v1', 'Climb', 'Swing',
    'A shoulder stretch', 'Roomscale', 'Music', 'A short round', 'A custom map',
    'A warmup lobby', 'A chill map', 'A practice map', 'A timer', 'Water', 'Wrist rolls',
    'Neck rolls', 'Shoulder rolls', 'Ankle rolls', 'A slow jog', 'A practice lobby',
    'A warmup map', 'A few jumps', 'A wall climb', 'A zipline run', 'A hand stretch',
    'A drink of water',
  ],
  // Things that improve performance.
  perf: [
    'FPS', 'Framerate', 'Lag', 'Load time', 'Ping', 'Draw distance', 'Resolution',
    'Graphics', 'Rendering', 'Memory', 'Server tick', 'Matchmaking', 'Shaders', 'LOD',
    'Textures', 'Physics', 'Network code', 'Anti-cheat', 'Battery', 'Heat', 'Storage',
    'Cache', 'CPU', 'GPU', 'RAM', 'A driver update', 'A game update', 'A lower resolution',
    'A smaller map', 'Fewer players', 'A wired connection', 'A closer server',
    'A better router', 'A cache clear', 'A restart',
  ],
  // Changes an update can make to an existing map.
  mapchange: [
    'A new area', 'A new spawn', 'A new shortcut', 'A new secret', 'A new boss',
    'A new block', 'A new prop', 'A new texture', 'A new sound', 'A new light',
    'A new door', 'A new platform', 'A new route', 'A new map size', 'A new color',
    'A new skybox', 'A new checkpoint', 'A new finish line', 'A new NPC', 'A new hazard',
    'A new water area', 'A new music track', 'A collision fix', 'A new tree', 'A new rock',
    'A new wall', 'A new sign', 'A new lamp', 'A new bridge', 'A new tunnel', 'A new ramp',
    'A new hole', 'A new code', 'A new spawn point', 'A new boundary',
  ],
  // Things that disappear after an update.
  gone: [
    'An old map', 'An old mode', 'An old cosmetic', 'An old badge', 'An old event',
    'An old item', 'An old trail', 'An old fur', 'An old emote', 'An old shop item',
    'An old lobby', 'An old sign', 'An old crate', 'An old chest', 'An old coin',
    'An old glitch', 'An old exploit', 'An old button', 'An old lever', 'An old portal',
    'An old minigame', 'An old gamemode', 'An old NPC', 'An old sound', 'An old rule',
    'An old setting', 'An old animation', 'An old texture', 'An old model', 'An old sticker',
    'An old banner', 'An old rank', 'An old title', 'An old name', 'An old tag',
    'An old challenge', 'An old quest', 'An old reward', 'An old bundle', 'An old code',
  ],
  // Kinds of tournament.
  tourney: [
    'A 1v1 tournament', 'A tag tournament', 'A race tournament', 'A build tournament',
    'A hide and seek tournament', 'A clan tournament', 'A charity tournament',
    'A seasonal tournament', 'A community tournament', 'A speedrun tournament',
    'A trick tournament', 'A paintbrawl tournament', 'A bracket tournament',
    'A double elimination', 'A round robin', 'A qualifier', 'A final', 'A LAN',
    'An online tournament', 'A creator tournament', 'A map tournament',
    'A 2v2 tournament', 'A 3v3 tournament', 'A solo tournament', 'A team tournament',
    'A weekend tournament', 'A holiday tournament', 'A streamer tournament',
    'A Discord tournament', 'A random bracket', 'A losers bracket', 'A winners final',
    'A group stage', 'A playoff', 'A rematch',
  ],
  // Kinds of lurker.
  lurker: [
    'A silent lurker', 'A chat lurker', 'A lobby lurker', 'A spectator', 'A viewer',
    'A quiet player', 'A shy player', 'A new player', 'A modder', 'A hater', 'A fan',
    'A regular', 'A night lurker', 'A Discord lurker', 'A stream lurker',
    'A server lurker', 'A group chat lurker', 'A party lurker', 'A clan lurker',
    'A mystery player', 'A silent viewer', 'A chat reader', 'A lobby watcher',
    'A stream watcher', 'A thread reader', 'A background player', 'A quiet member',
    'A shy kid', 'A new member', 'A returning player', 'A guest', 'A passerby',
    'A camera user', 'A spectator mode', 'A hidden player',
  ],
  // Kinds of video.
  video: [
    'Tutorial', 'Montage', 'Guide', 'Clip', 'Short', 'Stream', 'Highlight', 'Edit',
    'Fail', 'Trick', 'Race', 'Reaction', 'Trailer', 'Podcast', 'Story', 'Documentary',
    'Compilation', 'Vlog', 'Review', 'Challenge', 'Speedrun', 'Update video',
    'Dev stream', 'Q&A', 'Series', 'Episode', 'A funny clip', 'A trickshot video',
    'A map tour', 'A tutorial series', 'A devlog', 'A montage edit', 'A fail compilation',
    'A live stream', 'A shorts clip', 'A reaction video', 'A tips video',
    'A trickshot tutorial', 'A route guide', 'A clip breakdown', 'A coaching video',
  ],
  // The last resort pool. These have to be believable answers to almost any
  // "name something" question about the game, so it holds game nouns and
  // settings rather than scenery: an update can add a map or a badge, a lobby
  // can change its timer or its host, and neither answer sounds like filler.
  generic: [
    'A new map', 'A new mode', 'A new cosmetic', 'A badge', 'An event', 'An update',
    'A patch', 'A bug fix', 'A gadget', 'A trail', 'A friend', 'A lobby', 'A team',
    'A queue', 'A rank', 'A server', 'Chat', 'Voice chat', 'Music', 'An emote',
    'A shop', 'A bundle', 'Reporting', 'Moderation', 'A season',
    'A spawn point', 'The host', 'The timer', 'The rules', 'The score',
    'A map rotation', 'The player count', 'The leaderboard', 'The mic', 'A join code',
    'The mode', 'The map', 'The price', 'A friend request', 'A challenge', 'A reward',
  ],
};

// "Name something made of rubber" wants rubber things, not the word "Rubber".
// Each list starts with the obvious object a player would type.
const MATERIAL_THINGS: Record<string, string[]> = {
  wood: [
    'Plank', 'Tree', 'Bench', 'Table', 'Chair', 'Stump', 'Log', 'Crate', 'Bridge',
    'Ladder', 'Door', 'Fence', 'Treehouse', 'Sign', 'Ramp', 'Box', 'Barrel', 'Statue',
    'Torch', 'Campfire', 'Picnic table', 'Wall', 'Floor', 'Roof', 'Shelf', 'Handle',
    'Bat', 'Arrow', 'Boat', 'Cabin',
  ],
  stone: [
    'Rock', 'Boulder', 'Wall', 'Floor', 'Statue', 'Fountain', 'Pillar', 'Stairs', 'Path',
    'Well', 'Cave', 'Cliff', 'Bench', 'Bridge', 'Tower', 'Castle', 'Fireplace',
    'Gravestone', 'Cobblestone', 'Slab', 'Ledge', 'Platform', 'Column', 'Arch',
  ],
  metal: [
    'Pipe', 'Ladder', 'Rail', 'Minecart', 'Robot', 'Reactor', 'Chain', 'Gear', 'Bolt',
    'Beam', 'Plate', 'Vent', 'Wire', 'Cable', 'Antenna', 'Lamp post', 'Fence', 'Bucket',
    'Barrel', 'Safe', 'Anvil', 'Hammer', 'Wrench', 'Sword', 'Shield', 'Helmet',
    'Key', 'Padlock', 'Spring', 'Turbine', 'Nail', 'Screw', 'Railing', 'Door',
  ],
  glass: [
    'Window', 'Bottle', 'Lens', 'Mirror', 'Light', 'Lantern', 'Jar', 'Cup', 'Vase',
    'Screen', 'Crystal', 'Prism', 'Bulb', 'Glass pane', 'Glass door', 'Glass roof',
    'Fish tank', 'Ball', 'Ornament', 'Glasses', 'Goggles', 'Monocle', 'Window frame',
    'Skylight',
  ],
  plastic: [
    'Toy', 'Button', 'Crate', 'Barrel', 'Bucket', 'Chair', 'Table', 'Sign', 'Pipe',
    'Ball', 'Bottle', 'Bag', 'Case', 'Controller', 'Headset shell', 'Cup', 'Plate', 'Bin',
    'Fence', 'Slide', 'Swing', 'Mannequin', 'Vending machine', 'Traffic light',
    'Display stand',
  ],
  fabric: [
    'Flag', 'Banner', 'Tent', 'Curtain', 'Carpet', 'Rug', 'Cloth', 'Sail', 'Towel',
    'Blanket', 'Scarf', 'Rope', 'Net', 'Hammock', 'Cushion', 'Pillow', 'Sofa',
    'Bean bag', 'Backpack', 'Hat', 'Cape', 'Canopy', 'Umbrella', 'Mattress',
  ],
  paper: [
    'Sign', 'Poster', 'Map', 'Book', 'Note', 'Receipt', 'Banner', 'Label', 'Sticker',
    'Newspaper', 'Card', 'Ticket', 'Poster board', 'Pin', 'Flyer', 'Manual', 'Blueprint',
    'Wallpaper', 'Cardboard box', 'Paper hat', 'Paper plane', 'Scroll', 'Tag',
  ],
  rubber: [
    'Ball', 'Tire', 'Glove', 'Duck', 'Hose', 'Eraser', 'Boot', 'Bouncy ball',
    'Rubber band', 'Inner tube', 'Mat', 'Sole', 'Grip', 'Handle', 'Wheel', 'Balloon',
    'Pool noodle', 'Trampoline', 'Bumper', 'Pad', 'Floor mat', 'Squeegee', 'Seal', 'Tube',
  ],
  concrete: [
    'Wall', 'Floor', 'Pillar', 'Slab', 'Stairs', 'Path', 'Bridge', 'Platform', 'Building',
    'Statue', 'Fountain', 'Bench', 'Tunnel', 'Roof', 'Foundation', 'Barrier', 'Ramp',
    'Post', 'Column', 'Step', 'Curb', 'Road', 'Pipe',
  ],
  clay: [
    'Pot', 'Vase', 'Brick', 'Tile', 'Statue', 'Bowl', 'Cup', 'Plate', 'Roof tile', 'Pipe',
    'Planter', 'Figure', 'Doll', 'Mug', 'Saucer', 'Sculpture', 'Wall tile',
    'Floor tile', 'Ornament', 'Bead', 'Clay block',
  ],
  ice: [
    'Ice cube', 'Snow', 'Icicle', 'Frozen lake', 'Frozen pond', 'Glacier', 'Frost',
    'Hail', 'Ice rink', 'Ice wall', 'Ice platform', 'Hailstone', 'Snowball', 'Ice slide',
    'Ice sculpture', 'Frozen waterfall', 'Ice floor', 'Ice cave', 'Sleet', 'Ice block',
    'Snowman',
  ],
  light: [
    'Neon', 'Glowstick', 'Laser', 'Beam', 'Portal', 'Hologram', 'Glow orb',
    'Flashlight beam', 'Sunbeam', 'Light shaft', 'Torch flame', 'Candle flame',
    'Firefly', 'Screen', 'Glowing sign', 'Crystal', 'Star', 'Moonbeam', 'Rainbow',
    'Lava glow', 'Spark', 'Lantern glow', 'Bulb', 'Hologram ring',
  ],
};

const RELATED: Record<string, string[]> = {
  infection: ['rule', 'mode'],
  season: ['event', 'nature'],
  event: ['season', 'dev'],
  role: ['social', 'dev'],
  place: ['map'],
  word: ['social'],
  hands: ['body'],
  body: ['movement'],
  hand: ['body', 'movement'],
  leftout: ['social', 'reason'],
  rest: ['play', 'social'],
  mindset: ['skill'],
  landing: ['movement'],
  bounce: ['property'],
  post: ['social'],
  melt: ['property'],
  controller: ['vr'],
  build: ['map', 'place'],
  reason: ['social'],
  reasonBad: ['reason'],
  reasonGood: ['reason'],
  mode: ['queue', 'rule'],
  map: ['place', 'nature'],
  mapName: ['map'],
  play: ['social'],
  skill: ['mindset'],
  social: ['reason', 'play'],
  dev: ['graphics'],
  devway: ['dev'],
  devsupport: ['dev'],
  devcreator: ['dev'],
  devtest: ['dev'],
  vr: ['controller', 'headset'],
  comfort: ['vr'],
  storage: ['vr'],
  whyvr: ['vr'],
  movement: ['property', 'body'],
  traverse: ['movement'],
  cosmetic: ['color', 'material'],
  nature: ['map', 'weather'],
  sky: ['weather', 'nature'],
  property: ['material'],
  material: ['property'],
  color: ['cosmetic'],
  colorful: ['cosmetic', 'map'],
  shapechange: ['map', 'cosmetic'],
  soundchange: ['sound'],
  movechange: ['map'],
  rule: ['mode', 'queue'],
  queue: ['mode', 'rule'],
  win: ['mode'],
  lose: ['mode'],
  sound: ['nature', 'map'],
  smell: ['nature'],
  flower: ['nature'],
  weather: ['sky'],
  cloud: ['sky', 'weather'],
  water: ['nature', 'map'],
  fall: ['map'],
  headset: ['vr'],
  graphics: ['dev'],
  earn: ['shop'],
  news: ['social'],
  mic: ['reason'],
  turnon: ['social'],
  whyplay: ['play'],
  whyupdate: ['dev'],
  clan: ['social'],
  biome: ['mapName'],
  tageffect: ['cosmetic'],
  group: ['social'],
  space: ['social'],
  content: ['clip'],
  bird: ['nature'],
  fish: ['water'],
  fungus: ['nature'],
  crystal: ['mineral'],
  storm: ['weather'],
  fog: ['weather'],
  shadow: ['map'],
  smooth: ['material'],
  rough: ['map'],
  modtool: ['platform'],
  skillname: ['skill'],
  feature: ['update'],
  clip: ['play'],
  badge: ['cosmetic'],
  headsetpart: ['headset', 'vr'],
  input: ['controller'],
  bug: ['nature'],
  stream: ['creator'],
  goal: ['play'],
  challenge: ['play'],
  danger: ['fall', 'map'],
  arcade: ['map', 'store'],
  physics: ['movement'],
  vrissue: ['vr'],
  badmindset: ['mindset'],
  gtplatform: ['headset'],
  delayed: ['update'],
  cleaning: ['vr'],
  headwear: ['cosmetic'],
  cause: ['movement', 'social'],
  trick: ['movement'],
  mood: ['sky', 'map'],
  habit: ['skill'],
  hostgoal: ['play'],
  dark: ['place', 'map'],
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
  [/^\bname a map\b|\bhard maps?\b|\beasy maps?\b/, 'mapName'],
  [/\bnatural sound\b/, 'naturalSound'],
  [/\bnatural smell\b/, 'naturalSmell'],
  [/\bnatural texture\b/, 'naturalTexture'],
  [/\bnatural colou?r\b/, 'naturalColor'],
  [/\bmineral\b/, 'mineral'],
  [/\blandmark\b/, 'landmark'],
  [/\bman[- ]made\b/, 'manmade'],
  [/\bshape\b/, 'shape'],
  [/\btexture\b/, 'texture'],
  [/\brole on the .* team\b/, 'devRole'],
  [/\bdev team\b/, 'devRole'],
  [/\binfection\b/, 'infection'],
  [/\bevent\b/, 'event'],
  [/\brole\b/, 'role'],
  [/\bleft out\b/, 'leftout'],
  [/\btired\b/, 'rest'],
  [/\bmindset\b/, 'mindset'],
  [/\blanding\b/, 'landing'],
  [/\bbouncy\b/, 'bounce'],
  [/\bgraphics? setting\b/, 'graphics'],
  [/\bheadset\b/, 'headset'],
  [/\blights? up\b/, 'light'],
  [/\bblunt\b/, 'blunt'],
  [/\bheavy\b/, 'heavy'],
  [/\bsinks?\b/, 'sink'],
  [/\bspins?\b/, 'spin'],
  [/\bkind of tree\b/, 'tree'],
  [/\bkind of rock\b/, 'rock'],
  [/\bkind of plant\b/, 'plant'],
  [/\bMall store\b/i, 'store'],
  [/\bscreen\b/, 'screen'],
  [/\bmade of metal\b/, 'metal'],
  [/\bkind of flower\b/, 'flower'],
  [/\bkind of (weather|storm)\b/, 'weather'],
  [/\bkind of cloud\b/, 'cloud'],
  [/\bcontroller\b/, 'controller'],
  [/\bmelt/, 'melt'],
  [/\bpost\b/, 'post'],
  [/\bmonke blocks\b|\bshare my blocks\b|\bbuild in\b|\bbuild a\b|\bbuild something\b/, 'build'],
  [/\bswim\b/, 'water'],
  [/\bfall into\b/, 'fall'],
  [/\brule\b/, 'rule'],
  [/\bqueue\b/, 'queue'],
  [/\bwin\b/, 'win'],
  [/\blose\b/, 'lose'],
  [/\bseason\b/, 'season'],
  [/\bcolou?r\b/, 'color'],
  [/\bcosmetic\b|\bwear\b|\bhat\b/, 'cosmetic'],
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

/**
 * Questions with a strong answer shape. "Name a way to ..." wants an action,
 * "name a reason ..." wants a motive and "name a place ..." wants a location,
 * whatever the topic underneath is. Matching the shape first stops a map
 * question from being answered with scenery and a colour question from being
 * answered with pits and lava.
 */
const SHAPE_PATTERNS: Array<[RegExp, string]> = [
  [
    /^name (a|the) way\b|^how (do|would|can) (you|i)\b|^what do you use to\b|^name a trick\b/,
    'way',
  ],
  [
    /^name a reason\b|^give a reason\b|^why (do|would|does|did) (you|they|people|someone)\b|^what makes (you|players|people)\b/,
    'reason',
  ],
  [
    /^name a place\b|^name somewhere\b|^where (do|would|can) (you|players|people)\b/,
    'place',
  ],
];

// Inside a shape, a few subjects decide the pool on their own. A reason to
// report someone is never "the lobby was empty", and a reason to friend
// someone is never "they scream".
const SUBJECT_BY_SHAPE: Record<string, Array<[RegExp, string]>> = {
  reason: [
    [/\b(report|block|mute|kick|ban)\b/, 'reasonBad'],
    [/\b(friend|forgive|trust|invite)\b/, 'reasonGood'],
  ],
};

const SHAPE_POOLS: Record<string, Partial<Record<Category, string>>> = {
  way: {
    movement: 'movement',
    maps: 'traverse',
    community: 'social',
    skill: 'skill',
    play: 'play',
    cosmetics: 'earn',
    dev: 'devway',
    vr: 'comfort',
  },
  reason: {
    community: 'reason',
    play: 'whyplay',
    dev: 'whyupdate',
    vr: 'whyvr',
  },
  place: {
    community: 'place',
    maps: 'place',
    movement: 'place',
    world: 'water',
  },
};

// Topics whose own name is decisive even before the shape is considered.
const HEAD_KEYWORDS: Array<[RegExp, string, (readonly Category[])?]> = [
  [/\bdelete a .*post\b|\bsocial post\b/, 'post'],
  [/\bcheat\b/, 'mod'],
  [/\bmake .* fair\b/, 'rule'],
  [/\blose a race\b/, 'lose'],
  [/\bwin a race\b/, 'win'],
  [/\bchanged colou?r\b/, 'colorful'],
  [/\bchanged shape\b/, 'shapechange'],
  [/\bchanged sound\b/, 'soundchange'],
  [/\bchanged location\b/, 'movechange'],
  [/\btest build\b/, 'devtest'],
  [/\bkind of clan\b/, 'clan'],
  [/\bclean/, 'cleaning'],
  [/\balways dark\b/, 'dark'],
  [/\bwear on your head\b|\bcosmetic .*on your head\b/, 'headwear'],
  [/\bmakes a map feel\b/, 'mood'],
  [/\bgoal for a host\b/, 'hostgoal'],
  [/\bbad habit\b/, 'habit'],
  [/\bmakes you (slide|bounce|spin|fall|trip|dizzy)\b/, 'physics'],
  [/\bmakes you\b/, 'cause'],
  [/^name a trick\b/, 'trick'],
  [/\bdangerous in the\b/, 'danger'],
  [/\bsomething in the arcade map\b/, 'arcade'],
  [/\breturning feature\b/, 'feature'],
  [/\bmoderation tool\b/, 'modtool'],
  [/\bskill\b/, 'skillname'],
  [/\bsomething smooth\b/, 'smooth'],
  [/\bsomething rough\b/, 'rough'],
  [/\bsomething fragile\b/, 'fragile'],
  [/\bkind of lurker\b/, 'role'],
  [/\bkind of place\b/, 'biome'],
  [/\btag effect\b/, 'tageffect'],
  [/\b(big|small) room\b|\bseated\b|\bwhile standing\b/, 'comfort', ['play', 'vr']],
  [/\btilted\b|\btired of playing\b|\bburn ?out\b/, 'rest'],
  [/^name a game\b/, 'mode'],
  [/\bgoal for a\b/, 'goal'],
  [/\bchallenge for a\b/, 'challenge'],
  [/\bkind of bug\b/, 'bug'],
  [/\btype of .*stream\b|\bkind of stream\b/, 'stream'],
  [/platform gorilla tag is on/, 'gtplatform'],
  [/\bmindset that holds you back\b/, 'badmindset'],
  [/\bdelayed (feature|update)\b/, 'delayed'],
  [/\bvr .*issue\b/, 'vrissue'],
  [/\bbreaks? on a (vr )?headset\b/, 'headsetpart'],
  [/\bcontroller input\b/, 'input'],
  [/\breplay\b|\bkind of video\b/, 'clip'],
  [/\bmovement-related badge\b|\bbadge you can earn\b/, 'badge'],
  [/\bslide on\b/, 'slideon'],
  [/\bbreaks under\b/, 'breakable'],
  [/\bruins a run\b/, 'runruin'],
  [/\breflects light\b/, 'reflect'],
  [/\bmoves on its own\b/, 'moving'],
  [/\bread in a map\b/, 'readable'],
  [/\bvr strap\b/, 'strap'],
  [/\bvr fitness\b/, 'fitnessapp'],
  [/\bwarmup routine\b/, 'warmup'],
  [/\bperformance improvement\b/, 'perf'],
  [/\bchange to a map\b/, 'mapchange'],
  [/\bdisappears? after\b/, 'gone'],
  [/\bgoal\b/, 'goal'],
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
  const forms = poolForms().get(pool);
  if (!forms) return 0;
  let score = 0;
  for (const answer of prompt.answers) {
    if (formsOf(answer.label).some((form) => forms.has(form))) score += 1;
  }
  return score;
}

// Topics whose curated answers overlap several pools equally, so the heuristic
// used to guess wrong. Pin those by id instead of tuning the guess. The shape
// pools still decide the answer type; these pins decide the subject.
const POOL_BY_PROMPT: Record<string, string> = {
  word: 'word',
  mod: 'mod',
  argue: 'social',
  annoy: 'social',
  'x-com-143': 'reason',
  'x-dev-030': 'loading',
  dev: 'devPeople',
  username: 'username',
  make: 'make',
  compliment: 'compliment',
  getcosmetic: 'earn',
  'x-dev-017': 'shop',
  'x-dev-018': 'shop',
  'x-dev-027': 'platform',
  'x-dev-026': 'privacy',
  'x-play-141': 'stats',
  private: 'lobbySetting',
  'x-play-135': 'creator',
  'x-play-157': 'lobbySetting',
  'x-play-159': 'lobbySetting',
  'x-vr-003': 'headsetuse',
  'x-vr-004': 'headsetpart',
  'x-vr-005': 'trackable',
  'x-move-056': 'controllerpress',
  'x-move-057': 'movement',
  'x-move-058': 'movement',
  button: 'controllerpress',
  'x-move-060': 'vrsetting',
  'x-move-063': 'headsetmove',
  'x-move-064': 'trackinghelp',
  'x-move-117': 'vrsetting',
  'x-mode-070': 'buildthing',
  'x-mode-076': 'mode',
  changed: 'update',
  removed: 'update',
  tease: 'update',
  'x-dev-005': 'update',
  'x-dev-055': 'update',
  'x-dev-019': 'free',
  'x-play-160': 'update',
  'x-play-161': 'update',
  'x-move-106': 'skill',
  'x-map-019': 'map',
  'x-move-109': 'trick',
  'x-move-110': 'trick',
  // Reasons and mic questions need the subject pinned: the shape router would
  // otherwise hand them the generic lobby-reason pool.
  'x-com-130': 'reasonBad',
  'x-com-156': 'reasonBad',
  'x-com-131': 'reasonGood',
  'x-com-146': 'reasonGood',
  'x-com-154': 'post',
  'x-com-157': 'mic',
  'x-com-158': 'mic',
  'x-com-159': 'turnon',
  // "Name something that changed ..." asks for an object, not for a colour,
  // shape, sound or place.
  'x-world-138': 'colorful',
  'x-world-139': 'shapechange',
  'x-world-140': 'soundchange',
  'x-world-141': 'movechange',
  // Weather and water questions need the water pool, not the map pool.
  'x-world-059': 'water',
  'x-map-121': 'water',
  // Dev and VR questions each have their own answer type.
  post: 'news',
  'x-dev-008': 'devway',
  'x-dev-020': 'devsupport',
  'x-dev-021': 'devcreator',
  'x-dev-057': 'devtest',
  dies: 'whyvr',
  'x-vr-043': 'whyvr',
  'x-vr-044': 'whyvr',
  comfort: 'comfort',
  'x-vr-029': 'storage',
};

// Topic pools exist to answer one narrow question well, so they must never win
// the overlap guess for an unrelated prompt. Only the pinned prompts above and
// the topic pools' own entries reach them.
const TOPIC_POOLS = new Set([
  'lobbySetting', 'update', 'shop', 'platform', 'stats', 'make', 'compliment',
  'privacy', 'devPeople', 'free', 'username', 'mod', 'loading', 'creator',
  'traverse', 'earn', 'devway', 'devsupport', 'devcreator', 'devtest', 'whyplay',
  'whyupdate', 'whyvr', 'comfort', 'storage', 'news', 'mic', 'turnon', 'reasonBad',
  'reasonGood', 'colorful', 'shapechange', 'soundchange', 'movechange', 'clan',
  'cleaning', 'headwear', 'cause', 'trick', 'mood', 'habit', 'hostgoal', 'dark',
  'biome', 'tageffect', 'clip', 'badge', 'headsetpart', 'input', 'bug', 'stream', 'goal',
  'challenge', 'physics', 'vrissue', 'badmindset', 'gtplatform', 'delayed', 'danger',
  'arcade', 'group', 'space', 'content', 'bird', 'fish', 'fungus', 'crystal', 'storm',
  'fog', 'shadow', 'smooth', 'rough', 'fragile', 'modtool', 'skillname', 'feature',
]);

// "Name a kind of X" / "name a type of X" asks for a member of X's family. The
// noun decides the pool, so a kind of rival is a player type and a type of post
// is a post type, without a new regex for every question.
const KIND_STOP = new Set(['a', 'an', 'the', 'gorilla', 'tag', 'map']);

const KIND_POOLS: Record<string, string> = {
  place: 'biome',
  'cosmetic hat': 'headwear',
  'player group': 'group',
  video: 'video',
  lobby: 'queue',
  player: 'role',
  friend: 'role',
  rival: 'role',
  teammate: 'role',
  host: 'role',
  moderator: 'role',
  'content creator': 'role',
  fan: 'role',
  hater: 'role',
  lurker: 'lurker',
  veteran: 'role',
  newbie: 'role',
  alt: 'role',
  clan: 'clan',
  'discord server': 'space',
  'group chat': 'space',
  meetup: 'event',
  event: 'event',
  tournament: 'tourney',
  contest: 'event',
  giveaway: 'event',
  challenge: 'challenge',
  update: 'update',
  trend: 'content',
  meme: 'content',
  'dev post': 'devway',
  post: 'content',
  comment: 'content',
  thumbnail: 'content',
  title: 'content',
  edit: 'content',
  montage: 'content',
  tutorial: 'content',
  podcast: 'content',
  'fan art': 'content',
  animation: 'content',
  song: 'content',
  stream: 'stream',
  tree: 'tree',
  rock: 'rock',
  flower: 'flower',
  cloud: 'cloud',
  weather: 'weather',
  plant: 'plant',
  mineral: 'mineral',
  bug: 'bug',
  bird: 'bird',
  fish: 'fish',
  fungus: 'fungus',
  crystal: 'crystal',
  storm: 'storm',
  fog: 'fog',
  shadow: 'shadow',
};

const KIND_KEYS = Object.keys(KIND_POOLS).sort(
  (a, b) => b.split(' ').length - a.split(' ').length || b.length - a.length,
);

function kindPoolName(text: string): string | null {
  const match = /\b(?:kind|type|sort) of ([a-z ]+)/.exec(text);
  if (!match) return null;
  const head = match[1]!.split(/\b(?:in|on|at|that|you|which|for|from|with|to)\b/)[0]!;
  const words = new Set(
    head
      .split(/[^a-z]+/)
      .filter((word) => word.length > 0 && !KIND_STOP.has(word)),
  );
  if (words.size === 0) return null;
  for (const key of KIND_KEYS) {
    if (key.split(' ').every((part) => words.has(part))) return KIND_POOLS[key]!;
  }
  return null;
}

function shapeOf(text: string): string | null {
  const lower = text.toLowerCase();
  for (const [pattern, shape] of SHAPE_PATTERNS) {
    if (pattern.test(lower)) return shape;
  }
  return null;
}

function pickPoolName(prompt: Prompt): string {
  const pinned = POOL_BY_PROMPT[prompt.id];
  if (pinned) return pinned;

  const text = prompt.text.toLowerCase();
  const kind = kindPoolName(text);
  if (kind) return kind;
  for (const [pattern, name, categories] of HEAD_KEYWORDS) {
    if (pattern.test(text) && (!categories || categories.includes(prompt.category))) return name;
  }

  const shape = shapeOf(prompt.text);
  if (shape) {
    for (const [pattern, name] of SUBJECT_BY_SHAPE[shape] ?? []) {
      if (pattern.test(text)) return name;
    }
    const pool = SHAPE_POOLS[shape]?.[prompt.category];
    if (pool) return pool;
  }

  for (const [pattern, name] of KEYWORDS) {
    if (pattern.test(text)) return name;
  }

  const fallback = DEFAULT_POOL[prompt.category]!;
  let best = '';
  let bestScore = 0;
  for (const name of Object.keys(POOLS)) {
    if (TOPIC_POOLS.has(name)) continue;
    const score = overlapCount(prompt, name);
    const winsTie = score === bestScore && score > 0 && name === fallback && best !== fallback;
    if (score > bestScore || winsTie) {
      best = name;
      bestScore = score;
    }
  }
  if (bestScore >= 2) return best;

  return fallback;
}

const STOP = new Set([
  'the', 'a', 'an', 'it', 'is', 'are', 'was', 'were', 'be', 'they', 'them', 'their',
  'you', 'your', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'for', 'with',
]);

export type CommonEntry = { label: string; tier: TierKey };

/** Lowest first. Gorillion stays reserved for the curated bank. */
const EXTRA_TIERS: TierKey[] = ['moss', 'clever', 'lobby', 'rare'];

function extraTiers(prompt: Prompt): TierKey[] {
  const maxPoints = Math.max(
    0,
    ...prompt.answers
      .filter((answer) => answer.tier !== 'gorillion')
      .map((answer) => TIERS[answer.tier].points),
  );
  const allowed = EXTRA_TIERS.filter((tier) => TIERS[tier].points <= maxPoints);
  return allowed.length > 0 ? allowed : ['moss'];
}

function tierAt(index: number, total: number, tiers: TierKey[]): TierKey {
  if (tiers.length === 1) return tiers[0]!;
  const ratio = total <= 0 ? 0 : index / total;
  const slot = ratio < 0.6 ? 0 : ratio < 0.85 ? 1 : ratio < 0.95 ? 2 : 3;
  return tiers[Math.min(slot, tiers.length - 1)]!;
}

/** Common answers this prompt accepts beyond its curated bank, with tiers. */
export function commonAnswerEntries(prompt: Prompt): CommonEntry[] {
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
  const fill = (pool: string[] | undefined) => {
    if (!pool) return;
    for (const label of pool) {
      if (labels.length >= needed) return;
      add(label);
    }
  };

  const made = /made of (\w+)/.exec(normalize(prompt.text))?.[1];
  const madePool = made ? MATERIAL_THINGS[made] : undefined;
  if (madePool) {
    fill(madePool);
    fill(POOLS.manmade);
    fill(POOLS.generic);
  } else {
    const chosen = pickPoolName(prompt);
    fill(POOLS[chosen]);
    for (const related of RELATED[chosen] ?? []) fill(POOLS[related]);
    fill(POOLS[DEFAULT_POOL[prompt.category]]);
    fill(POOLS.generic);
  }

  const tiers = extraTiers(prompt);
  return labels.map((label, index) => ({ label, tier: tierAt(index, labels.length, tiers) }));
}

type CommonIndex = { entries: CommonEntry[]; lookup: Map<string, number> };
const commonIndexCache = new WeakMap<Prompt, CommonIndex>();

function commonIndex(prompt: Prompt): CommonIndex {
  const cached = commonIndexCache.get(prompt);
  if (cached) return cached;
  const entries = commonAnswerEntries(prompt);
  const lookup = new Map<string, number>();
  entries.forEach((entry, index) => {
    for (const form of formsOf(entry.label)) {
      if (!lookup.has(form)) lookup.set(form, index);
      // "hat" should find "A hat" without a four-letter spelling pass.
      const bare = form.replace(/^(a|an) /, '');
      if (bare && !lookup.has(bare)) lookup.set(bare, index);
    }
  });
  const index = { entries, lookup };
  commonIndexCache.set(prompt, index);
  return index;
}

function makeCommon(entry: CommonEntry): Answer {
  return { key: normalize(entry.label), label: entry.label, tier: entry.tier, alts: [] };
}

/** A common answer from the prompt's topic pool, if the query is one. */
export function commonAnswer(prompt: Prompt, variants: string[]): Answer | null {
  const { entries, lookup } = commonIndex(prompt);

  for (const variant of variants) {
    const index = lookup.get(variant);
    if (index !== undefined) return makeCommon(entries[index]!);
  }

  // "loud" still finds "They are loud": a keyword inside a longer pool answer.
  let best = -1;
  for (const variant of variants) {
    const tokens = variant.split(' ').filter((token) => !STOP.has(token));
    if (tokens.length === 0 || tokens.length > 3 || variant.length < 4) continue;
    for (let index = 0; index < entries.length; index += 1) {
      const label = entries[index]!.label;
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
      if (found && (best < 0 || label.length < entries[best]!.label.length)) best = index;
    }
  }
  return best >= 0 ? makeCommon(entries[best]!) : null;
}

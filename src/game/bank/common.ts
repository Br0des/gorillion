import type { Answer, Category, Prompt } from '../types';
import { TIERS, type TierKey } from '../tiers';
import { looseForms, normalize } from '../text';

/** Every question should accept about this many answers. */
export const ANSWERS_PER_PROMPT = 40;

/**
 * Common answers, grouped by topic. A prompt is topped up from the pool that
 * best matches its own curated answers, so the extra answers are the ones a
 * player would actually think of rather than trivia. Extra answers climb from
 * Moss to Rare as they get less obvious; Gorillion stays reserved for the
 * curated bank's single top answer.
 */
const POOLS: Record<string, string[]> = {
  mapName: [
    'Tutorial', 'Forest', 'City', 'Canyon', 'Caves', 'Mountains', 'Clouds', 'Basement',
    'Beach', 'Metropolis', 'Bayou', 'Mines', 'Arcade', 'Monke Blocks', 'Ghost Reactor',
    'Taiga', 'Swamp', 'Hoverpark', 'Critters', 'Share My Blocks', 'Ranked', 'Space',
    'Good Monke Mall', 'Temple', 'Crawlspace', 'Destinations', 'Nucleus', 'Attic',
    'Cave Mines', 'Deep Mines', 'Proto Mines', 'Pyramid', 'A custom map',
    'A private map', 'A modded map', 'A community map', 'The hub', 'The lobby',
    'The spawn', 'A minigame map',
  ],
  map: [
    'Tree', 'Rock', 'Stone', 'Grass', 'Stump', 'Wall', 'Treehouse', 'Picnic table', 'Branch',
    'Leaf', 'Bench', 'Mushroom', 'Sign', 'Crystal', 'Water', 'River', 'Waterfall',
    'Lantern', 'Box', 'Zipline', 'Rope', 'Tunnel', 'Bridge', 'Platform', 'Spawn',
    'Secret', 'Elevator', 'Minecart', 'Crate', 'Pillar', 'Fountain', 'Roof', 'Cave',
    'Cliff', 'Sand', 'Snow', 'Ladder', 'Ramp', 'Slide', 'Ledge', 'Statue', 'Mural',
    'Fence', 'Gate', 'Window', 'Balcony', 'Tower', 'Windmill', 'Water wheel',
    'Campfire', 'Tent', 'Flag', 'Checkpoint', 'Finish line', 'Start line', 'Scoreboard',
    'Button', 'Lever', 'Door', 'Chest', 'Coin', 'Gem', 'Torch', 'Lamp', 'Chair', 'Table',
  ],
  mode: [
    'Tag', 'Infection', 'Huntdown', 'Freeze Tag', 'Ghost Tag', 'Prop Hunt',
    'Super Infection', 'Casual', 'Ranked', 'Monke Ball', 'Paintbrawl', 'Guardian',
    'Ambush', 'Party', 'Custom', 'Minigames', 'Super Casual', 'Hoverboard Racing',
    'Prop Haunt', 'Speedrun', '1v1', 'Hide and seek', 'Soccer', 'Basketball', 'Racing',
    'Obby', 'Parkour', 'Spleef', 'Floor is lava', 'Simon says', 'Musical chairs',
    'Dodgeball', 'Zombie', 'VIP', 'Capture the flag', 'King of the hill',
    'Last man standing', 'Team tag', 'Sword fight', 'Boxing', 'Sumo', 'Trivia',
    'Karaoke', 'Roleplay', 'Chill', 'Warmup', 'Private', 'Public', 'Event', 'Seasonal',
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
    'Knock them off', 'Stay on the platform', 'Find the hidden item',
        'Collect the most', 'Be the last monke', 'Finish the race', 'Hold the point', 'Win the 1v1',
    'Tag the most', 'Survive the longest', 'Reach the goal', 'Score first', 'Score last',
    'Capture the point', 'Defend the point', 'Find the secret', 'Escape the map',
    'Defeat the boss', 'Win the race', 'Finish the course', 'Knock everyone off',
    'Stay on the platform', 'Hold the flag', 'Return the flag', 'Get the highest score',
    'Complete the objective', 'Be the last one',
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
    'Face paint', 'Skin',     'Bucket hat', 'Propeller hat', 'Hockey mask', 'Earring', 'Necklace', 'Bracelet',
    'Ring', 'Belt', 'Suspenders', 'Jacket', 'Hoodie', 'Pants', 'Shorts', 'Socks',
    'Boots', 'Sandals', 'Wig', 'Beard', 'Mustache', 'Monocle', 'Tiara', 'Bandana',
    'Headband',
  ],
  color: [
    'Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Pink', 'Orange', 'Black', 'White',
    'Gold', 'Silver', 'Neon', 'Holographic', 'Rainbow', 'Brown', 'Gray', 'Cyan',
    'Lime', 'Magenta', 'Teal', 'Maroon', 'Navy', 'Turquoise', 'Indigo', 'Violet', 'Peach',
    'Coral', 'Salmon', 'Mint', 'Olive', 'Beige', 'Ivory', 'Charcoal', 'Crimson',
    'Scarlet', 'Amber', 'Emerald', 'Sapphire', 'Lilac', 'Rose gold',
  ],
  material: [
    'Wood', 'Metal', 'Stone', 'Glass', 'Plastic', 'Fabric', 'Paper', 'Rubber',
    'Concrete', 'Clay', 'Ice', 'Crystal', 'Brick', 'Cloth', 'Leather', 'Foam',
    'Cardboard', 'Steel', 'Sand', 'Water', 'Snow', 'Gold', 'Silver', 'Copper', 'Iron',
    'Diamond', 'Ruby', 'Emerald', 'Quartz', 'Marble', 'Granite', 'Obsidian', 'Amber',
    'Pearl', 'Coral', 'Bamboo', 'Cork', 'Wool', 'Silk', 'Denim',
  ],
  vr: [
    'Headset', 'Controller', 'Trigger', 'Grip', 'Thumbstick', 'Button', 'Battery',
    'Charger', 'Cable', 'Boundary', 'Guardian', 'Strap', 'Lens', 'Foam', 'Trackpad',
    'Haptics', 'Passthrough', 'Refresh rate', 'Field of view', 'Tracking',     'Quest', 'Index', 'PSVR2', 'Hand tracking', 'Eye tracking', 'Face tracking',
    'Inside-out tracking', 'Outside-in tracking', 'Base station', 'Lighthouse', 'Camera',
    'Sensor', 'Microphone', 'Speaker', 'Headphone jack', 'USB-C', 'Link cable',
    'Air Link', 'Virtual Desktop', 'SteamVR', 'OpenXR', 'Standalone', 'PCVR',
    'Mixed reality',
  ],
  movement: [
    'Climb', 'Jump', 'Run', 'Slide', 'Swing', 'Wall run', 'Wall jump', 'Wall boost',
    'Fling', 'Launch', 'Rocket', 'Glide', 'Bounce', 'Chain jump', 'Spring jump',
    'Zipline', 'Rope', 'Ladder', 'Boost pad',     'Bunny hop', 'Fall', 'Push', 'Crouch', 'Prone', 'Dive', 'Roll', 'Dash', 'Sprint',
    'Strafe', 'Backflip', 'Frontflip', 'Spin', 'Climb up', 'Climb down', 'Ledge grab',
    'Mantle', 'Vault', 'Zip', 'Grapple', 'Teleport', 'Fly', 'Hover',
  ],
  nature: [
    'Tree', 'Rock', 'Grass', 'Water', 'Flower', 'Mushroom', 'Vine', 'Leaf', 'Branch',
    'Bush', 'Moss', 'Dirt', 'Sand', 'Snow', 'Ice', 'Crystal', 'Log', 'Fern', 'Cactus',
    'Puddle', 'Rose', 'Daisy', 'Tulip', 'Lily',     'Bird', 'Fish', 'Bug', 'Firefly', 'Boulder', 'Pebble', 'Twig', 'Root', 'Pinecone',
    'Acorn', 'Berry', 'Fruit', 'Seed', 'Pollen', 'Nectar', 'Honey', 'Web', 'Nest',
    'Burrow', 'Den', 'Tide', 'Wave', 'Foam', 'Seaweed',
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
    'Wind', 'Drip', 'Echo', 'Footsteps', 'Music', 'Laughter', 'Birds', 'Waterfall',
    'Crickets', 'Silence', 'Hum', 'Creak', 'Bang', 'Tag sound', 'Mic feedback',
    'Screaming', 'Splash', 'Rumble', 'Chime', 'Static', 'Wind chimes', 'Bell', 'Horn',
    'Whistle', 'Drum', 'Guitar', 'Piano', 'Radio', 'TV', 'Fan', 'Air conditioner',
    'Clock', 'Alarm', 'Doorbell', 'Phone', 'Notification', 'Typing', 'Click', 'Pop',
    'Crash', 'Boom',
  ],
  smell: [
    'Pine', 'Rain', 'Mud', 'Smoke', 'Salt', 'Moss', 'Flowers', 'Grass', 'Dirt',
    'Sweat', 'Rubber', 'Plastic', 'Fire', 'Food', 'Candy', 'Popcorn',     'Sea', 'Cave air', 'Fresh air', 'Burning', 'Fresh cut grass', 'Rain on dirt',
    'Wet dog', 'Old wood', 'Paint', 'Gasoline', 'Bleach', 'Soap', 'Shampoo', 'Perfume',
    'Cologne', 'Coffee', 'Tea', 'Chocolate', 'Vanilla', 'Cinnamon', 'Mint', 'Lemon',
    'Orange', 'Bacon', 'Bread', 'Cookies',
  ],
  social: [
    'Wave', 'Jump', 'Climb', 'Chat', 'Emote', 'Trade', 'Dance', 'Run', 'Hide', 'Tag',
    'Kick', 'Mute', 'Report', 'Invite', 'Friend', 'Gift', 'Team', 'Troll', 'Scream',
    'Laugh',     'Build', 'Explore', 'Chill', 'Race', 'Party up', 'Add friend', 'Join', 'Leave',
    'Host', 'Ban', 'Block', 'Share', 'Follow', 'Copy', 'Ignore', 'Help', 'Teach', 'Carry',
    'Queue together', 'Squad up',
  ],
  reason: [
    'They scream', 'They spam', 'They beg', 'They are toxic', 'They have a bad mic',
    'They are young', 'They are annoying', 'They are loud', 'They are rude',
    'They break rules', 'They scam', 'They are a squeaker', 'They cheat', 'They team',
    'They troll', 'They follow you', 'They copy you', 'They ignore you', 'They are eating',
    'They beg for shiny rocks', 'They play music', 'They sing', 'They rap', 'They argue',
    'They rage', 'They cry', 'They cough', 'They breathe heavy', 'They echo',
    'Their fan is loud', 'Their dog barks', 'Their TV is on', 'They talk over you',
    'They swear', 'They insult', 'They spam invites', 'They spam friend requests',
    'They ask for shiny rocks', 'They backseat', 'They fake laugh',
  ],
  place: [
    'The stump', 'Spawn', 'The mall', 'Treehouse', 'The roof', 'Tutorial', 'A zipline',
    'The skybox', 'The beach', 'The caves', 'The arcade', 'The city', 'The canyon',
        'The basement', 'Space', 'The mines', 'The temple', 'The bayou', 'The forest', 'The attic',
    'The rooftop', 'The balcony', 'The tunnel', 'The bridge', 'The platform', 'The hub',
    'The lobby', 'The shop', 'The arcade', 'The stadium', 'The park', 'The maze',
        'The tower', 'The castle', 'The house', 'The cave', 'The waterfall', 'The campfire', 'The lookout',
    'The volcano', 'The glacier', 'The desert', 'The island', 'The treehouse', 'The arena',
  ],
  role: [
    'Squeaker', 'Tryhard', 'Casual', 'Modder', 'Speedrunner', 'Roleplayer', 'Builder',
    'Noob', 'OG', 'Sweat', 'Racer', 'Clipper', 'Streamer', 'YouTuber', 'Host',
    'Moderator', 'Lurker', 'Veteran', 'Newbie', 'Alt', 'Teammate', 'Rival', 'Builder',
    'Explorer', 'Racer', 'Fighter', 'Defender', 'Attacker', 'Healer', 'Support', 'Leader',
    'Follower', 'Teacher', 'Student', 'Trader', 'Collector', 'Decorator', 'Trickster',
    'Camper', 'Rusher', 'Scout', 'Organizer',
  ],
  event: [
    'Halloween event', 'Winter event', 'Anniversary', 'Community event', 'Charity event',
    'Tournament', 'Meetup', 'Giveaway', 'Contest', 'Party', 'Update', 'Double XP',
    'Cosmetics drop', 'Dev stream', 'Fan art contest', 'Race night', 'Clan night',
    'Movie night', 'Hide and seek night', '1v1 tournament', 'Map release', 'Mode release',
    'Cosmetic release', 'Season pass', 'Battle pass', 'Daily challenge', 'Weekly challenge',
    'Community night', 'Dev Q&A', 'Patch stream', 'Art contest', 'Screenshot contest',
    'Build contest', 'Race tournament', 'Tag tournament', 'Hide and seek event',
    'Costume contest', 'Secret Santa', 'Birthday event', 'New year event',
    'Halloween', 'Winter', 'Anniversary', 'Thanksgiving', 'Pride', 'Summer', 'Spring',
  ],
  season: [
    'Halloween', 'Winter', 'Spring', 'Summer', 'Autumn', 'Christmas', 'New Year',
    'Anniversary', 'Valentine\'s', 'Easter', 'Thanksgiving', 'Birthday', 'Spooky season',
    'Holiday',     'Fall', 'Snow', 'Summer event', 'Winter event', 'Spring event', 'Anniversary event',
    'Summer sale', 'Winter sale', 'Spring sale', 'Fall sale', 'Spooky event',
    'Holiday event', 'New year event', 'Valentines event', 'Easter event',
    'Thanksgiving event', 'Birthday event', 'Beach event', 'Snow event', 'Flower event',
    'Harvest event', 'Festival', 'Carnival', 'Oktoberfest', 'Earth day',
    'Halloween event', 'Winterfest', 'Summerfest', 'Springfest', 'Harvest festival',
    'Holiday season', "Valentine's event", 'Easter event', 'Thanksgiving event',
    'Birthday event', "New Year's event", 'Anniversary sale', 'Beach party', 'Snow day',
    'Flower festival',
  ],
  skill: [
    'Practice', 'Patience', 'Timing', 'Consistency', 'Focus', 'Discipline', 'Warmup',
    'Route knowledge', 'Movement', 'Landing', 'Recovery', 'Aim', 'Speed', 'Teamwork',
    'Callouts', 'Sleep', 'Breaks', 'Setting goals',     'Watching clips', 'Reviewing mistakes', 'Reaction time', 'Hand-eye coordination',
    'Spatial awareness', 'Map awareness', 'Game sense', 'Decision making', 'Confidence',
    'Mental reset', 'Warmup routine', 'Stretching', 'Hydration', 'Sleep schedule',
    'Watching replays', 'Taking notes', 'Asking better players', 'Playing ranked',
    'Playing casually', 'Limiting tilt', 'Setting small goals', 'Tracking progress',
  ],
  play: [
    'Explore', 'Build', 'Race', 'Practice', 'Chill', 'Troll', 'Dance', 'Hide', 'Tag',
    'Speedrun', '1v1', 'Trade', 'Take photos', 'Show off', 'Make friends', 'Minigames',
    'Roleplay', 'Spectate', 'Warm up', 'Log off', 'Join a lobby', 'Make a lobby',
    'Invite friends', 'Play with friends', 'Play solo', 'Try a new map',
    'Try a new mode', 'Do a challenge', 'Speedrun a map', 'Build something',
    'Explore a map', 'Watch players', 'Chat', 'Emote', 'Afk', 'Host a lobby',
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
    'Dev stream', 'Discord', 'Playtest', 'Beta',     'Known bug', 'Roadmap', 'Collaboration', 'Bug report', 'Feedback', 'Suggestion',
    'Test build', 'Public test', 'Private test', 'Release', 'Launch', 'Delay',
    'Rollback', 'Server', 'Queue', 'Matchmaking', 'Anti-cheat', 'Report system',
    'Mod tools', 'Map editor', 'Cosmetic shop', 'Currency', 'Daily challenge',
  ],
  body: [
    'Hands', 'Arms', 'Fingers', 'Palms', 'Knuckles', 'Wrists', 'Elbows', 'Shoulders',
    'Fingertips', 'Thumbs', 'Head', 'Legs', 'Feet', 'Toes', 'Eyes', 'Neck', 'Back',
    'Knees', 'Chest', 'Hips', 'Forehead', 'Cheeks', 'Chin', 'Jaw', 'Ears', 'Nose',
    'Mouth', 'Teeth', 'Tongue', 'Throat', 'Spine', 'Ribs', 'Stomach', 'Thighs',
    'Calves', 'Ankles', 'Heels', 'Soles', 'Palms', 'Forearm', 'Upper arm', 'Shin',
    'Belly', 'Lower back', 'Collarbone', 'Shoulder blades', 'Tailbone',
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
    'Hailstorm', 'Thunderstorm', 'Supercell', 'Waterspout', 'Microburst', 'Derecho',
    'Nor easter', 'Cold front', 'Warm front', 'Overcast', 'Showers', 'Sleet storm',
  ],
  cloud: [
    'Cumulus', 'Stratus', 'Cirrus', 'Storm cloud', 'Fog', 'Contrail', 'Nacreous',
    'Fluffy cloud', 'Wispy cloud', 'Dark cloud', 'Rain cloud', 'Cloud', 'Haze',
    'Mist', 'Altocumulus', 'Sunset cloud', 'Thunderhead', 'Overcast', 'Sky', 'Smoke',
    'Cirrostratus', 'Cirrocumulus', 'Stratocumulus', 'Cumulonimbus', 'Nimbostratus',
    'Lenticular', 'Mammatus', 'Wall cloud', 'Shelf cloud', 'Funnel cloud', 'Anvil cloud',
    'Pileus', 'Kelvin-Helmholtz', 'Noctilucent', 'Polar stratospheric', 'Dust cloud',
    'Ash cloud', 'Steam', 'Vapor', 'Spray', 'Fog bank', 'Storm front',
  ],
  water: [
    'Water', 'Lake', 'River', 'Pond', 'Ocean', 'Sea', 'Swamp', 'Fountain', 'Waterfall',
    'Pool', 'Puddle', 'Stream', 'Creek', 'Lagoon', 'Bay', 'Well', 'Drain',
    'Underground lake', 'Flooded tunnel', 'Dock', 'Reservoir', 'Canal', 'Spring',
    'Geyser', 'Marsh', 'Bog', 'Quarry', 'Harbor', 'Reef', 'Tide pool', 'Whirlpool',
    'Rapids', 'Delta', 'Estuary', 'Inlet', 'Cove', 'Gulf', 'Channel', 'Moat', 'Basin',
    'Hot spring', 'Water hole',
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
    'PSVR2', 'Steam Frame', 'Pico', 'WMR', 'Varjo', 'Bigscreen', 'Apple Vision',
    'HTC Vive', 'Oculus', 'Samsung', 'Meta Quest', 'Valve Index', 'Reverb G2', 'Pimax',
    'Quest 1', 'Rift S', 'Vive Pro', 'Vive Cosmos', 'Cosmos Elite', 'Focus 3',
    'Focus Vision', 'Pico 4', 'Pico Neo 3', 'Pico G3', 'PSVR', 'Reverb G1', 'Odyssey',
    'Odyssey+', 'Samsung HMD', 'Oculus Go', 'Gear VR', 'Cardboard', 'Apple Vision Pro',
    'Varjo Aero', 'Varjo XR-3', 'Pimax 5K', 'Pimax 8K', 'Pimax Crystal',
    'Bigscreen Beyond', 'Lynx R1',
  ],
  graphics: [
    'Resolution', 'Shadows', 'Textures', 'Anti-aliasing', 'Render scale', 'Brightness',
    'Effects', 'Refresh rate', 'Field of view', 'FPS', 'Vsync', 'Motion blur', 'Quality',
    'Low', 'Medium', 'High', 'Ultra', 'Gamma', 'Contrast', 'Sharpness', 'Bloom',
    'Ambient occlusion', 'Depth of field', 'Lens flare', 'MSAA', 'FXAA', 'TAA',
    'Supersampling', 'Upscaling', 'DLSS', 'FSR', 'Ray tracing', 'Tessellation',
    'Texture filtering', 'Anisotropic filtering', 'LOD distance', 'Draw distance',
    'Particle quality', 'Water quality', 'Grass quality', 'Shader quality',
    'Post processing',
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
    'Ignore them', 'Whisper', 'Leave them out', 'Make a private lobby', 'Talk over them',
    'Kick them', 'Laugh at them', 'Form a group', 'Stop talking when they join',
    'Make plans without them', 'Hide the lobby', 'Kick them from the party',
    'Ignore their messages', 'Unfriend them', 'Remove them from the group',
    'Start a new lobby', 'Pick teams without them', 'Say the lobby is full',
    'Pretend not to hear them', 'Give short answers', 'Look away', 'Walk off',
    'Make inside jokes', 'Use a group chat', 'Lock the room', 'Put them on mute',
    'Leave when they join', 'Say goodbye early',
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
    'Consistency', 'Positivity', 'Confidence', 'Calm', 'Determination', 'Open-mindedness',
    'Perseverance', 'Self-awareness', 'Growth mindset', 'Motivation', 'Gratitude',
    'Adaptability', 'Optimism', 'Willingness to learn', 'Competitive drive',
    'Sportsmanship', 'Respect', 'Honesty', 'Accountability', 'Creativity',
    'Problem-solving', 'Attention to detail', 'Trust', 'Team spirit',
    'Letting go of mistakes', 'Embracing failure', 'Asking for help', 'Staying present',
    'Enjoying the process', 'Celebrating progress', 'Avoiding tilt', 'Keeping it fun',
    'Believing in yourself', 'Patience with yourself',
  ],
  landing: [
    'Feet first', 'Timing', 'Soft knees', 'Aim', 'Speed', 'Recovery', 'Style',
    'Bend your knees', 'Look down', 'Grab the ledge', 'Land on a slope', 'Roll', 'Crouch',
    'Balance', 'Steady hands', 'Slow down', 'Land flat', 'Avoid the void',
    'Stick the landing', 'Check your height', 'Tuck your legs', 'Spread your arms',
    'Land on a platform', 'Land on a wall', 'Grip the wall', 'Use your hands',
    'Lean forward', 'Lean back', 'Absorb the impact', 'Bounce', 'Slide', 'Stop',
    'Look at the ground', 'Practice', 'Muscle memory', 'Depth perception',
    'Timing the jump', 'Watch your speed', 'Keep calm', 'Commit',
  ],
  bounce: [
    'Trampoline', 'Mushroom', 'Pillow', 'Balloon', 'Spring', 'Cushion', 'Bounce pad',
    'Ball', 'Jelly', 'Rubber', 'Bed', 'Sofa', 'Cloud', 'Bouncy castle', 'Net', 'Mattress',
    'Waterbed', 'Beach ball', 'Yoga ball', 'Pogo stick', 'Basketball', 'Soccer ball',
    'Tennis ball', 'Volleyball', 'Bouncy ball', 'Rubber band', 'Inner tube',
    'Pool noodle', 'Foam mat', 'Air mattress', 'Hoverboard', 'Pogo', 'Slime', 'Gel',
    'Ball pit', 'Inflatable', 'Bubble wrap', 'Jello', 'Marshmallow', 'Sponge',
  ],
  post: [
    'It flopped', 'It does bad', 'It leaked a map', 'It was wrong', 'It started drama',
    'It broke a rule', 'You changed your mind', 'It was cringe', 'Someone asked',
    'It was spam', 'It got hate', 'It was off-topic', 'It was a repost', 'Too many comments',
    'It was NSFW', 'It got reported', 'It was outdated', 'It got ratioed', 'It doxxed someone',
    'You quit', 'It was a joke', 'It was fake', 'It was misleading', 'It was rude',
    'It was a leak', 'It was stolen', 'It was low quality', 'It had bad timing',
    'It was a duplicate', 'It was too long', 'It was too short', 'It had bad grammar',
    'It was a rant', 'It was drama bait', 'It was harassment', 'It was a scam',
    'It was advertising', 'It was political', 'It was irrelevant', 'It was embarrassing',
    'It was a mistake',
  ],
  melt: [
    'Ice', 'Snow', 'Butter', 'Candle', 'Chocolate', 'Metal', 'Plastic', 'Cheese', 'Wax',
    'Glass', 'Sugar', 'Crayon', 'Glue', 'Soap', 'Ice cream', 'Popsicle', 'Slime', 'Rubber',
    'Foam', 'Cloud', 'Jelly', 'Gummy', 'Marshmallow', 'Candy', 'Caramel', 'Honey',
    'Syrup', 'Taffy', 'Gum', 'Chocolate bar', 'Ice cube', 'Snowman', 'Frost', 'Hail',
    'Lead', 'Tin', 'Aluminum', 'Copper', 'Gold', 'Silver', 'Iron', 'Slush',
  ],
  controller: [
    'Quest 3 controller', 'Quest 2 controller', 'Index controller', 'PSVR2 Sense',
    'Pico controller', 'Knuckles', 'WMR controller', 'Touch controller', 'Vive wand',
    'Pro controller', 'Gamepad', 'Thumbstick', 'Trigger', 'Grip', 'Button', 'Joystick',
    'Trackpad', 'Battery', 'Strap', 'Sensor', 'Oculus Touch', 'Vive controller',
    'Index Knuckles', 'PS Move', 'PSVR controller', 'Quest controller',
    'Rift controller', 'Steam Controller', 'Xbox controller', 'PlayStation controller',
    'Switch controller', 'Joy-Con', 'Switch Pro Controller', 'GameCube controller',
    'Arcade stick', 'Racing wheel', 'Flight stick', 'VR gloves', 'Hand tracking',
    'Finger tracking',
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
    'Stream', 'Waterfall', 'Crickets', 'Frogs', 'Owls', 'Insects', 'Bees', 'River', 'Drip',
    'Splash', 'Rustle', 'Howl', 'Echo', 'Rumble', 'Geyser', 'Snow crunch', 'Ice crack',
    'Fire', 'Campfire', 'Pebbles', 'Sand', 'Grass', 'Wood creak', 'Bubbles', 'Hail',
    'Storm', 'Wind gust', 'Birdsong', 'Wolf howl', 'Cricket chirp', 'Rain on leaves',
  ],
  naturalSmell: [
    'Pine', 'Rain', 'Flower', 'Mud', 'Smoke', 'Salt', 'Moss', 'Grass', 'Dirt', 'Fresh air',
    'Sea', 'Cave air', 'Old wood', 'Leaves', 'Bark', 'Honey', 'Fruit', 'Mint',
    'Lavender', 'Rose', 'Soil', 'Compost', 'Pond', 'Lake', 'Ocean', 'Campfire', 'Bonfire',
    'Snow', 'Frost', 'Rain on dirt', 'Cut grass', 'Hay', 'Straw', 'Cedar', 'Sap',
    'Pine needles', 'Wildflowers', 'Clover', 'Earth', 'Mushroom',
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
    'Gold', 'Iron', 'Copper', 'Silver', 'Coal', 'Salt', 'Mica', 'Quartz', 'Diamond',
    'Ruby', 'Emerald', 'Sapphire', 'Granite', 'Marble', 'Obsidian', 'Amber', 'Pearl',
    'Coral', 'Sulfur', 'Gypsum', 'Feldspar', 'Calcite', 'Pyrite', 'Magnetite',
    'Graphite', 'Talc', 'Bauxite', 'Nickel', 'Zinc', 'Lead', 'Tin', 'Platinum',
    'Uranium', 'Opal', 'Jade', 'Onyx', 'Topaz', 'Garnet', 'Turquoise', 'Lapis',
  ],
  landmark: [
    'Waterfall', 'Mountain', 'Cave', 'Canyon', 'Beach', 'River', 'Cliff', 'Giant tree',
    'Volcano', 'Glacier', 'Lake', 'Ocean', 'Valley', 'Hill', 'Peak', 'Ridge', 'Forest',
    'Swamp', 'Desert', 'Island', 'Gorge', 'Plateau', 'Dune', 'Reef', 'Lagoon', 'Geyser',
    'Hot spring', 'Boulder', 'Arch', 'Crater', 'Basin', 'Delta', 'Estuary', 'Fjord', 'Cove',
    'Bay', 'Peninsula', 'Spring', 'Meadow', 'Woods', 'Jungle', 'Tundra', 'Mesa', 'Butte',
    'Atoll', 'Oasis', 'Iceberg', 'Stalactite', 'Stalagmite', 'Sinkhole',
  ],
  manmade: [
    'Plank', 'Wall', 'Sign', 'Bench', 'Treehouse', 'Rope', 'Zipline', 'Fence', 'Bridge',
    'Ladder', 'Platform', 'Stairs', 'Ramp', 'Rail', 'Pipe', 'Tower', 'Lamp', 'Lantern',
    'Crate', 'Box', 'Barrel', 'Door', 'Window', 'Roof', 'Pillar', 'Statue', 'Fountain',
    'Campfire', 'Tent', 'Flag', 'Banner', 'Path', 'Road', 'Tunnel', 'Elevator', 'Minecart',
    'Chair', 'Table', 'Gate', 'Arch', 'Well', 'Shed', 'Cabin', 'Deck', 'Fence post',
    'Signpost', 'Trash can', 'Torch', 'Cable', 'Lamp post',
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
    'Shield', 'Helmet', 'Armor', 'Coin', 'Key', 'Padlock', 'Spring', 'Turbine', 'Nail',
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
    'Latency', 'Graphics', 'Hand tracking', 'Field of view', 'Head tracking', 'Refresh rate',
    'Pixels', 'Screen door effect', 'Aspect ratio', 'Camera', 'Crosshair', 'Cursor', 'Menu',
    'HUD', 'Chat', 'Button prompts', 'Text size', 'Brightness', 'Color', 'Depth',
    'Immersion', 'Comfort', 'Turning', 'Movement', 'Height', 'Shaders', 'Lighting',
    'Draw distance', 'Anti-aliasing', 'VSync', 'Monitor', 'Keyboard',
  ],
  light: [
    'Lantern', 'Neon', 'Crystal', 'Fire', 'Reactor', 'Glowstick', 'Laser', 'Lamp', 'Torch',
    'Candle', 'Campfire', 'Spotlight', 'Beacon', 'Glow mushroom', 'Firefly', 'Star', 'Moon',
    'Sun', 'Screen', 'Portal', 'Lava', 'Spark', 'Flashlight', 'Streetlight', 'String lights',
    'Glowing sign', 'Glowing eyes', 'Hologram', 'Beam', 'Glow trail', 'Lantern post',
    'Fire pit', 'Light shaft', 'Glow orb', 'Glowing crystal', 'Neon sign', 'Torch flame',
    'Campfire ember', 'Glow stick', 'Light beam',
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
    'Safe door', 'Stone pillar', 'Iron gate', 'Concrete slab', 'Minecart cart', 'Reactor block',
    'Tunnel support', 'Steel beam', 'Rock pile', 'Water tank', 'Metal crate', 'Stone bench',
    'Lava rock', 'Rubble pile', 'Concrete pipe', 'Giant cog',
  ],
  sink: [
    'Rock', 'Metal', 'Minecart', 'Statue', 'Coin', 'Crate', 'Treasure', 'Anvil', 'Anchor',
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
    'Run away', 'Climb', 'Safe zone', 'Timer', 'Respawn', 'No spawn camping',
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
    'A trail', 'Team size', 'Friendly fire', 'Spawn point', 'Respawn time',
    'Round length', 'Max players', 'Privacy', 'Invite only', 'Difficulty', 'Bots',
    'Spectators', 'Map rotation', 'Start countdown', 'End condition', 'Gadgets',
    'Allowed cosmetics', 'Gravity', 'Speed', 'Jump height', 'Warmup', 'Lives',
    'Host power', 'Kick power', 'The queue', 'Mode rotation', 'The lobby name',
    'The player limit',
  ],
  update: [
    'A new map', 'A new mode', 'A new cosmetic', 'A gadget', 'A feature', 'An event',
    'A badge', 'Patch notes', 'A hotfix', 'A bug fix', 'A balance change', 'A season',
    'A rework', 'A spawn change', 'A UI change', 'A shop item', 'A trail', 'An emote',
    'Photo mode', 'A leaderboard', 'Trading', 'A new lobby', 'Crossplay',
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
  platform: [
    'Crossplay', 'Cloud save', 'Achievements', 'Friends list', 'Party', 'Voice chat',
    'An invite code', 'Private lobby', 'Matchmaking', 'Reporting', 'Muting',
    'Blocking', 'Leaderboard', 'Store', 'Code redemption', 'Trading', 'Photo mode',
    'Server regions', 'Ping display', 'Account linking', 'Moderation', 'Player count',
    'Friend requests', 'Block list', 'Text chat', 'Push to talk', 'Spectator mode',
    'Replays', 'Cloud sync', 'Anti-cheat', 'Age gate', 'Privacy settings',
    'Language options', 'Control remapping', 'Tutorial', 'Practice mode',
    'Ranked queue', 'Custom lobby', 'Cross-platform', 'Season progress',
    'Friends-only lobbies', 'Reporting a player',
  ],
  stats: [
    'Score', 'Rank', 'Time', 'Name', 'Streak', 'Best', 'Team', 'Points', 'Place',
    'Map', 'Mode', 'Round', 'Tags', 'Lives', 'Time left', 'Wins', 'Losses', 'Ping',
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
    'Hand tracking', 'Microphone permission', 'Notifications', 'Data sharing',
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
  // The last resort pool. These have to be believable answers to almost any
  // "name something" question about the game, so it holds game nouns and
  // settings rather than scenery: an update can add a map or a badge, a lobby
  // can change its timer or its host, and neither answer sounds like filler.
  generic: [
    'A new map', 'A new mode', 'A new cosmetic', 'A badge', 'An event', 'An update',
    'A patch', 'A bug fix', 'A gadget', 'A trail', 'A friend', 'A lobby', 'A team',
    'A queue', 'A rank', 'A server', 'Chat', 'Voice chat', 'Music', 'An emote',
    'A shop', 'A bundle', 'Trading', 'Reporting', 'Moderation', 'A season',
    'A spawn point', 'The host', 'The timer', 'The rules', 'The score', 'A map rotation',
    'The player count', 'The leaderboard', 'The mic', 'A join code', 'The mode',
    'The map', 'The price', 'A friend request', 'A challenge', 'A reward',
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
  mode: ['queue', 'rule'],
  map: ['place', 'nature'],
  mapName: ['map'],
  play: ['social'],
  skill: ['mindset'],
  social: ['reason', 'play'],
  dev: ['graphics'],
  vr: ['controller', 'headset'],
  movement: ['property', 'body'],
  cosmetic: ['color', 'material'],
  nature: ['map', 'weather'],
  sky: ['weather', 'nature'],
  property: ['material'],
  material: ['property'],
  color: ['cosmetic'],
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

// Topics whose curated answers overlap several pools equally, so the heuristic
// used to guess wrong. Pin those by id instead of tuning the guess.
const POOL_BY_PROMPT: Record<string, string> = {
  word: 'word',
  mod: 'mod',
  argue: 'social',
  annoy: 'social',
  'x-com-143': 'reason',
  'x-skill-044': 'skill',
  'x-dev-030': 'loading',
  dev: 'devPeople',
  username: 'username',
  make: 'make',
  compliment: 'compliment',
  'getcosmetic': 'shop',
  'x-dev-017': 'shop',
  'x-dev-018': 'shop',
  'x-dev-027': 'platform',
  'x-dev-026': 'privacy',
  'x-play-141': 'stats',
  'private': 'lobbySetting',
  'x-play-135': 'creator',
  'x-play-157': 'lobbySetting',
  'x-play-159': 'lobbySetting',
  'changed': 'update',
  'removed': 'update',
  'tease': 'update',
  'x-dev-005': 'update',
  'x-dev-055': 'update',
  'x-dev-019': 'free',
  'x-play-160': 'update',
  'x-play-161': 'update',
  'x-move-106': 'skill',
  'x-map-019': 'map',
};

// Topic pools exist to answer one narrow question well, so they must never win
// the overlap guess for an unrelated prompt. Only the pinned prompts above and
// the topic pools' own entries reach them.
const TOPIC_POOLS = new Set([
  'lobbySetting', 'update', 'shop', 'platform', 'stats', 'make', 'compliment',
  'privacy', 'devPeople', 'free', 'username', 'mod', 'loading', 'creator',
]);

function pickPoolName(prompt: Prompt): string {
  const pinned = POOL_BY_PROMPT[prompt.id];
  if (pinned) return pinned;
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
  if (bestScore >= 2) {
    for (const [pattern, pool] of KEYWORDS) {
      if (pattern.test(prompt.text) && overlapCount(prompt, pool) === bestScore) return pool;
    }
    return best;
  }

  const text = prompt.text.toLowerCase();
  for (const [pattern, name] of KEYWORDS) {
    if (pattern.test(text)) return name;
  }
  return DEFAULT_POOL[prompt.category]!;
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
  const fill = (pool: string[]) => {
    for (const label of pool) {
      if (labels.length >= needed) return;
      add(label);
    }
  };

  const chosen = pickPoolName(prompt);
  fill(POOLS[chosen]!);
  for (const related of RELATED[chosen] ?? []) fill(POOLS[related]!);
  fill(POOLS[DEFAULT_POOL[prompt.category]]!);
  fill(POOLS.generic!);

  const tiers = extraTiers(prompt);
  return labels.map((label, index) => ({ label, tier: tierAt(index, labels.length, tiers) }));
}

export function commonAnswerLabels(prompt: Prompt): string[] {
  return commonAnswerEntries(prompt).map((entry) => entry.label);
}

type CommonIndex = { entries: CommonEntry[]; lookup: Map<string, number> };
const commonIndexCache = new WeakMap<Prompt, CommonIndex>();

function commonIndex(prompt: Prompt): CommonIndex {
  const cached = commonIndexCache.get(prompt);
  if (cached) return cached;
  const entries = commonAnswerEntries(prompt);
  const lookup = new Map<string, number>();
  entries.forEach((entry, index) => {
    for (const form of formsOf(entry.label)) if (!lookup.has(form)) lookup.set(form, index);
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
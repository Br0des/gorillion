import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('play');

export const play: Prompt[] = [
  p('playground', 'Name a real-world game players bring into Gorilla Tag.', [
    a('Tag', 'moss'),
    a('Hide and seek', 'lobby'),
    a('Races', 'lobby', 'racing'),
    a('Lava', 'rare', 'the floor is lava'),
    a('Simon says', 'rare'),
    a('Follow the leader', 'deepcut'),
    a('Cops and robbers', 'gorillion'),
  ]),

  p('gamerule', 'Name a rule in a player-made game.', [
    a('No running', 'moss'),
    a('Stay on the floor', 'lobby'),
    a('Count to ten', 'lobby'),
    a('No grabbing', 'rare'),
    a('No hiding', 'rare'),
    a('One hand', 'deepcut'),
    a('Base is safe', 'gorillion'),
  ]),

  p('raceneed', 'Name something you need for a race in Gorilla Tag.', [
    a('A start', 'moss', 'start line'),
    a('A finish', 'lobby', 'finish line'),
    a('A route', 'lobby'),
    a('A timer', 'rare'),
    a('Players', 'rare'),
    a('A referee', 'deepcut'),
    a('A track', 'gorillion'),
  ]),

  p('cheat', 'Name a way to cheat in a player-made Gorilla Tag game.', [
    a('A shortcut', 'moss'),
    a('Hiding', 'lobby'),
    a('Mods', 'lobby'),
    a('Teaming', 'rare'),
    a('Glitching', 'rare'),
    a('Spying', 'deepcut'),
    a('Breaking the rules', 'gorillion'),
  ]),

  p('teamsgame', 'Name a game with teams in Gorilla Tag.', [
    a('2v2', 'moss'),
    a('Cops and robbers', 'lobby'),
    a('Paintbrawl', 'lobby', 'paint brawl'),
    a('Guardian', 'rare'),
    a('Team tag', 'rare'),
    a('Capture the Flag', 'deepcut', 'capture the flag'),
    a('Doubles', 'gorillion'),
  ]),

  p('stumpgame', 'Name a game players play at the stump.', [
    a('Tag', 'moss'),
    a('Hide and seek', 'lobby'),
    a('Races', 'lobby'),
    a('1v1', 'rare'),
    a('Simon says', 'rare'),
    a('Follow the leader', 'deepcut'),
    a('Lava', 'gorillion', 'the floor is lava'),
  ]),

  p('leader', 'Name a game that needs a leader in Gorilla Tag.', [
    a('Simon says', 'moss'),
    a('Follow the leader', 'lobby'),
    a('Tag', 'lobby'),
    a('Races', 'rare'),
    a('Cops and robbers', 'rare'),
    a('Hide and seek', 'deepcut'),
    a('Zombies', 'gorillion'),
  ]),

  p('hiding', 'Name a game that needs hiding in Gorilla Tag.', [
    a('Hide and seek', 'moss'),
    a('Cops and robbers', 'lobby'),
    a('Hunt', 'lobby'),
    a('Prop hunt', 'rare', 'prop hunt'),
    a('Sardines', 'rare'),
    a('Manhunt', 'deepcut'),
    a('Zombies', 'gorillion'),
  ]),

  p('speedgame', 'Name a game that needs speed in Gorilla Tag.', [
    a('Races', 'moss', 'race'),
    a('Tag', 'lobby'),
    a('Manhunt', 'lobby'),
    a('Zombies', 'rare'),
    a('Chicken', 'rare'),
    a('Obstacle course', 'deepcut'),
    a('Speedrun', 'gorillion'),
  ]),

  p('balancegame', 'Name a game that needs balance in Gorilla Tag.', [
    a('Floor is lava', 'moss', 'the floor is lava'),
    a('Obstacle course', 'lobby'),
    a('Zipline', 'lobby'),
    a('Ledge walk', 'rare'),
    a('Tightrope', 'rare'),
    a('Balance beam', 'deepcut'),
    a('Hot lava', 'gorillion'),
  ]),

  p('twoplayer', 'Name a game for two players in Gorilla Tag.', [
    a('1v1', 'moss'),
    a('Tag', 'lobby'),
    a('Monkey in the middle', 'lobby'),
    a('Race', 'rare'),
    a('Simon says', 'rare'),
    a('Follow the leader', 'deepcut'),
    a('Hide and seek', 'gorillion'),
  ]),

  p('manyplayers', 'Name a game that needs a lot of players in Gorilla Tag.', [
    a('Hide and seek', 'moss'),
    a('Zombies', 'lobby'),
    a('Monkey in the middle', 'lobby'),
    a('Tag', 'rare'),
    a('Cops and robbers', 'rare'),
    a('Simon says', 'deepcut'),
    a('Capture the Flag', 'gorillion', 'capture the flag'),
  ]),

  p('fair', 'Name a way to make a player game fair in Gorilla Tag.', [
    a('Rules', 'moss'),
    a('Teams', 'lobby'),
    a('A countdown', 'lobby'),
    a('A referee', 'rare'),
    a('A timer', 'rare'),
    a('Boundaries', 'deepcut'),
    a('Taking turns', 'gorillion', 'turns'),
  ]),

  p('alonegame', 'Name a game you can play alone in Gorilla Tag.', [
    a('Obstacle course', 'moss'),
    a('Speedrun', 'lobby'),
    a('Practice', 'lobby'),
    a('Time trial', 'rare'),
    a('Trick', 'rare'),
    a('Route', 'deepcut'),
    a('Climb', 'gorillion'),
  ]),

  p('wholemap', 'Name a game that uses the whole Gorilla Tag map.', [
    a('Hide and seek', 'moss'),
    a('Races', 'lobby', 'race'),
    a('Zombies', 'lobby'),
    a('Manhunt', 'rare'),
    a('Cops and robbers', 'rare'),
    a('Capture the Flag', 'deepcut', 'capture the flag'),
    a('Tag', 'gorillion'),
  ]),
];

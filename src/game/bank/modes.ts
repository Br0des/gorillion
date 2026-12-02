import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('modes');

export const modes: Prompt[] = [
  p('infectionrule', 'Name a rule in Infection.', [
    a('Tag', 'moss'),
    a('Infect', 'lobby', 'infect others'),
    a('Avoid the infected', 'lobby'),
    a('Survive', 'rare'),
    a('Run', 'rare'),
    a('Hide', 'deepcut'),
    a('Last one standing', 'gorillion'),
  ]),

  p('huntrules', 'Name a rule in Hunt.', [
    a('Hide', 'moss'),
    a('Seek', 'lobby'),
    a('Find', 'lobby'),
    a('Count', 'rare'),
    a('Survive', 'rare'),
    a('Run', 'deepcut'),
    a('Ambush', 'gorillion'),
  ]),

  p('win', 'Name a way to win a mode.', [
    a('Tag everyone', 'moss'),
    a('Survive', 'lobby'),
    a('Score', 'lobby'),
    a('Capture', 'rare'),
    a('Finish', 'rare'),
    a('Be the last one standing', 'deepcut', 'last one standing'),
    a('Most points', 'gorillion'),
  ]),

  p('queue', 'Name a Gorilla Tag queue.', [
    a('Casual', 'moss'),
    a('Competitive', 'lobby'),
    a('Minigames', 'lobby', 'minigame'),
    a('Ranked', 'rare'),
    a('Private', 'rare'),
    a('A friend’s lobby', 'deepcut', "a friend's lobby"),
    a('All of them', 'gorillion'),
  ]),

  p('addedmode', 'Name a mode or queue added after launch.', [
    a('Hunt', 'moss'),
    a('Paintbrawl', 'lobby', 'paint brawl'),
    a('Guardian', 'lobby'),
    a('Competitive', 'rare'),
    a('Ranked', 'rare'),
    a('Super Infection', 'lobby', 'superinfection'),
    a('Prop Haunt', 'rare', 'prophaunt'),
    a('Hoverboard Racing', 'rare'),
    a('Monke Ball', 'rare', 'monkey ball'),
    a('Custom', 'rare'),
    a('Freeze Tag', 'deepcut', 'freeze tag'),
    a('Prop Hunt', 'gorillion', 'prop hunt'),
  ]),

  p('modegoal', 'Name a way to lose a round in Gorilla Tag.', [
    a('Get tagged', 'moss'),
    a('Get infected', 'lobby'),
    a('Run out of time', 'lobby'),
    a('Fall', 'rare'),
    a('Miss the goal', 'rare'),
    a('Get eliminated', 'deepcut'),
    a('Disconnect', 'gorillion', 'lose connection'),
  ]),

  p('timer', 'Name a mode with a timer.', [
    a('Hunt', 'moss'),
    a('Paintbrawl', 'lobby', 'paint brawl'),
    a('Infection', 'lobby'),
    a('Race', 'rare'),
    a('Hide and seek', 'rare'),
    a('Guardian', 'deepcut'),
    a('Freeze Tag', 'deepcut', 'freeze tag'),
    a('Minigames', 'gorillion', 'minigame'),
  ]),

  p('private', 'Name something you can change in a private lobby.', [
    a('Mode', 'moss'),
    a('Map', 'lobby'),
    a('Players', 'lobby', 'player count'),
    a('Mic', 'rare', 'microphone'),
    a('Time', 'rare'),
    a('Region', 'deepcut'),
    a('A join code', 'gorillion', 'code'),
  ]),

  p('chase', 'Name a mode where you chase someone.', [
    a('Infection', 'moss'),
    a('Tag', 'lobby'),
    a('Hunt', 'lobby'),
    a('Zombies', 'rare'),
    a('Cops and robbers', 'rare'),
    a('1v1', 'deepcut'),
    a('Freeze Tag', 'gorillion', 'freeze tag'),
  ]),

  p('scary', 'Name a mode that can be scary.', [
    a('Hunt', 'moss'),
    a('Infection', 'lobby'),
    a('Zombies', 'lobby'),
    a('Cops and robbers', 'rare'),
    a('Hide and seek', 'rare'),
    a('Manhunt', 'deepcut'),
    a('Prop Hunt', 'gorillion', 'prop hunt'),
  ]),
];

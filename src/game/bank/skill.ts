import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('skill');

export const skill: Prompt[] = [
  p('takeskill', 'Name something that takes skill in Gorilla Tag.', [
    a('Wall running', 'moss', 'wallrun'),
    a('Climbing', 'lobby'),
    a('Speedrunning', 'lobby'),
    a('Racing', 'rare'),
    a('Aiming', 'rare'),
    a('Timing', 'deepcut'),
    a('Movement', 'gorillion'),
  ]),

  p('hardmap', 'Name a map that is hard.', [
    a('Canyon', 'moss'),
    a('Mines', 'lobby'),
    a('Monke Blocks', 'lobby'),
    a('Basement', 'rare'),
    a('Bayou', 'rare'),
    a('Metropolis', 'deepcut'),
    a('Caves', 'gorillion', 'cave'),
  ]),

  p('easymap', 'Name a map that is easy.', [
    a('Forest', 'moss'),
    a('Beach', 'lobby'),
    a('City', 'lobby'),
    a('Clouds', 'rare'),
    a('Basement', 'rare'),
    a('Arcade', 'deepcut'),
    a('Mall', 'gorillion', 'good monke mall'),
  ]),

  p('showoff', 'Name a way players show off.', [
    a('A trick', 'moss', 'trick'),
    a('A speedrun', 'lobby', 'speedrun'),
    a('A race win', 'lobby'),
    a('A clip', 'rare'),
    a('A wall run', 'rare', 'wallrun'),
    a('A launch', 'deepcut'),
    a('A dance', 'gorillion'),
  ]),

  p('practice', 'Name a way to warm up for Gorilla Tag.', [
    a('Stretch', 'moss'),
    a('Play casually', 'lobby', 'play casual'),
    a('Run a route', 'lobby'),
    a('Jump around', 'rare'),
    a('Climb a tree', 'rare'),
    a('Do a trick', 'deepcut'),
    a('A private lobby', 'gorillion', 'private lobby'),
  ]),

  p('timing', 'Name something that takes good timing in Gorilla Tag.', [
    a('A jump', 'moss', 'jump'),
    a('A grab', 'lobby', 'grab'),
    a('A zipline', 'lobby', 'zip'),
    a('A tag', 'rare', 'tag'),
    a('A swing', 'rare'),
    a('A launch', 'deepcut'),
    a('A release', 'gorillion'),
  ]),

  p('patience', 'Name something that takes patience in Gorilla Tag.', [
    a('Climbing', 'moss'),
    a('Hiding', 'lobby'),
    a('Waiting', 'lobby'),
    a('Queuing', 'rare', 'queue'),
    a('Practicing', 'rare'),
    a('Watching', 'deepcut'),
    a('Grinding', 'gorillion'),
  ]),

  p('teamwork', 'Name something that takes teamwork in Gorilla Tag.', [
    a('Paintbrawl', 'moss', 'paint brawl'),
    a('Tag', 'lobby'),
    a('Hide and seek', 'lobby'),
    a('Capture the Flag', 'rare', 'capture the flag'),
    a('Guardian', 'rare'),
    a('Zombies', 'deepcut'),
    a('Cops and robbers', 'gorillion'),
  ]),

  p('raceloss', 'Name a way to lose a race.', [
    a('A bad start', 'moss'),
    a('A fall', 'lobby'),
    a('A missed jump', 'lobby'),
    a('A wrong turn', 'rare'),
    a('A slow route', 'rare'),
    a('A crash', 'deepcut'),
    a('A shortcut that backfired', 'gorillion', 'a bad shortcut'),
  ]),

  p('balance', 'Name something you can balance on in Gorilla Tag.', [
    a('A ledge', 'moss'),
    a('A beam', 'lobby'),
    a('A rail', 'lobby'),
    a('A rope', 'rare'),
    a('A platform', 'rare'),
    a('A wall', 'deepcut'),
    a('A branch', 'gorillion'),
  ]),

  p('memory', 'Name something players memorize.', [
    a('A map layout', 'moss', 'map layout'),
    a('Routes', 'lobby'),
    a('Cosmetics', 'lobby'),
    a('Names', 'rare'),
    a('Spawns', 'rare'),
    a('Shortcuts', 'deepcut'),
    a('Modes', 'gorillion'),
  ]),

  p('improve', 'Name a bad habit new players have.', [
    a('Grabbing everything', 'moss'),
    a('Running into walls', 'lobby'),
    a('Looking down', 'lobby'),
    a('Skipping the tutorial', 'rare'),
    a('Not looking where they jump', 'rare'),
    a('Not warming up', 'deepcut'),
    a('Rage quitting', 'gorillion'),
  ]),

  p('master', 'Name a sign someone is very good at Gorilla Tag.', [
    a('They never fall', 'moss'),
    a('They know the map', 'lobby'),
    a('They hit every jump', 'lobby'),
    a('They are fast', 'rare'),
    a('They help new players', 'rare'),
    a('They never miss a grab', 'deepcut'),
    a('They invented a trick', 'gorillion'),
  ]),

  p('firstskill', 'Name the first skill a new player learns.', [
    a('Walking', 'moss'),
    a('Looking around', 'lobby', 'looking'),
    a('Grabbing', 'lobby'),
    a('Jumping', 'rare'),
    a('Climbing', 'rare'),
    a('Landing', 'deepcut'),
    a('Swinging', 'gorillion'),
  ]),

  p('clutch', 'Name a moment that takes nerve.', [
    a('The last jump', 'moss'),
    a('The last tag', 'lobby'),
    a('The last second', 'lobby'),
    a('The final grab', 'rare'),
    a('The final race', 'rare'),
    a('The final dodge', 'deepcut'),
    a('The final climb', 'gorillion'),
  ]),
];

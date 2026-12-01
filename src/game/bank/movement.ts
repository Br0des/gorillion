import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('movement');

export const movement: Prompt[] = [
  p('speed', 'Name a way to gain speed in Gorilla Tag.', [
    a('Wall run', 'moss', 'wallrun'),
    a('Slide', 'moss'),
    a('Jump', 'lobby'),
    a('Swing', 'lobby'),
    a('Launch', 'rare'),
    a('Bounce', 'rare'),
    a('Fling', 'deepcut'),
    a('Rocket', 'deepcut'),
    a('Wall boost', 'deepcut', 'boost'),
    a('Chain jump', 'gorillion'),
  ]),

  p('height', 'Name something you can get to the top of in Gorilla Tag.', [
    a('Tree', 'moss'),
    a('Stump', 'moss'),
    a('Mountain', 'lobby'),
    a('Building', 'lobby'),
    a('Roof', 'rare'),
    a('Cliff', 'rare'),
    a('Treehouse', 'deepcut'),
    a('Monke Blocks', 'deepcut', 'monke block'),
    a('The highest branch', 'gorillion', 'top branch'),
  ]),

  p('wall', 'Name a trick you can do on a wall in Gorilla Tag.', [
    a('Wall run', 'moss', 'wallrun'),
    a('Wall jump', 'lobby'),
    a('Wall climb', 'lobby'),
    a('Wall boost', 'rare'),
    a('Wall slide', 'rare'),
    a('Wall bounce', 'deepcut'),
    a('Wall chain', 'gorillion'),
  ]),

  p('land', 'Name a place you can land in Gorilla Tag.', [
    a('Ground', 'moss'),
    a('Rock', 'moss'),
    a('Ledge', 'lobby'),
    a('Platform', 'lobby'),
    a('Roof', 'rare'),
    a('Water', 'rare'),
    a('Another player', 'deepcut', 'a player', 'player'),
    a('The void', 'gorillion'),
  ]),

  p('climbwall', 'Name something you can climb that is not a wall in Gorilla Tag.', [
    a('Tree', 'moss'),
    a('Rock', 'lobby'),
    a('Cliff', 'lobby'),
    a('Stump', 'rare'),
    a('Rope', 'rare'),
    a('Building', 'deepcut'),
    a('Another player', 'deepcut', 'a player', 'player'),
    a('A tower', 'gorillion'),
  ]),

  p('button', 'Name a button you press while playing Gorilla Tag in VR.', [
    a('Trigger', 'moss'),
    a('Grip', 'moss'),
    a('A', 'lobby'),
    a('B', 'lobby'),
    a('Thumbstick', 'rare'),
    a('Menu', 'rare'),
    a('Power', 'deepcut'),
    a('Reset', 'gorillion'),
  ]),

  p('hand', 'Name something you do with your hands in Gorilla Tag.', [
    a('Climb', 'moss'),
    a('Grab', 'moss'),
    a('Push', 'lobby'),
    a('Slap', 'lobby'),
    a('Wave', 'rare'),
    a('Point', 'rare'),
    a('Swing', 'deepcut'),
    a('Let go', 'gorillion'),
  ]),

  p('fall', 'Name something that makes you fall in Gorilla Tag.', [
    a('Gravity', 'moss'),
    a('A missed grab', 'lobby', 'missing a grab'),
    a('Lag', 'lobby'),
    a('A push', 'rare'),
    a('A slap', 'rare'),
    a('A bad jump', 'deepcut'),
    a('A broken grip', 'deepcut', 'controller drift'),
    a('Another player', 'gorillion', 'a player', 'player'),
  ]),

  p('route', 'Name something players use to get around a Gorilla Tag map fast.', [
    a('Zipline', 'moss'),
    a('Rope', 'lobby'),
    a('Wall run', 'lobby', 'wallrun'),
    a('Launch', 'rare'),
    a('Shortcut', 'rare'),
    a('Tunnel', 'deepcut'),
    a('Air current', 'deepcut'),
    a('A wall boost', 'gorillion'),
  ]),

  p('trick', 'Name a trick players show off in Gorilla Tag.', [
    a('Wall run', 'moss', 'wallrun'),
    a('Fling', 'lobby'),
    a('Launch', 'lobby'),
    a('Rocket', 'rare'),
    a('Chain jump', 'rare'),
    a('Wall boost', 'deepcut'),
    a('Glide', 'deepcut'),
    a('A no-grab climb', 'gorillion'),
  ]),

  p('grab', 'Name something you can grab in Gorilla Tag.', [
    a('Rope', 'moss'),
    a('Wall', 'moss'),
    a('Zipline', 'lobby'),
    a('Branch', 'lobby'),
    a('Rock', 'lobby'),
    a('Ledge', 'rare'),
    a('Vine', 'deepcut'),
    a("A friend's hand", 'gorillion', 'a friend', 'another monke'),
  ]),

  p('slow', 'Name something that slows you down in Gorilla Tag.', [
    a('A wall', 'moss'),
    a('The ground', 'lobby'),
    a('Grabbing', 'lobby'),
    a('Falling', 'rare'),
    a('Lag', 'rare'),
    a('Water', 'deepcut'),
    a('Another player', 'deepcut', 'a player', 'player'),
    a('Your own hands', 'gorillion'),
  ]),
];

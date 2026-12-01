import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('maps');

export const maps: Prompt[] = [
  p('mountains', 'Name something in the Mountains map.', [
    a('Snow', 'moss'),
    a('Rock', 'lobby', 'rocks'),
    a('Peak', 'lobby', 'the peak'),
    a('Tree', 'rare'),
    a('Cave', 'rare'),
    a('Ice', 'rare'),
    a('Zipline', 'deepcut'),
    a('Cloud', 'deepcut', 'clouds'),
    a('Another mountain', 'gorillion'),
  ]),

  p('bayou', 'Name something in the Bayou map.', [
    a('Water', 'moss'),
    a('Tree', 'moss'),
    a('Swamp', 'lobby'),
    a('Dock', 'lobby', 'docks'),
    a('Boat', 'rare'),
    a('Shack', 'rare'),
    a('Vine', 'deepcut', 'vines'),
    a('Fog', 'deepcut'),
    a('Fireflies', 'gorillion', 'fireflies at night'),
  ]),

  p('arcade', 'Name something in the Arcade map.', [
    a('Machine', 'moss', 'machines', 'arcade machine'),
    a('Neon', 'lobby', 'neon lights'),
    a('Carpet', 'lobby'),
    a('Token', 'rare', 'tokens'),
    a('Prize', 'rare', 'prizes'),
    a('Cabinet', 'deepcut', 'cabinets'),
    a('High score', 'deepcut', 'scoreboard'),
    a('Claw machine', 'gorillion'),
  ]),

  p('water', 'Name a map with water in it.', [
    a('Caves', 'moss', 'cave'),
    a('Beach', 'lobby'),
    a('Bayou', 'lobby'),
    a('City', 'rare'),
    a('Canyon', 'rare'),
    a('Forest', 'deepcut'),
    a('Swamp', 'deepcut'),
    a('Mall', 'gorillion', 'good monke mall'),
  ]),

  p('bright', 'Name a map that is bright.', [
    a('Clouds', 'moss', 'cloud'),
    a('Beach', 'lobby'),
    a('City', 'lobby'),
    a('Forest', 'rare'),
    a('Arcade', 'rare'),
    a('Mall', 'deepcut', 'good monke mall'),
    a('Mountains', 'deepcut', 'mountain'),
    a('Taiga', 'gorillion'),
  ]),

  p('bridge', 'Name a map with a bridge.', [
    a('Canyon', 'moss'),
    a('Bayou', 'lobby'),
    a('Forest', 'lobby'),
    a('Beach', 'rare'),
    a('Metropolis', 'rare'),
    a('Mountains', 'deepcut', 'mountain'),
    a('Good Monke Mall', 'gorillion', 'the mall', 'atrium'),
  ]),

  p('tunnel', 'Name a map with a tunnel.', [
    a('Caves', 'moss', 'cave'),
    a('Mines', 'lobby', 'mine'),
    a('Metropolis', 'lobby', 'metro'),
    a('Canyon', 'rare'),
    a('Basement', 'rare'),
    a('Bayou', 'deepcut'),
    a('Mountains', 'gorillion', 'mountain'),
  ]),

  p('mall-things', 'Name something in the Good Monke Mall.', [
    a('Elevator', 'moss'),
    a('Shops', 'lobby', 'shop'),
    a('Arcade', 'lobby'),
    a('Friend machine', 'rare'),
    a('Friending station', 'rare'),
    a('Hoverpark', 'deepcut'),
    a('Computer', 'deepcut'),
    a('Monke Blocks', 'gorillion', 'monke block'),
  ]),

  p('blocks-things', 'Name something you use in Monke Blocks.', [
    a('Blocks', 'moss', 'monke blocks'),
    a('Baseplate', 'lobby'),
    a('Grow watch', 'lobby'),
    a('Computer', 'rare'),
    a('Friend machine', 'rare'),
    a('Friending station', 'deepcut'),
    a('Scoreboard', 'deepcut'),
    a('A lever', 'gorillion'),
  ]),

  p('added2024', 'Name a map Gorilla Tag added in 2024.', [
    a('Metropolis', 'moss', 'metro'),
    a('Arcade', 'lobby'),
    a('Bayou', 'lobby'),
    a('Monke Blocks', 'rare', 'monke block'),
    a('Mines', 'rare', 'mine'),
    a('Good Monke Mall', 'deepcut', 'monke mall', 'atrium'),
    a('Taiga', 'gorillion'),
  ]),
];

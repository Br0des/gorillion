import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('world');

export const world: Prompt[] = [
  p('tree', 'Name something you find in a tree in Gorilla Tag.', [
    a('Leaves', 'moss', 'leaf'),
    a('Branch', 'lobby', 'branches'),
    a('Trunk', 'lobby'),
    a('Bird', 'rare', 'birds'),
    a('Nest', 'rare'),
    a('Fruit', 'deepcut'),
    a('Moss', 'deepcut'),
    a('A treehouse', 'gorillion'),
  ]),

  p('wood', 'Name something made of wood in Gorilla Tag.', [
    a('Tree', 'moss'),
    a('Stump', 'lobby'),
    a('Branch', 'lobby'),
    a('Plank', 'rare', 'planks'),
    a('Bridge', 'rare'),
    a('Treehouse', 'deepcut'),
    a('Bench', 'deepcut'),
    a('A dock', 'gorillion'),
  ]),

  p('stone', 'Name something made of stone in Gorilla Tag.', [
    a('Rock', 'moss', 'rocks'),
    a('Wall', 'lobby'),
    a('Cliff', 'lobby'),
    a('Cave', 'rare'),
    a('Mountain', 'rare'),
    a('Statue', 'deepcut'),
    a('Floor', 'deepcut'),
    a('A bridge', 'gorillion'),
  ]),

  p('grows', 'Name something that grows in Gorilla Tag.', [
    a('Tree', 'moss'),
    a('Grass', 'lobby'),
    a('Bush', 'lobby'),
    a('Flower', 'rare'),
    a('Moss', 'rare'),
    a('Mushroom', 'deepcut'),
    a('Vine', 'deepcut'),
    a('A seed', 'gorillion'),
  ]),

  p('sit', 'Name something you can sit on in Gorilla Tag.', [
    a('Stump', 'moss'),
    a('Bench', 'lobby'),
    a('Rock', 'lobby'),
    a('Log', 'rare'),
    a('Floor', 'rare'),
    a('Table', 'deepcut'),
    a('Ledge', 'deepcut'),
    a('Another player', 'gorillion', 'a player', 'player'),
  ]),

  p('green', 'Name something green in a Gorilla Tag map.', [
    a('Grass', 'moss'),
    a('Tree', 'lobby', 'leaves'),
    a('Moss', 'lobby'),
    a('Leaf', 'rare'),
    a('Bush', 'rare'),
    a('Monke', 'deepcut'),
    a('Vine', 'deepcut'),
    a('A mossy rock', 'gorillion'),
  ]),

  p('blue', 'Name something blue in a Gorilla Tag map.', [
    a('Sky', 'moss'),
    a('Water', 'lobby'),
    a('Crystal', 'lobby'),
    a('Flower', 'rare'),
    a('Ice', 'rare'),
    a('Night', 'deepcut'),
    a('Ocean', 'deepcut'),
    a('A blue monke', 'gorillion'),
  ]),

  p('moves', 'Name something in a Gorilla Tag map that moves on its own.', [
    a('Cloud', 'moss', 'clouds'),
    a('Water', 'lobby'),
    a('Rope', 'lobby'),
    a('Zipline', 'rare'),
    a('Fan', 'rare'),
    a('Player', 'deepcut'),
    a('Leaves', 'deepcut'),
    a('A waterfall', 'gorillion'),
  ]),

  p('wet', 'Name something that is wet in Gorilla Tag.', [
    a('Water', 'moss'),
    a('River', 'lobby'),
    a('Ocean', 'lobby'),
    a('Rain', 'rare'),
    a('Waterfall', 'rare'),
    a('Puddle', 'deepcut'),
    a('Sweat', 'deepcut'),
    a('A wet monke', 'gorillion'),
  ]),

  p('landmark', 'Name a natural landmark in Gorilla Tag.', [
    a('Waterfall', 'moss'),
    a('Mountain', 'lobby'),
    a('Cave', 'lobby'),
    a('Canyon', 'rare'),
    a('Beach', 'rare'),
    a('River', 'deepcut'),
    a('Cliff', 'deepcut'),
    a('A giant tree', 'gorillion'),
  ]),

  p('manmade', 'Name a man-made thing in a Gorilla Tag forest map.', [
    a('Plank', 'moss', 'planks'),
    a('Wall', 'lobby'),
    a('Sign', 'lobby'),
    a('Bench', 'rare'),
    a('Treehouse', 'rare'),
    a('Rope', 'deepcut'),
    a('Zipline', 'deepcut'),
    a('A fence', 'gorillion'),
  ]),

  p('soft', 'Name something soft in Gorilla Tag.', [
    a('Moss', 'moss'),
    a('Grass', 'lobby'),
    a('Pillow', 'lobby'),
    a('Leaves', 'rare'),
    a('Fur', 'rare'),
    a('Snow', 'deepcut'),
    a('Sand', 'deepcut'),
    a('A cloud', 'gorillion'),
  ]),

  p('loud', 'Name something loud in Gorilla Tag.', [
    a('Player', 'moss', 'players'),
    a('Waterfall', 'lobby'),
    a('Music', 'lobby'),
    a('Tag sound', 'rare', 'the tag noise'),
    a('Scream', 'rare'),
    a('Zipline', 'deepcut'),
    a('Wind', 'deepcut'),
    a('A broken mic', 'gorillion'),
  ]),

  p('night', 'Name something you see at night in Gorilla Tag.', [
    a('Moon', 'moss'),
    a('Stars', 'lobby', 'star'),
    a('Fireflies', 'lobby'),
    a('Lanterns', 'rare', 'lantern'),
    a('Darkness', 'rare'),
    a('Crickets', 'deepcut'),
    a('Shadows', 'deepcut'),
    a('A bat', 'gorillion'),
  ]),
];

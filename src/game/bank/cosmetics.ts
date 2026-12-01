import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('cosmetics');

export const cosmetics: Prompt[] = [
  p('head', 'Name a cosmetic you can wear on your head.', [
    a('Hat', 'moss'),
    a('Helmet', 'lobby'),
    a('Crown', 'lobby'),
    a('Ears', 'rare', 'monke ears'),
    a('Antlers', 'rare'),
    a('Beanie', 'deepcut'),
    a('Horns', 'deepcut'),
    a('Halo', 'gorillion'),
  ]),

  p('face', 'Name a cosmetic you can wear on your face.', [
    a('Glasses', 'moss'),
    a('Mask', 'lobby'),
    a('Goggles', 'lobby'),
    a('Beard', 'rare'),
    a('Moustache', 'rare', 'mustache'),
    a('Monocle', 'deepcut'),
    a('Face paint', 'deepcut'),
    a('Hockey mask', 'gorillion'),
  ]),

  p('halloween', 'Name a cosmetic that fits Halloween.', [
    a('Witch hat', 'moss'),
    a('Pumpkin', 'lobby'),
    a('Skeleton', 'lobby'),
    a('Ghost', 'rare'),
    a('Bat', 'rare'),
    a('Candy', 'deepcut'),
    a('Spider', 'deepcut'),
    a('Candy bucket', 'gorillion'),
  ]),

  p('winter', 'Name a cosmetic that fits winter.', [
    a('Santa hat', 'moss'),
    a('Scarf', 'lobby'),
    a('Snowman', 'lobby'),
    a('Earmuffs', 'rare'),
    a('Mittens', 'rare'),
    a('Sweater', 'deepcut'),
    a('Ice crown', 'deepcut'),
    a('Reindeer antlers', 'gorillion'),
  ]),

  p('hat', 'Name a kind of cosmetic hat in Gorilla Tag.', [
    a('Top hat', 'moss'),
    a('Party hat', 'lobby'),
    a('Cap', 'lobby'),
    a('Bucket hat', 'rare'),
    a('Witch hat', 'rare'),
    a('Santa hat', 'deepcut'),
    a('Propeller hat', 'gorillion'),
  ]),

  p('getcosmetic', 'Name a way to get a cosmetic.', [
    a('Shop', 'moss'),
    a('Bundle', 'lobby'),
    a('Event', 'lobby'),
    a('Shiny rocks', 'rare'),
    a('Seasonal', 'rare'),
    a('Vault', 'deepcut'),
    a('Code', 'deepcut'),
    a('Gift', 'gorillion'),
  ]),

  p('outfit', 'Name a cosmetic outfit.', [
    a('Suit', 'moss'),
    a('Onesie', 'lobby'),
    a('Armor', 'lobby'),
    a('Robe', 'rare'),
    a('Pajamas', 'rare'),
    a('Costume', 'deepcut'),
    a('Dress', 'deepcut'),
    a('A full monke suit', 'gorillion'),
  ]),

  p('colour', 'Name a colour a cosmetic comes in.', [
    a('Gold', 'moss'),
    a('Silver', 'lobby'),
    a('Red', 'lobby'),
    a('Blue', 'rare'),
    a('Green', 'rare'),
    a('Purple', 'deepcut'),
    a('Black', 'deepcut'),
    a('Holographic', 'gorillion'),
  ]),

  p('wear', 'Name something a monke can wear.', [
    a('Hat', 'moss'),
    a('Glasses', 'lobby'),
    a('Mask', 'lobby'),
    a('Backpack', 'rare'),
    a('Badge', 'rare'),
    a('Outfit', 'deepcut'),
    a('Cape', 'deepcut'),
    a('Wings', 'gorillion'),
  ]),

  p('glow', 'Name a cosmetic that glows.', [
    a('Neon', 'moss'),
    a('Lights', 'lobby'),
    a('Glowing eyes', 'lobby', 'glow eyes'),
    a('Lantern', 'rare'),
    a('Crystal', 'rare'),
    a('Lava', 'deepcut'),
    a('A star', 'gorillion'),
  ]),

  p('material', 'Name a material a cosmetic is made of.', [
    a('Metal', 'moss'),
    a('Wood', 'lobby'),
    a('Fabric', 'lobby'),
    a('Plastic', 'rare'),
    a('Gold', 'rare'),
    a('Stone', 'deepcut'),
    a('Glass', 'deepcut'),
    a('Paper', 'gorillion'),
  ]),
];

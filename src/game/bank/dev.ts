import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('dev');

export const dev: Prompt[] = [
  p('updateyear', 'Name something the devs update often.', [
    a('Cosmetics', 'moss'),
    a('The shop', 'lobby', 'shop'),
    a('Maps', 'lobby'),
    a('Modes', 'rare'),
    a('Bugs', 'rare', 'bug fixes'),
    a('Events', 'deepcut'),
    a('The UI', 'gorillion', 'menu'),
  ]),

  p('changed', 'Name something the devs have changed in Gorilla Tag.', [
    a('Movement', 'moss'),
    a('Maps', 'lobby'),
    a('Cosmetics', 'lobby'),
    a('Modes', 'rare'),
    a('Prices', 'rare'),
    a('The UI', 'deepcut', 'menu'),
    a('Physics', 'gorillion'),
  ]),

  p('ask', 'Name something players ask the devs for.', [
    a('New maps', 'moss', 'maps'),
    a('Mod support', 'lobby', 'mods'),
    a('Cosmetics', 'lobby'),
    a('New modes', 'rare', 'modes'),
    a('Bug fixes', 'rare', 'fixes'),
    a('Events', 'deepcut'),
    a('Accessibility', 'gorillion'),
  ]),

  p('bug', 'Name a bug players run into in Gorilla Tag.', [
    a('Lag', 'moss'),
    a('Falling through the map', 'lobby'),
    a('Crashes', 'lobby', 'crashing'),
    a('Glitches', 'rare'),
    a('Desync', 'rare'),
    a('Invisible walls', 'deepcut'),
    a('Stuck hands', 'gorillion'),
  ]),

  p('fixed', 'Name something the devs have fixed.', [
    a('Crashes', 'moss', 'crashing'),
    a('Lag', 'lobby'),
    a('Glitches', 'lobby'),
    a('A hole in the map', 'rare', 'map hole'),
    a('Stuck hands', 'rare'),
    a('A cosmetic bug', 'deepcut'),
    a('Old glitches', 'gorillion', 'legacy glitches'),
  ]),

  p('tease', 'Name something the devs tease before an update.', [
    a('A new map', 'moss', 'map'),
    a('A cosmetic', 'lobby'),
    a('A mode', 'lobby'),
    a('An update', 'rare'),
    a('An event', 'rare'),
    a('A secret', 'deepcut'),
    a('A collaboration', 'gorillion'),
  ]),

  p('post', 'Name a place Gorilla Tag news is posted.', [
    a('Discord', 'moss'),
    a('Twitter', 'lobby', 'x'),
    a('YouTube', 'lobby'),
    a('Reddit', 'rare'),
    a('TikTok', 'rare'),
    a('Instagram', 'deepcut'),
    a('Steam', 'gorillion'),
  ]),

  p('updatenotes', 'Name something in Gorilla Tag update notes.', [
    a('A map', 'moss'),
    a('A mode', 'lobby'),
    a('A cosmetic', 'lobby'),
    a('A fix', 'rare'),
    a('An event', 'rare'),
    a('Balance changes', 'deepcut', 'balance'),
    a('A known bug', 'gorillion', 'known issues'),
  ]),

  p('removed', 'Name something the devs have removed from Gorilla Tag.', [
    a('Maps', 'moss'),
    a('Cosmetics', 'lobby'),
    a('Modes', 'lobby'),
    a('Features', 'rare'),
    a('Old UI', 'rare', 'the old menu'),
    a('Sounds', 'deepcut'),
    a('Test maps', 'gorillion'),
  ]),

  p('version', 'Name something you can report to the devs.', [
    a('A bug', 'moss'),
    a('A cheater', 'lobby', 'cheating'),
    a('A glitch', 'lobby'),
    a('A crash', 'rare'),
    a('An exploit', 'rare'),
    a('A bad lobby', 'deepcut'),
    a('A hacker', 'gorillion'),
  ]),
];

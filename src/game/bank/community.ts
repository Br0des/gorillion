import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('community');

export const community: Prompt[] = [
  p('argue', 'Name something Gorilla Tag players argue about.', [
    a('Squeakers', 'moss', 'squeaker'),
    a('Mods', 'lobby', 'modders'),
    a('Updates', 'lobby'),
    a('Cosmetics', 'rare'),
    a('Tryhards', 'rare', 'sweats'),
    a('Prices', 'deepcut'),
    a('Maps', 'deepcut'),
    a('Ping', 'gorillion', 'lag'),
  ]),

  p('lobbyrule', 'Name a rule players set in a lobby.', [
    a('No screaming', 'moss'),
    a('No mods', 'lobby'),
    a('No grabbing', 'lobby'),
    a('Wait your turn', 'rare'),
    a('Be nice', 'rare'),
    a('No teaming', 'deepcut'),
    a('Mic off', 'gorillion'),
  ]),

  p('greet', 'Name a way players greet each other.', [
    a('Wave', 'moss'),
    a('Fist bump', 'lobby'),
    a('Tag', 'lobby'),
    a('Say hi', 'rare', 'say hello'),
    a('Jump', 'rare'),
    a('Dance', 'deepcut'),
    a('Salute', 'gorillion'),
  ]),

  p('leave', 'Name a reason a player leaves a lobby.', [
    a('Boredom', 'moss', 'bored'),
    a('Lag', 'lobby'),
    a('School', 'lobby'),
    a('Rage', 'rare', 'anger'),
    a('Friends', 'rare'),
    a('Battery', 'deepcut', 'low battery'),
    a('Dinner', 'gorillion'),
  ]),

  p('make', 'Name something Gorilla Tag players make.', [
    a('Maps', 'moss', 'custom maps'),
    a('Mods', 'lobby'),
    a('Clips', 'lobby'),
    a('Edits', 'rare'),
    a('Art', 'rare'),
    a('Memes', 'deepcut'),
    a('A game', 'gorillion'),
  ]),

  p('annoy', 'Name something that annoys players in a lobby.', [
    a('Lag', 'moss'),
    a('Screamers', 'lobby', 'screaming'),
    a('Modders', 'lobby', 'mods'),
    a('Teamers', 'rare', 'teaming'),
    a('Grabbing', 'rare'),
    a('Squeakers', 'deepcut'),
    a('Spam', 'gorillion'),
  ]),

  p('compliment', 'Name a compliment players give each other.', [
    a('Nice run', 'moss'),
    a('Good clip', 'lobby'),
    a('Clean', 'lobby'),
    a('Cracked', 'rare'),
    a('Nice trick', 'rare'),
    a('GG', 'deepcut', 'good game'),
    a('Insane', 'gorillion'),
  ]),

  p('report', 'Name a reason to report a player.', [
    a('Cheating', 'moss', 'hacking'),
    a('Screaming', 'lobby'),
    a('Bullying', 'lobby'),
    a('Mods', 'rare', 'modding'),
    a('Mic spam', 'rare'),
    a('Teaming', 'deepcut'),
    a('Harassment', 'gorillion'),
  ]),

  p('celebrate', 'Name a way players celebrate a win.', [
    a('Jump', 'moss'),
    a('Yell', 'lobby', 'scream'),
    a('Dance', 'lobby'),
    a('Spam', 'rare'),
    a('Wave', 'rare'),
    a('Spin', 'deepcut'),
    a('A victory lap', 'gorillion'),
  ]),

  p('community', 'Name a kind of Gorilla Tag player group.', [
    a('Modders', 'moss', 'mods'),
    a('Speedrunners', 'lobby', 'speedrun'),
    a('Cosplayers', 'lobby'),
    a('Roleplayers', 'rare'),
    a('Builders', 'rare'),
    a('Artists', 'deepcut'),
    a('Clip makers', 'gorillion', 'editors'),
  ]),

  p('troll', 'Name a way players troll in a lobby.', [
    a('Grab', 'moss', 'grabbing'),
    a('Push', 'lobby'),
    a('Block', 'lobby'),
    a('Scream', 'rare'),
    a('Follow', 'rare'),
    a('Spam', 'deepcut'),
    a('A fakeout', 'gorillion'),
  ]),

  p('video', 'Name a kind of Gorilla Tag video.', [
    a('Troll', 'moss', 'trolling'),
    a('Montage', 'lobby'),
    a('Tutorial', 'lobby'),
    a('Challenge', 'rare'),
    a('Update', 'rare'),
    a('Secrets', 'deepcut'),
    a('Funny moments', 'gorillion'),
  ]),

  p('friend', 'Name a way to make a friend in Gorilla Tag.', [
    a('Talk', 'moss'),
    a('Play together', 'lobby', 'play'),
    a('Add them', 'lobby', 'friend request'),
    a('Friend machine', 'rare'),
    a('Wave', 'rare'),
    a('Invite them', 'deepcut'),
    a('Team up', 'gorillion'),
  ]),

  p('goodbye', 'Name a way players say goodbye.', [
    a('Wave', 'moss'),
    a('Say bye', 'lobby', 'bye'),
    a('See you', 'lobby', 'see ya'),
    a('Fist bump', 'rare'),
    a('Jump', 'rare'),
    a('Leave silently', 'deepcut', 'just leave'),
    a('A salute', 'gorillion'),
  ]),

  p('reasonplay', 'Name a reason people play Gorilla Tag.', [
    a('Friends', 'moss'),
    a('Movement', 'lobby'),
    a('Cosmetics', 'lobby'),
    a('Maps', 'rare'),
    a('Mods', 'rare'),
    a('Competition', 'deepcut'),
    a('Fun', 'gorillion'),
  ]),
];

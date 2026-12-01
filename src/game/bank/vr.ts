import type { Prompt } from '../types';
import { a, makePrompt } from './helpers';

const p = makePrompt('vr');

export const vr: Prompt[] = [
  p('controller', 'Name a VR controller.', [
    a('Quest controller', 'moss', 'touch controller'),
    a('Quest 3 controller', 'moss'),
    a('Quest 2 controller', 'lobby'),
    a('Index controller', 'lobby'),
    a('Vive wand', 'lobby'),
    a('Touch', 'rare'),
    a('Knuckles', 'rare'),
    a('PSVR2 Sense', 'rare', 'psvr 2 sense'),
    a('Pico controller', 'rare'),
    a('Wand', 'deepcut'),
    a('WMR controller', 'deepcut'),
    a('Touch Pro', 'deepcut'),
    a('Steam controller', 'deepcut'),
    a('A glove', 'gorillion', 'glove controller'),
  ]),

  p('wearvr', 'Name something you take off after playing VR.', [
    a('Headset', 'moss'),
    a('Controllers', 'lobby'),
    a('Strap', 'lobby', 'straps'),
    a('Glasses', 'rare'),
    a('Headphones', 'rare'),
    a('Sweat', 'deepcut'),
    a('A battery pack', 'gorillion'),
  ]),

  p('problem', 'Name a problem with playing VR.', [
    a('Motion sickness', 'moss'),
    a('Battery', 'lobby'),
    a('Sweat', 'lobby'),
    a('Fog', 'rare', 'foggy lenses'),
    a('Cables', 'rare'),
    a('Tracking', 'deepcut'),
    a('Space', 'deepcut', 'small play space'),
    a('Your ceiling', 'gorillion'),
  ]),

  p('accessory', 'Name a VR accessory.', [
    a('Strap', 'moss'),
    a('Cover', 'lobby', 'face cover'),
    a('Battery pack', 'lobby'),
    a('Lens', 'rare', 'lens protector'),
    a('Mat', 'rare', 'play mat'),
    a('Fan', 'deepcut'),
    a('Stand', 'gorillion'),
  ]),

  p('setting', 'Name a setting you change in VR.', [
    a('Height', 'moss'),
    a('Volume', 'lobby'),
    a('Mic', 'lobby', 'microphone'),
    a('Rotation', 'rare'),
    a('Comfort', 'rare'),
    a('Brightness', 'deepcut'),
    a('Boundary', 'gorillion', 'guardian'),
  ]),

  p('tracking', 'Name something that tracks your hands in VR.', [
    a('Controllers', 'moss'),
    a('Cameras', 'lobby'),
    a('Sensors', 'lobby'),
    a('Headset', 'rare'),
    a('Base stations', 'rare'),
    a('Hands', 'deepcut'),
    a('Lights', 'gorillion'),
  ]),

  p('dies', 'Name a reason your headset dies.', [
    a('Battery', 'moss'),
    a('You forgot to charge it', 'lobby', 'forgot to charge'),
    a('A cable', 'lobby', 'cable'),
    a('A crash', 'rare'),
    a('Water damage', 'rare'),
    a('Overheating', 'deepcut', 'overheat'),
    a('A bad charger', 'gorillion'),
  ]),

  p('store', 'Name a store that sells VR games.', [
    a('Quest store', 'moss'),
    a('Steam', 'lobby'),
    a('PlayStation Store', 'lobby', 'ps store'),
    a('App Lab', 'rare'),
    a('SideQuest', 'rare'),
    a('The Meta website', 'deepcut', 'meta.com'),
    a('The Microsoft Store', 'gorillion', 'microsoft'),
  ]),

  p('brand', 'Name a VR brand.', [
    a('Meta', 'moss'),
    a('Valve', 'lobby'),
    a('HTC', 'lobby'),
    a('Sony', 'rare'),
    a('Pico', 'rare'),
    a('Oculus', 'deepcut'),
    a('Samsung', 'gorillion'),
  ]),

  p('need', 'Name something you need to play Gorilla Tag.', [
    a('A headset', 'moss', 'headset'),
    a('Controllers', 'lobby'),
    a('Space', 'lobby', 'play space'),
    a('Internet', 'rare', 'wifi'),
    a('An account', 'rare'),
    a('Battery', 'deepcut'),
    a('The game', 'deepcut'),
    a('Patience', 'gorillion'),
  ]),

  p('breaks', 'Name something that breaks on a VR headset.', [
    a('Controller', 'moss'),
    a('Strap', 'lobby'),
    a('Cable', 'lobby'),
    a('Lens', 'rare'),
    a('Battery', 'rare'),
    a('Trigger', 'deepcut'),
    a('Thumbstick', 'gorillion', 'joystick'),
  ]),

  p('comfort', 'Name a way to stay comfortable in VR.', [
    a('A fan', 'moss'),
    a('A break', 'lobby'),
    a('A mat', 'lobby'),
    a('A better strap', 'rare', 'strap'),
    a('Adjusting the height', 'rare', 'height'),
    a('Water', 'deepcut'),
    a('A cold room', 'gorillion'),
  ]),

  p('warning', 'Name a warning you see in VR.', [
    a('Boundary', 'moss', 'guardian'),
    a('Low battery', 'lobby'),
    a('Tracking lost', 'lobby'),
    a('Update available', 'rare', 'update'),
    a('Storage full', 'rare'),
    a('Overheating', 'deepcut', 'overheat'),
    a('A lost connection', 'gorillion', 'connection lost'),
  ]),

  p('feeling', 'Name a feeling you get in VR.', [
    a('Dizziness', 'moss', 'dizzy'),
    a('Immersion', 'lobby'),
    a('Sweat', 'lobby', 'sweaty'),
    a('Nausea', 'rare'),
    a('Disorientation', 'rare'),
    a('Presence', 'deepcut'),
    a('Wonder', 'gorillion'),
  ]),

  p('beforeplay', 'Name something you do before playing VR.', [
    a('Charge', 'moss', 'charge the headset'),
    a('Clear the play space', 'lobby', 'clear space'),
    a('Put the headset on', 'lobby'),
    a('Calibrate', 'rare'),
    a('Update', 'rare'),
    a('Drink water', 'deepcut', 'water'),
    a('Stretch', 'gorillion'),
  ]),
];

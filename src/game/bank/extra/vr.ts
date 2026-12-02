import type { Prompt } from '../../types';
import { makeExtra } from './compact';

const q = makeExtra('vr');

/** VR and setup, part two: the hardware half of the climb. */
export const extraVr: Prompt[] = [
  q('x-vr-001', 'Name a headset you know.', 'Quest 2:m|Quest 3:m|Quest 3S:l|Quest Pro:l|Index:r|PSVR2:r|Pico 4:d'),
  q('x-vr-002', 'Name a headset you have heard of.', 'Index:m|Vive:l|Rift:l|PSVR2:r|Pico 4:r|Quest 2:d|Reverb G2:d'),
  q('x-vr-003', 'Name something a VR headset can do.', 'Track your hands:m|Play games:l|Passthrough:l|Play sound:r|Connect to a PC:r|Record video:d|Set a boundary:d'),
  q('x-vr-004', 'Name a part of a VR headset.', 'Strap:m|Lens:l|Foam:l|Face cushion:r|Battery:r|Tracking camera:d|USB-C port:d'),
  q('x-vr-005', 'Name something VR can track.', 'Your head:m|Your hands:l|Your eyes:l|Your controllers:r|Your body:r|Your room:d|Your voice:d'),
  q('x-vr-006', 'Name something you do with your hands in a headset.', 'Wave:m|Point:l|Climb:l|Grab:r|High five:r|Fist bump:d|Thumbs up:d'),
  q('x-vr-007', 'Name a headset you would buy.', 'Quest 3:m|Quest 2:l|Index:l|PSVR2:r|Quest Pro:r|Pico 4:d|Bigscreen Beyond:d'),
  q('x-vr-008', 'Name a headset you would not buy.', 'Quest 1:m|Cardboard:l|Oculus Go:l|Gear VR:r|PSVR:r|Vive Cosmos:d|WMR:d'),

  q('x-vr-009', 'Name a VR controller with a strap.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|Vive wand:r|PSVR2 Sense:r|Pico controller:d|Knuckles:d'),
  q('x-vr-010', 'Name a VR controller with haptics.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|PSVR2 Sense:r|Pico controller:r|Knuckles:d|Touch Pro:d'),
  q('x-vr-011', 'Name a VR controller with a thumbstick.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|PSVR2 Sense:r|Pico controller:r|Knuckles:d|WMR controller:d'),
  q('x-vr-012', 'Name a VR controller with a trigger.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|Vive wand:r|PSVR2 Sense:r|Pico controller:d|WMR controller:d'),
  q('x-vr-013', 'Name a VR controller with a grip button.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|PSVR2 Sense:r|Knuckles:r|Touch Pro:d|WMR controller:d'),
  q('x-vr-014', 'Name a VR controller with a trackpad.', 'Vive wand:m|Index controller:l|WMR controller:l|Touch Pro:r|Vive Cosmos controller:r|Pimax Sword:d|Knuckles:d'),
  q('x-vr-015', 'Name a VR controller with a battery.', 'Quest 3 controller:m|Quest 2 controller:l|Vive wand:l|PSVR2 Sense:r|Pico controller:r|Touch Pro:d|WMR controller:d'),
  q('x-vr-016', 'Name a headset you have seen online.', 'Quest 3:m|Quest 2:l|Index:l|Vision Pro:r|PSVR2:r|Pico 4:d|Varjo Aero:d'),

  q('x-vr-017', 'Name a headset you have tried.', 'Quest 2:m|Quest 3:l|Quest 3S:l|Quest Pro:r|Index:r|Vision Pro:d|Pico 4:d'),
  q('x-vr-018', 'Name a VR boundary.', 'Guardian:m|Chaperone:l|Play area:l|Fence:r|Circle:r|Wall:d|Grid:d'),
  q('x-vr-019', 'Name a headset you have cleaned.', 'Quest 2:m|Quest 3:l|Quest 3S:l|Quest Pro:r|Pico 4:r|Index:d|Rift S:d'),
  q('x-vr-020', 'Name a headset you have dropped.', 'Quest 2:m|Quest 3:l|Quest 1:l|Rift:r|PSVR:r|Index:d|Quest Pro:d'),
  q('x-vr-021', 'Name a VR setup step.', 'Charge the headset:m|Update the software:l|Pair controllers:l|Draw the boundary:r|Set the floor:r|Install the game:d|Sign in:d'),

  q('x-vr-022', 'Name a headset you have used.', 'Quest 2:m|Quest 3:m|Quest 3S:l|Quest Pro:l|Index:r|PSVR2:r|Vive Focus:d'),
  q('x-vr-023', 'Name a headset you would recommend.', 'Quest 3:m|Quest 2:l|Quest 3S:l|Index:r|PSVR2:r|Pico 4:d|Reverb G2:d'),
  q('x-vr-024', 'Name a headset you would not recommend.', 'Quest 1:m|Cardboard:l|Oculus Go:l|Gear VR:r|PSVR:r|Vive Cosmos:d|Pico Neo:d'),
  q('x-vr-025', 'Name a headset you see at a store.', 'Quest 3:m|Quest 2:l|Quest 3S:l|PSVR2:r|Index:r|Pico 4:d|Vision Pro:d'),
  q('x-vr-026', 'Name a headset a friend might own.', 'Quest 2:m|Quest 3:l|Quest 3S:l|Quest Pro:r|Index:r|Pico 4:d|Vive Focus:d'),
  q('x-vr-027', 'Name a headset you want.', 'Quest 3:m|Quest Pro:l|Index:l|Vision Pro:r|PSVR2:r|Pico 4:d|Varjo Aero:d'),
  q('x-vr-028', 'Name a headset you have seen in a video.', 'Quest 3:m|Quest 2:l|Index:l|Vision Pro:r|PSVR2:r|Pico 4:d|Bigscreen Beyond:d'),
  q('x-vr-029', 'Name a way to store a VR headset.', 'Wall mount:m|Carry case:l|Charging dock:l|Shelf:r|Drawer:r|Display stand:d|Travel case:d'),
  q('x-vr-030', 'Name a headset you have owned.', 'Quest 2:m|Quest 3:l|Quest 1:l|Rift:r|Vive:r|PSVR:d|Index:d'),

  q('x-vr-031', 'Name a headset you have charged.', 'Quest 2:m|Quest 3:l|Quest 3S:l|Quest Pro:r|Pico 4:r|Vive Focus:d|Vision Pro:d'),
  q('x-vr-032', 'Name a VR error.', 'Tracking lost:m|Headset not found:l|Controller not paired:l|Update failed:r|Low battery:r|Boundary lost:d|Store error:d'),
  q('x-vr-033', 'Name a VR loading issue.', 'Stuck on logo:m|Long load:l|Black screen:l|Frozen spinner:r|Lost tracking:r|Crash:d|Infinite load:d'),
  q('x-vr-034', 'Name a VR tracking issue.', 'Drift:m|Lost hand:l|Jitter:l|Occlusion:r|Low light:r|Dead zone:d|Wrong height:d'),
  q('x-vr-035', 'Name a VR performance issue.', 'Low FPS:m|Lag:l|Stutter:l|Reprojection:r|Overheating:r|Memory warning:d|Long load:d'),
  q('x-vr-036', 'Name a VR audio issue.', 'No sound:m|Crackle:l|Echo:l|Mic feedback:r|Low volume:r|Wrong output:d|Delayed audio:d'),
  q('x-vr-037', 'Name a VR battery issue.', 'Short battery:m|Won’t charge:l|Overheating:l|Drains fast:r|Dead controller:r|Bad cable:d|Swollen battery:d'),
  q('x-vr-038', 'Name a VR controller issue.', 'Stick drift:m|Dead trigger:l|Lost tracking:l|Broken grip:r|Dead battery:r|Stuck button:d|Broken strap:d'),
  q('x-vr-039', 'Name a VR headset issue.', 'Lens scratch:m|Fogging:l|Dead pixel:l|Loose strap:r|Broken speaker:r|Overheating:d|Cracked shell:d'),

  q('x-vr-040', 'Name a VR game genre.', 'Rhythm:m|Shooter:l|Sandbox:l|Horror:r|Racing:r|Fitness:d|Social:d'),
  q('x-vr-041', 'Name a VR social app.', 'VRChat:m|Rec Room:l|Horizon Worlds:l|Gorilla Tag:r|Roblox VR:r|Bigscreen:d|Altspace:d'),
  q('x-vr-042', 'Name a VR fitness app.', 'Beat Saber:m|Supernatural:l|FitXR:l|Pistol Whip:r|Thrill of the Fight:r|Eleven Table Tennis:d|Gorilla Tag:d'),
  q('x-vr-043', 'Name a reason to upgrade a headset.', 'Better display:m|More comfort:l|Hand tracking:l|More power:r|Better tracking:r|New games:d|Warranty:d'),
  q('x-vr-044', 'Name a reason to return a headset.', 'Dead pixel:m|Comfort:l|Tracking:l|Battery:r|Motion sickness:r|Wrong fit:d|Buyer’s remorse:d'),
];

import type { Prompt } from '../../types';
import { makeExtra } from './compact';

const q = makeExtra('vr');

/** VR and setup, part two: the hardware half of the climb. */
export const extraVr: Prompt[] = [
  q('x-vr-001', 'Name a standalone headset.', 'Quest 2:m|Quest 3:m|Quest 3S:l|Quest Pro:l|Pico 4:r|Vive Focus:r|Pico Neo:d'),
  q('x-vr-002', 'Name a headset that needs a PC.', 'Index:m|Vive:l|Rift:l|Rift S:r|Pimax:r|Varjo:d|Reverb:d'),
  q('x-vr-003', 'Name something a VR headset can do.', 'Track your hands:m|Play games:l|Passthrough:l|Play sound:r|Connect to a PC:r|Record video:d|Set a boundary:d'),
  q('x-vr-004', 'Name a part of a VR headset.', 'Strap:m|Lens:l|Foam:l|Face cushion:r|Battery:r|Tracking camera:d|USB-C port:d'),
  q('x-vr-005', 'Name something VR can track.', 'Your head:m|Your hands:l|Your eyes:l|Your controllers:r|Your body:r|Your room:d|Your voice:d'),
  q('x-vr-006', 'Name a headset with inside-out tracking.', 'Quest 2:m|Quest 3:m|Quest 3S:l|Quest Pro:l|Pico 4:r|Vive Focus:r|Rift S:d'),
  q('x-vr-007', 'Name a headset with a cable.', 'Index:m|Vive:l|Rift:l|Rift S:r|PSVR2:r|Pimax:d|Varjo:d'),
  q('x-vr-008', 'Name a headset without a cable.', 'Quest 2:m|Quest 3:m|Quest 3S:l|Quest Pro:l|Pico 4:r|Vive Focus:r|Vision Pro:d'),

  q('x-vr-009', 'Name a VR controller with a strap.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|Vive wand:r|PSVR2 Sense:r|Pico controller:d|Knuckles:d'),
  q('x-vr-010', 'Name a VR controller with haptics.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|PSVR2 Sense:r|Pico controller:r|Knuckles:d|Touch Pro:d'),
  q('x-vr-011', 'Name a VR controller with a thumbstick.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|PSVR2 Sense:r|Pico controller:r|Knuckles:d|WMR controller:d'),
  q('x-vr-012', 'Name a VR controller with a trigger.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|Vive wand:r|PSVR2 Sense:r|Pico controller:d|WMR controller:d'),
  q('x-vr-013', 'Name a VR controller with a grip button.', 'Quest 3 controller:m|Quest 2 controller:l|Index controller:l|PSVR2 Sense:r|Knuckles:r|Touch Pro:d|WMR controller:d'),
  q('x-vr-014', 'Name a VR controller with a trackpad.', 'Vive wand:m|Index controller:l|WMR controller:l|Pico controller:r|Steam controller:r|Quest controller:d|Touch Pro:d'),
  q('x-vr-015', 'Name a VR controller with a battery.', 'Quest 3 controller:m|Quest 2 controller:l|Vive wand:l|PSVR2 Sense:r|Pico controller:r|Touch Pro:d|WMR controller:d'),
  q('x-vr-016', 'Name a VR tracking method.', 'Inside-out:m|Outside-in:l|Hand tracking:l|Eye tracking:r|Lighthouse:r|Markerless:d|Controller tracking:d'),

  q('x-vr-017', 'Name a VR play space.', 'Roomscale:m|Standing:l|Seated:l|Small room:r|Large room:r|Outdoors:d|Shared space:d'),
  q('x-vr-018', 'Name a VR boundary.', 'Guardian:m|Chaperone:l|Play area:l|Fence:r|Circle:r|Wall:d|Grid:d'),
  q('x-vr-019', 'Name a VR guardian.', 'Boundary:m|Warning:l|Grid:l|Outline:r|Chaperone:r|Safety zone:d|Play space:d'),
  q('x-vr-020', 'Name a VR calibration step.', 'Center the view:m|Set the floor:l|Set the height:l|Draw the boundary:r|Calibrate tracking:r|Adjust the IPD:d|Reset the controllers:d'),
  q('x-vr-021', 'Name a VR setup step.', 'Charge the headset:m|Update the software:l|Pair controllers:l|Draw the boundary:r|Set the floor:r|Install the game:d|Sign in:d'),

  q('x-vr-022', 'Name a VR cable.', 'Link cable:m|Charging cable:l|USB-C cable:l|DisplayPort cable:r|HDMI cable:r|Extension cable:d|Breakaway cable:d'),
  q('x-vr-023', 'Name a VR battery.', 'Headset battery:m|Controller battery:l|AA battery:l|Power bank:r|Charging dock:r|Rechargeable pack:d|Battery strap:d'),
  q('x-vr-024', 'Name a VR strap.', 'Elite strap:m|Default strap:l|Halo strap:l|Soft strap:r|Battery strap:r|Leather strap:d|Third-party strap:d'),
  q('x-vr-025', 'Name a VR lens.', 'Fresnel lens:m|Pancake lens:l|Aspheric lens:l|Prescription lens:r|Lens protector:r|Blue light lens:d|Custom lens:d'),
  q('x-vr-026', 'Name a VR facial interface.', 'Foam pad:m|Silicone cover:l|Leather cover:l|Cooling gel pad:r|Washable cover:r|Custom interface:d|Replacement pad:d'),
  q('x-vr-027', 'Name a VR mat.', 'Play mat:m|Foam mat:l|Yoga mat:l|Puzzle mat:r|Anti-fatigue mat:r|Boundary mat:d|Custom mat:d'),
  q('x-vr-028', 'Name a VR fan.', 'Headset fan:m|Face fan:l|Room fan:l|Clip fan:r|USB fan:r|Cooling pad:d|Desk fan:d'),
  q('x-vr-029', 'Name a way to store a VR headset.', 'Wall mount:m|Carry case:l|Charging dock:l|Shelf:r|Drawer:r|Display stand:d|Travel case:d'),
  q('x-vr-030', 'Name a VR case.', 'Carry case:m|Headset case:l|Controller case:l|Backpack:r|Hard case:r|Travel bag:d|Lens case:d'),

  q('x-vr-031', 'Name a VR cleaning item.', 'Microfiber cloth:m|Lens pen:l|Cleaning spray:l|Wipes:r|Air blower:r|Brush:d|Cleaning kit:d'),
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

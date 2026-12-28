/*
 * Every character that can appear on a shelf or a card.
 * To add one: copy a file in this folder, change the drawing, and list it here.
 *
 * Each character has:
 *   bodyColors  the colors it can turn up in (one is picked at random)
 *   draw(body)  returns its SVG, painted in that color
 */
import alarmClock from './alarm-clock.js';
import boombox from './boombox.js';
import calendar from './calendar.js';
import clipboard from './clipboard.js';
import envelope from './envelope.js';
import fax from './fax.js';
import flipPhone from './flip-phone.js';
import headset from './headset.js';
import insuranceBoss from './insurance-boss.js';
import keypad from './keypad.js';
import laptop from './laptop.js';
import mug from './mug.js';
import notebook from './notebook.js';
import padlock from './padlock.js';
import paperStack from './paper-stack.js';
import pharmacyBag from './pharmacy-bag.js';
import phone from './phone.js';
import pillBottle from './pill-bottle.js';
import robot from './robot.js';
import smartphone from './smartphone.js';
import stamp from './stamp.js';
import stickyNote from './sticky-note.js';
import trafficLight from './traffic-light.js';

export const CHARACTERS = {
  alarmClock,
  boombox,
  calendar,
  clipboard,
  envelope,
  fax,
  flipPhone,
  headset,
  insuranceBoss,
  keypad,
  laptop,
  mug,
  notebook,
  padlock,
  paperStack,
  pharmacyBag,
  phone,
  pillBottle,
  robot,
  smartphone,
  stamp,
  stickyNote,
  trafficLight,
};

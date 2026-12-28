/*
 * The numbers and words you are most likely to want to change.
 * Distances are in game pixels. The game is drawn small, then doubled in size for the retro look.
 */

export const ROW_HEIGHT = 24;
export const SAFE_ROW = 0; // the grass at the top
export const START_ROW = 5; // the grass at the bottom
export const ROAD_HEIGHT = ROW_HEIGHT * 6;

/** Rows 1 to 4 are the road. A minus speed means the traffic goes left. */
export const LANES = [
  { row: 4, speed: 26, trucks: ['BILLS', 'ON HOLD', 'FAX'] },
  { row: 3, speed: -32, trucks: ['FORMS', 'PORTAL', 'COPAY'] },
  { row: 2, speed: 22, trucks: ['REFILL', 'BILLS', 'FORMS'] },
  { row: 1, speed: -28, trucks: ['ADVICE', 'FAX', 'ON HOLD'] },
];
export const TRUCK_SPACING = 205; // a bigger number makes the game easier

// Times are in seconds
export const HOP_TIME = 0.11;
export const BONK_TIME = 0.9; // how long "BONK!" shows
export const CELEBRATE_TIME = 1.6; // how long the frog sits on the far side
export const GIVE_UP_TIME = 14; // traffic stops after this long without a tap

export const MESSAGES = {
  yourTurn: 'Your turn! Tap the road to hop.',
  howToPlay: 'Tap the road to hop. Don’t get hit.',
  madeIt: 'He made it! One less thing to worry about.',
  again: 'Take him across again? Tap to hop.',
  bonk: 'Bonk! Back to the start.',
};

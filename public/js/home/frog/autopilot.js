/*
 * Plays the game by itself until a visitor takes over.
 *
 * The frog looks before he hops. If he has waited too long, he goes for it,
 * which is how visitors find out what a hit does.
 */
import { HOP_TIME, SAFE_ROW, START_ROW } from './settings.js';
import { willBeHit } from './traffic.js';

const PATIENCE = 4; // seconds
const REST_BETWEEN_HOPS = 0.27;

export function createAutopilot() {
  let rest = 0.9;
  let waited = 0;

  return {
    /** Call after a trip ends, with how long to sit still before the next one. */
    restFor(seconds) {
      rest = seconds;
      waited = 0;
    },

    /** Returns true when it is time to hop forward. */
    shouldHop(trucks, frog, seconds) {
      rest -= seconds;
      if (rest > 0) return false;
      if (frog.row === START_ROW) waited += seconds;

      const nextRow = frog.row - 1;
      const isImpatient = waited > PATIENCE;
      const goNow = isImpatient
        ? !willBeHit(trucks, nextRow, frog.x, HOP_TIME, 2)
        : hasSafeRoute(trucks, nextRow, frog.x);
      if (goNow) rest = REST_BETWEEN_HOPS;
      return goNow;
    },
  };
}

/**
 * Looks ahead: if the frog lands in this row, is there a safe way to the other side?
 * Tries waiting in each lane for up to five seconds, a tenth of a second at a time.
 * "known" remembers answers so nothing is worked out twice.
 */
function hasSafeRoute(trucks, row, frogX, arriveAt = 0, known = new Map()) {
  if (row <= SAFE_ROW) return true;
  const key = `${row}@${Math.round(arriveAt * 10)}`;
  if (known.has(key)) return known.get(key);

  let isSafe = false;
  for (let wait = 0; wait < 5; wait += 0.1) {
    if (willBeHit(trucks, row, frogX, arriveAt + wait, 3)) break;
    const hasRested = wait > REST_BETWEEN_HOPS;
    if (hasRested && hasSafeRoute(trucks, row - 1, frogX, arriveAt + wait, known)) {
      isSafe = true;
      break;
    }
  }
  known.set(key, isSafe);
  return isSafe;
}

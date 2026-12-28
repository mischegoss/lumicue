/* Small tools used all over the game. */

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

/** A random number between low and high. */
export const randomBetween = (low, high) => low + Math.random() * (high - low);

/** A random whole number from low to high, including both. */
export const randomWhole = (low, high) => low + Math.floor(Math.random() * (high - low + 1));

export const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

/** A shuffled copy of a list. The original is left alone. */
export function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Restarts a CSS animation by taking its class off and putting it back on. */
export function replayClass(element, className) {
  element.classList.remove(className);
  void element.offsetWidth; // makes the browser notice the class was gone
  element.classList.add(className);
}

/*
 * Shows three random cards from On Hold beside "What is LumiCue?".
 * They are just for show, and different on every visit.
 * Small screens do not have room, so there the drawings are never even downloaded.
 */
const BIG_SCREEN = matchMedia('(min-width: 1000px)');
const HOW_MANY = 3;

export function showSampleCards() {
  if (BIG_SCREEN.matches) addCards();
  else BIG_SCREEN.addEventListener('change', addCards, { once: true });
}

async function addCards() {
  const [{ dealHand, findCard }, { CHARACTERS }] = await Promise.all([
    import('../on-hold/deck.js'),
    import('../on-hold/art/characters/index.js'),
  ]);
  const { hand } = dealHand(HOW_MANY, []);
  document.getElementById('sample-cards').innerHTML = hand
    .map(({ says, background, body }) => {
      const { character } = findCard(says);
      return `
        <div class="sample-card" style="background:${background}">
          <svg viewBox="0 0 200 190">${CHARACTERS[character].draw(body)}</svg>
          <p>${says}</p>
        </div>`;
    })
    .join('');
}

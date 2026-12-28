/* What is going on right now. Shared by the files that run the game. */
export const game = {
  plan: null, // the cards and surprises for this game (see game-plan.js)
  turn: 0, // how many cards have been shredded
  unseen: [], // cards this player has not seen yet
  card: null, // the card on the table: { element, content, x, y, turn }
  shredding: null, // set while the shredder is running (see shredder.js)
  drag: null, // set while a finger is on the card (see drag.js)
};

/* The parts of on-hold.html the game needs to reach. */
const byId = (id) => document.getElementById(id);

export const page = {
  stage: byId('stage'),
  message: byId('message'),
  cardArea: byId('card-area'),
  code: byId('code'), // the five passcode boxes
  hintHand: byId('hint-hand'),
  effects: byId('effects'),
  ending: byId('ending'),
  endingTitle: byId('ending-title'),
  endingText: byId('ending-text'),
  playAgain: byId('play-again'),
  share: byId('share'),
  moreGames: byId('more-games'),
  realHelp: byId('real-help'),
  helpRow: byId('help-row'),
  hideHelp: byId('hide-help'),
  shareNote: byId('share-note'),
  announcer: byId('announcer'), // read aloud by screen readers
};

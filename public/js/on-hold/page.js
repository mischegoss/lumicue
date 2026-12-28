/* The parts of on-hold.html the game needs to reach. */
const byId = (id) => document.getElementById(id);

export const page = {
  stage: byId('stage'),
  clock: byId('clock'),
  minutes: byId('minutes'),
  message: byId('message'),
  timeChange: byId('time-change'),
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
  shareNote: byId('share-note'),
  announcer: byId('announcer'), // read aloud by screen readers
};

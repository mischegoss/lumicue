/*
 * On Hold? Shred It!
 *
 * This file runs the show. One turn goes like this:
 *   1. A card is dealt.                          card-view.js
 *   2. The player pulls it into the shredder.    drag.js, shredder.js
 *   3. A surprise changes the hold time.         content/surprises.js
 *   4. Deal the next card, or a human answers.   ending.js
 *
 * "Again!" starts a new game with cards the player has not seen yet.
 */
import { dealCard } from './card-view.js';
import { listenForDrags } from './drag.js';
import { hideEnding, isShowingEnding, showEnding } from './ending.js';
import { planGame } from './game-plan.js';
import { game } from './game-state.js';
import { cancelHint, scheduleHint } from './hint.js';
import {
  announce,
  flashTimeChange,
  formatMinutes,
  rollMinutes,
  shoutMessage,
  showMessage,
  showMinutes,
} from './hold-time.js';
import { updateLayout } from './layout.js';
import { addNoodles } from './noodles.js';
import { page } from './page.js';
import { loadGame, saveGame } from './saved-game.js';
import { shareResult } from './share.js';
import { shredCard } from './shredder.js';
import { SURPRISE_ANIMATIONS } from './surprise-animations.js';

// Milliseconds after a card is swallowed
const SURPRISE_DELAY = 300;
const NEXT_CARD_DELAY = 1750;
const ENDING_DELAY = 2000;

function startNewGame() {
  const { plan, unseen } = planGame(game.unseen);
  Object.assign(game, { plan, unseen, turn: 0 });
  saveGame(game);
  setTheTable();
}

/** Clears the screen and draws the game as it stands. Also used after the screen changes size. */
function setTheTable() {
  hideEnding();
  game.shredding = null;
  game.drag = null;
  page.effects.textContent = '';
  page.noodles.textContent = '';
  page.output.querySelectorAll('.strip, .on-the-pile').forEach((element) => element.remove());
  page.shredder.classList.remove('is-munching');

  updateLayout();
  for (let i = 0; i < game.turn; i++) addNoodles(i, false);
  showMinutes(game.plan.minutes);
  showMessage('On hold? Shred it!');
  dealNext();
}

function dealNext() {
  dealCard();
  scheduleHint();
}

function shredCurrentCard() {
  if (!game.card || game.shredding) return;
  cancelHint();
  shoutMessage(game.card.content.yelps);
  shredCard(afterShredding);
}

function afterShredding() {
  const { plan } = game;
  const surprise = plan.surprises[game.turn]; // there is none after the last card
  const minutesBefore = plan.minutes;

  addNoodles(game.turn, true);
  plan.minutes = surprise ? minutesBefore + surprise.minutes : 0;
  game.turn += 1;
  saveGame(game);

  const isLastCard = game.turn === plan.cards.length;
  const turnNow = game.turn;
  setTimeout(() => (surprise ? playSurprise(surprise, minutesBefore) : playPickup(minutesBefore)), SURPRISE_DELAY);
  setTimeout(
    () => {
      const movedOn = game.plan !== plan || game.turn !== turnNow || game.card || isShowingEnding();
      if (movedOn) return;
      if (isLastCard) showEnding();
      else dealNext();
    },
    isLastCard ? ENDING_DELAY : NEXT_CARD_DELAY,
  );
}

function playSurprise({ kind, text, minutes }, minutesBefore) {
  const isBadNews = minutes > 0;
  const amount = Math.abs(minutes);
  shoutMessage(text);
  rollMinutes(minutesBefore, game.plan.minutes);
  flashTimeChange(`${isBadNews ? '+' : '−'}${amount === 60 ? '1 hour' : `${amount} min`}`, isBadNews);
  SURPRISE_ANIMATIONS[kind]();
  announce(`${text} ${isBadNews ? 'Plus' : 'Minus'} ${amount} minutes. Hold time: ${formatMinutes(game.plan.minutes)}`);
}

/** After the last card: somebody is there! */
function playPickup(minutesBefore) {
  shoutMessage('Wait… is that a voice?');
  rollMinutes(minutesBefore, 0);
  flashTimeChange('Click!', false);
  announce('Wait… is that a voice?');
}

/** Redraws when the phone turns or the window changes, but not when a phone's address bar slides away. */
function listenForResize() {
  let width = innerWidth;
  let height = innerHeight;
  let timer = 0;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (innerWidth === width && Math.abs(innerHeight - height) < 4) return;
      width = innerWidth;
      height = innerHeight;
      if (isShowingEnding()) updateLayout();
      else setTheTable();
    }, 150);
  });
}

function listenForKeysAndButtons() {
  page.shredder.addEventListener('click', shredCurrentCard);
  page.playAgain.addEventListener('click', startNewGame);
  page.share.addEventListener('click', shareResult);
  addEventListener('contextmenu', (event) => event.preventDefault());
  addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' || event.repeat) return;
    event.preventDefault();
    shredCurrentCard();
  });
}

/** The home page shows this game in a frame named "demo". There, the page around it still needs to scroll. */
function adjustForHomePage() {
  if (window.name !== 'demo') return;
  document.documentElement.classList.add('is-in-page');
  page.moreGames.target = '_parent';
}

adjustForHomePage();
listenForDrags(shredCurrentCard);
listenForKeysAndButtons();
listenForResize();

Object.assign(game, loadGame());
if (game.plan) setTheTable();
else startNewGame();

/* Works out where everything goes for this screen size. All numbers are pixels. */
import { clamp } from './helpers.js';
import { page } from './page.js';

export const layout = {
  screenWidth: 0,
  screenHeight: 0,
  cardWidth: 0,
  cardHeight: 0,
  cardX: 0, // where the card rests
  cardY: 0,
  slotY: 0, // the shredder's mouth
  outputY: 0, // where the strips come out
  outputHeight: 0,
};

export function updateLayout() {
  const width = innerWidth;
  const height = innerHeight;

  const clockBottom = clamp(width * 0.072, 23, 34) + 20;
  const messageBottom = clockBottom + clamp(height * 0.115, 58, 104);
  const slotY = Math.round(height - clamp(height * 0.27, 160, 230));
  const shredderWidth = Math.min(width * 0.94, 430);

  // The card is as big as it can be and still fit between the message and the shredder.
  const roomForCard = slotY - messageBottom - 34;
  const cardWidth = Math.min(width * 0.82, roomForCard / 1.2, shredderWidth * 0.86, 400);
  const cardHeight = cardWidth * 1.2;

  Object.assign(layout, {
    screenWidth: width,
    screenHeight: height,
    cardWidth,
    cardHeight,
    cardX: (width - cardWidth) / 2,
    cardY: messageBottom + (roomForCard - cardHeight) / 2 + 4,
    slotY,
    outputY: slotY + 66,
    outputHeight: height - slotY - 66,
  });

  page.stage.style.setProperty('--card-width', `${cardWidth}px`);
  page.stage.style.setProperty('--card-height', `${cardHeight}px`);
  page.message.style.top = `${clockBottom + 8}px`;
  page.message.style.height = `${messageBottom - clockBottom - 8}px`;
  page.timeChange.style.top = `${layout.cardY + cardHeight * 0.56}px`;
  page.cardArea.style.height = `${slotY + 14}px`;
  page.output.style.top = `${layout.outputY}px`;
  page.shredder.style.top = `${slotY}px`;
  page.ending.style.top = `${Math.max(20, height * 0.1)}px`;
}

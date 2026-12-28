/*
 * What can happen after a card is shredded.
 *
 * Each kind of surprise has its own animation (surprise-animations.js)
 * and a few things it might say. One message is picked at random.
 *
 *   text     what pops up
 *   minutes  how much it adds to the hold time (a minus number takes time off)
 *
 * Keep every message in one kind on the same side: all adding, or all taking off.
 */
const message = (text, minutes) => ({ text, minutes });

export const SURPRISES = {
  cat: [
    message('The cat hit “hold.”', 15),
    message('The cat ordered lunch.', 10),
    message('The cat is in charge now.', 20),
  ],
  ducks: [
    message('Five ducks cut in line!', 25),
    message('The ducks have a coupon!', 15),
    message('Ducks. Just… ducks.', 10),
  ],
  toast: [message('They went to lunch.', 60), message('Someone made toast.', 20), message('Second breakfast!', 30)],
  plane: [message('You skipped the line!', -30), message('Express lane!', -25)],
  confetti: [
    message('Caller of the day!', -20),
    message('It’s somebody’s birthday!', -10),
    message('They found your file!', -25),
  ],
  flyingClock: [message('Time flies!', -15), message('You get an hour back! Ish!', -20)],
  snail: [message('Your call is moving!', -1), message('Look at it go!', -2), message('We’re speeding things up!', -1)],
};

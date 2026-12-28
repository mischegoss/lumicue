/*
 * Every card in the game.
 *
 *   character  who is on it (see art/characters)
 *   says       what the card says. Keep it under about 32 letters so it fits.
 *   yelps      what it shouts as it goes into the shredder. Keep this short.
 *
 * To add a card, add a line. Nothing else needs to change.
 * House rule: silly, not mean. We tease the phone tree, never the person who works there.
 */
const card = (character, says, yelps) => ({ character, says, yelps });

export const CARDS = [
  card('insuranceBoss', 'Good news! We said no!', 'Not the mustache!'),
  card('insuranceBoss', 'Approved! Just kidding!', 'I was just kidding!'),
  card('insuranceBoss', 'We covered that! In 1987!', 'Take me back!'),
  card('insuranceBoss', 'That’s another department!', 'I AM the department!'),

  card('phone', 'You are caller one million!', 'Please hoooold!'),
  card('phone', 'Your call is important-ish!', 'Was it the music?'),
  card('phone', 'Let me transfer you!', 'Transferring meee!'),
  card('phone', 'All our people are busy!', 'Now I’m busy!'),

  card('pillBottle', 'It’ll be ready in 20 minutes!', 'Make that Thursday!'),
  card('pillBottle', 'We’re out! Try next week!', 'Now I’m out!'),
  card('pillBottle', 'No refills left! Surprise!', 'Refill meee!'),
  card('pillBottle', 'Your doctor never called us!', 'Calling them now!'),

  card('clipboard', 'Be early! We’ll be late!', 'Fill me out again!'),
  card('clipboard', 'Same form! Fourth time!', 'One more copy!'),
  card('clipboard', 'Just 40 quick questions!', 'Question 41!'),

  card('keypad', 'Press 9 to hear this again!', 'Nine! Niiine!'),
  card('keypad', 'Our menu has changed!', 'Changing agaaain!'),
  card('keypad', 'Press 1 for more buttons!', 'Wrong button!'),

  card('boombox', 'Same song. Forever!', 'One more chorus!'),
  card('boombox', 'Please enjoy this flute solo!', 'Not the flute!'),
  card('boombox', 'Now with extra static!', 'Kssshhhhh!'),

  card('fax', 'Can you fax that?', 'What’s an email?!'),
  card('fax', 'We never got your fax!', 'Oh! Here it is!'),
  card('fax', 'Fax it to our other fax!', 'Beeeep boop!'),

  card('robot', 'I heard “purple llama.”', 'Llama! LLAMA!'),
  card('robot', 'Sorry, I didn’t get that!', 'I got THAT!'),
  card('robot', 'Say “yes” to say “no”!', 'Yes! No! Yes!'),
  card('robot', 'I am a real person! Beep!', 'Beep! Busted!'),

  card('laptop', 'Just use the portal!', 'Logging ouuut!'),
  card('laptop', 'The portal is napping!', 'I’m up! I’m up!'),
  card('laptop', 'New message: see message!', 'See meee!'),

  card('envelope', 'This is not a bill!', 'Okay, it’s a bill!'),
  card('envelope', 'You owe us four cents!', 'Keep the change!'),
  card('envelope', 'Your bill for the last bill!', 'Final notice!'),

  card('calendar', 'Next opening: March!', 'April! May! Juuune!'),
  card('calendar', 'We’re open 9:00 to 9:15!', 'We’re closed!'),
  card('calendar', 'Does the year 2041 work?', '2040! Final offer!'),

  card('padlock', 'Wrong password! Try a haiku!', 'It was “password”!'),
  card('padlock', 'Your first pet’s zip code?', 'Fluffy! 90210!'),
  card('padlock', 'Are you a robot?', 'I’M the robot!'),

  card('stamp', 'It’s the only word I know!', 'De-niiied!'),
  card('stamp', 'Needs approval to approve!', 'Approve meee!'),
  card('stamp', 'Wrong shade of blue ink!', 'Ink! Everywhere!'),

  card('alarmClock', 'Just one more minute!', 'Sixty more!'),
  card('alarmClock', 'Your wait is zero-ish!', 'Time’s up!'),
  card('alarmClock', 'We’ll call back by 5! Or 2050!', 'Tick tick tiiick!'),

  card('paperStack', 'Please read all 90 pages!', 'Read page 91!'),
  card('paperStack', 'Use form B to get form B!', 'Form C! Form C!'),

  card('pharmacyBag', 'It’s under another name!', 'Try Steve!'),
  card('pharmacyBag', 'Wrong pharmacy! So close!', 'Other wayyy!'),

  card('mug', 'Everyone’s at lunch!', 'Not my break!'),
  card('mug', 'We’re back at 1! Or 3!', 'Fine! Two!'),

  card('headset', 'How do you spell your name?', 'With two Zs!'),
  card('headset', 'We can only talk to your mom!', 'Put her ooon!'),
  card('headset', 'I’ll need her 19-digit ID!', 'Digit twenty!'),
];

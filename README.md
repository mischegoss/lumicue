# LumiCue

The website for LumiCue: short, snarkily fun, low-tech games for caregivers.

It is plain HTML, CSS and JavaScript. There is nothing to install and no build step. The browser loads these files as they are.

## Where things are

```
public/
  index.html              The home page
  on-hold.html            The On Hold? Shred It! game (also shown inside the home page)

  css/home/               Home page styles: base, frog, sections, sample-cards, form
  css/on-hold/            Game styles: stage, card, shredder, ending

  js/home/
    main.js               Starts everything on the home page
    signup-form.js        The "Let us know" form
    save-signup.js        Sends the form to Firestore
    sample-cards.js       The three cards beside "What is LumiCue?" on big screens
    frog/                 The frog game
      settings.js           Speeds, truck names, messages
      frog-game.js          The rules
      traffic.js            The trucks
      autopilot.js          Plays by itself until someone taps
      drawing.js, sprites.js

  js/on-hold/
    main.js               Runs a game, start to finish. Read this one first.
    content/              The words. Edit these freely.
      cards.js              All the cards
      surprises.js          What can happen after a shred
      humans.js             Who answers at the end
    deck.js, game-plan.js The shuffling
    art/                  The drawings, one file per character
    (everything else)     One job per file, explained at the top

  on-hold-cord.html       Test version of the game with a swinging phone. Not linked from the site.
  js/on-hold-cord/          levels.js (calls and bills), hold-lines.js (what the line says), rewards.js (prizes)

tools/test-calls.cjs      Plays the test version hundreds of times to check how hard it is

firebase.json             Hosting settings
firestore.rules           Who can write to the database, and what
```

## Common changes

**Add a card.** Add one line to `js/on-hold/content/cards.js`:

```js
card('phone', 'What the card says!', 'What it yells!'),
```

Keep the first line under about 32 letters. The house rule is silly, not mean.

**Add a surprise message.** Add a line to `js/on-hold/content/surprises.js`.

**Add a character.** Copy a file in `js/on-hold/art/characters/`, change the drawing, and list it in `index.js` in the same folder.

**Make the frog game easier.** Raise `TRUCK_SPACING` in `js/home/frog/settings.js`.

## See it on your computer

Opening the files by double-clicking will not work, because browsers only load JavaScript modules from a web server. Run this in the project folder, then open the address it shows:

```
firebase serve --only hosting
```

## Put it online

```
firebase deploy --only hosting
```

## How the shuffling works

Each game deals 4 to 7 cards. No character shows up twice in one game, and a card does not come back until the player has been through almost the whole deck. The place in the deck is saved on the player's own device and is never sent anywhere.

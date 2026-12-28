# LumiCue

The website for LumiCue: short, snarkily fun, low-tech games for caregivers.

It is plain HTML, CSS and JavaScript. There is nothing to install and no build step. The browser loads these files as they are.

## Where things are

```
public/
  index.html              The home page
  on-hold.html            The Where's My Code? game (also shown inside the home page)

  css/home/               Home page styles: base, frog, sections, sample-cards, form
  css/on-hold/            Game styles: stage, faces, ending
  css/on-hold-cord/       Game styles: the shelves, the cord, the passcode and the buttons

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

  js/on-hold-cord/        The Where's My Code? game (it began as On Hold, so the files still say so)
    main.js               Runs a game, start to finish. Read this one first.
    rounds.js             The five rounds: who is on the shelves and what they yell
    hold-lines.js         Tips after a miss, and the ending
    passcode.js           Winning a number, and the explosion at the end
    things.js             The nonsense that jumps out: ducks, toast, a sock
    ending.js             The real human
    physics.js, cord.js   How the phone swings

  js/on-hold/             Drawings and parts the game uses
    content/cards.js        The cards shown on the home page
    content/humans.js       Who answers at the end
    art/                    The drawings, one file per character
    (everything else)       One job per file, explained at the top

tools/test-rounds.cjs     Plays the game hundreds of times to check how hard each round is

firebase.json             Hosting settings
firestore.rules           Who can write to the database, and what
```

## Common changes

**Change the words.** Each round's lines are in `js/on-hold-cord/rounds.js`. Tips and the ending are in `js/on-hold-cord/hold-lines.js`.

**Add more nonsense.** Add a drawing to `js/on-hold-cord/things.js`. Keep at least nine.

**Change how often the cord catches on a shelf.** Edit `SNAG_CHANCE` in `js/on-hold-cord/physics.js`. 0 means never.

**Change how fast the hold time drops.** Edit `MINUTES_PER_ROUND` at the top of `js/on-hold-cord/main.js`.

**Add or change a round.** Edit `js/on-hold-cord/rounds.js`, then run `node tools/test-rounds.cjs` to see how hard it is.

**Add a card to the home page.** Add one line to `js/on-hold/content/cards.js`:

```js
card('phone', 'What the card says!', 'What it yells!'),
```

Keep the first line under about 32 letters. The house rule is silly, not mean.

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

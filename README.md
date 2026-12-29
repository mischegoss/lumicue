# LumiCue

The website for LumiCue: short, snarkily fun, low-tech games for caregivers.

It is plain HTML, CSS and JavaScript. There is nothing to install and no build step. The browser loads these files as they are.

## Where things are

```
public/
  index.html              The home page
  help.html               The list of helplines for caregivers
  on-hold.html            The Where's My Code? game (also shown inside the home page)

  css/home/               Home page styles: base, frog, sections, sample-cards, form
  css/on-hold/            Game styles: stage, faces, ending
  css/on-hold-cord/       Game styles: the shelves, the cord, the passcode and the buttons

  js/home/
    main.js               Starts everything on the home page
    signup-form.js        The "Let us know" form
    real-help.js          Hides the "Need help in real life?" section if people ask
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
    rounds.js             The five rounds: the excuse, and who is on the shelves
    hold-lines.js         The ending, and tips for screen readers
    passcode.js           Winning a number, and the explosion at the end
    dial.js               The giant rotary phone at the end
    things.js             The paperwork that jumps out, and the ducks
    ending.js             The real human
    physics.js, cord.js   How the phone swings

  js/on-hold/             Drawings and parts the game uses
    content/cards.js        The cards shown on the home page
    content/humans.js       Who answers at the end
    art/                    The drawings, one file per character
    (everything else)       One job per file, explained at the top

tools/test-rounds.cjs     Plays each round many times to check how hard it is

firebase.json             Hosting settings
firestore.rules           Who can write to the database, and what
```

## Common changes

**Change the words.** Each round shows one line, in `js/on-hold-cord/rounds.js`. The ending is in `js/on-hold-cord/hold-lines.js`.

**Change the list of helplines.** It is in `help.html`, one card each, with the rules for adding one at the top. It must never read like an ad. Check the numbers and hours now and then. It says nobody pays us, so if LumiCue ever gets a sponsor, change those words first. The home page section that points to it can be hidden for one visit (`js/home/real-help.js`).

**Add more paperwork.** Add a drawing to `PAPERWORK` in `js/on-hold-cord/things.js`. Keep at least eight.

**Make the game easier or harder.** Edit `KNOT_COST` in `js/on-hold-cord/physics.js`. It is how much shorter the cord gets with each miss. Then run `node tools/test-rounds.cjs`.

**Change how often the cord catches on a shelf.** Edit `SNAG_CHANCE` in `js/on-hold-cord/physics.js`. 0 means never.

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

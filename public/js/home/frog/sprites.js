/*
 * The frog and the huge bundle he carries, drawn one letter per pixel.
 *   Frog:    g green   d dark green   l light belly   w eye white   k pupil   . nothing
 *   Bundle:  b blue cloth   n dark fold   p pink patch   . nothing
 */
export const FROG_SITTING = [
  '..gg....gg..',
  '.gwwg..gwwg.',
  '.gwkg..gwkg.',
  '.gggggggggg.',
  'gggggggggggg',
  'ggdggggggdgg',
  'gggddddddggg',
  '.gggggggggg.',
  'ggglllllllgg',
  'gg.llllll.gg',
  'g..g....g..g',
  '.gg......gg.',
];

export const FROG_JUMPING = [
  '..gg....gg..',
  '.gwwg..gwwg.',
  'ggwkg..gwkgg',
  'g.gggggggg.g',
  'gggggggggggg',
  '.gdggggggdg.',
  '.ggddddddgg.',
  '.gggggggggg.',
  '.gglllllggg.',
  'gg.llllll.gg',
  'g..........g',
  'gg........gg',
];

export const FROG_COLORS = { g: '#93E84F', d: '#2F6B17', l: '#DDFBC4', w: '#fff', k: '#111' };

/** The load on his head. "Now you're carrying everyone else," says the sign below the game. */
export const BUNDLE = [
  '......bb......bb......',
  '.....bbbbb..bbbbb.....',
  '......bbbnnnnbbb......',
  '...bbbbbbnnnnbbbbb....',
  '.bbbbbbbnbbbbnbbbbbbb.',
  'bbbbbbbnbbbbbbnbbbbbbb',
  'bbpppppbbbbbbbbbbbbbbb',
  'bbpnpnpbbbbbbbbbbbbbbb',
  'bbpppppbbbbbbbpppppbbb',
  'bbpnpnpbbbbbbbpnpnpbbb',
  'bbpppppbbbbbbbpppppbbn',
  'nbbbbbbbbbbbbbbbbbbbnn',
  '.nnnnnnnnnnnnnnnnnnnn.',
];

export const BUNDLE_COLORS = { b: '#5B8DEF', n: '#2B4FA3', p: '#FFB3C7' };

/*
 * The frog, drawn one letter per pixel.
 *   g green   d dark green   l light belly   w eye white   k pupil   . nothing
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

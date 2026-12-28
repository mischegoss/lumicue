/*
 * The people who finally answer the phone. One is picked at random per game.
 * To add someone, copy a block and change the name and colors.
 */
export const HUMANS = [
  {
    name: 'Linda',
    skin: '#A86A42',
    neck: '#8D5533',
    hair: '#D9D4EE',
    brows: '#8E86B5',
    shirt: '#FF7FA8',
    glasses: '#E8425A',
  },
  {
    name: 'Doug',
    skin: '#F2B98F',
    neck: '#D99A6E',
    hair: '#C4622D',
    brows: '#8A3F17',
    shirt: '#7BE3A0',
    glasses: '#1D6FD8',
  },
  {
    name: 'Priya',
    skin: '#B9794A',
    neck: '#9A5F36',
    hair: '#4A2F5C',
    brows: '#33203F',
    shirt: '#FFE14D',
    glasses: '#0E8A4F',
  },
  {
    name: 'Marcus',
    skin: '#7A4A2E',
    neck: '#623920',
    hair: '#3A2A26',
    brows: '#2A1D1A',
    shirt: '#8FD8FF',
    glasses: '#FF8A1F',
  },
  {
    name: 'Rosa',
    skin: '#D99A6C',
    neck: '#BD7F52',
    hair: '#8A4B2A',
    brows: '#5E2F17',
    shirt: '#C9A9FF',
    glasses: '#E8425A',
  },
  {
    name: 'Gus',
    skin: '#F6CDB0',
    neck: '#DDAC8B',
    hair: '#FFFFFF',
    brows: '#A9A3C4',
    shirt: '#FFC27A',
    glasses: '#7A4AD0',
  },
];

/* {name} and {shreds} are filled in by the game. */
export const ENDINGS = [
  'It only took {shreds} shreds. We love {name}.',
  '{shreds} shreds later, it’s {name}! We love {name}.',
  '{name} picked up after {shreds} shreds. Nobody move.',
  '{name} says “How can I help?” It took {shreds} shreds.',
];

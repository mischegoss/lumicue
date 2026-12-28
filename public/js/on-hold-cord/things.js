/*
 * What jumps out when you win a number: paperwork, plus one thing that has no business being there.
 * Win an 8 and you get seven pieces of paperwork and one oddball.
 * Which oddball goes with which round is in rounds.js.
 */
const INK = '#1D1147';
const LINE = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const eyes = (x1, x2, y) => `<circle cx="${x1}" cy="${y}" r="5" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="5" fill="${INK}"/>`;
const words = (text, x, y, size, color = INK) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}">${text}</text>`;
const rows = (path) => `<path d="${path}" fill="none" stroke="#A9A2CF" stroke-width="5" stroke-linecap="round"/>`;

/** To add one: a name and a drawing. Keep at least eight, so a 9 never repeats itself. */
export const PAPERWORK = {
  // It just keeps going.
  endlessForm: `<svg viewBox="0 0 100 120">
      <path d="M20 6H80V98H20Z" fill="#fff" ${LINE}/>
      <rect x="11" y="88" width="78" height="26" rx="13" fill="#E4E0F5" ${LINE}/>
      <path d="M76 107a6 6 0 1 1 6-6" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      ${rows('M32 56H68M32 71H60')}
      ${eyes(40, 60, 24)}<path d="M42 38q8-7 16 0" fill="none" ${LINE}/>
    </svg>`,

  pageOne: `<svg viewBox="0 0 100 100">
      <path d="M26 6H92V84H26Z" fill="#C9C3E6" ${LINE}/>
      <path d="M17 11H84V90H17Z" fill="#E4E0F5" ${LINE}/>
      <path d="M8 16H76V95H8Z" fill="#fff" ${LINE}/>
      ${words('PAGE 1', 42, 49, 18)}${words('OF 47', 42, 76, 22, '#D3203A')}
    </svg>`,

  // It is a bill.
  notABill: `<svg viewBox="0 0 100 100">
      <path d="M16 5H84V95H16Z" fill="#D9F7E3" ${LINE}/>
      ${words('$$$', 50, 34, 26, '#0E7A45')}${rows('M28 82H72')}
      <g transform="rotate(-10 50 58)"><rect x="4" y="43" width="92" height="28" rx="5" fill="#D3203A" ${LINE}/>
      ${words('NOT A BILL', 50, 64, 15.5, '#fff')}</g>
    </svg>`,

  signHere: `<svg viewBox="0 0 110 80">
      <path d="M36 8H104V72H36L6 40Z" fill="#FFE14D" ${LINE}/>
      ${words('SIGN', 68, 39, 25)}${words('HERE', 68, 63, 23)}
    </svg>`,

  // A fax of a fax of a fax.
  faxOfAFax: `<svg viewBox="0 0 100 100">
      <path d="M8 5H92V95H8Z" fill="#fff" ${LINE}/>
      ${words('FAX', 50, 29, 22)}
      <g transform="rotate(5 50 62)"><path d="M23 36H77V88H23Z" fill="#DDD8EE" ${LINE}/>${words('FAX', 50, 53, 15)}
      <g transform="rotate(7 50 70)"><path d="M36 59H64V83H36Z" fill="#B4ADCF" stroke="${INK}" stroke-width="4"/>${words('FAX', 50, 75, 10)}</g></g>
    </svg>`,

  // For one pack of gum.
  receipt: `<svg viewBox="0 0 90 130">
      <path d="M22 6H70Q62 34 70 62T70 120L62 112L54 122L46 112L38 122L30 112L22 120Q30 90 22 62T22 6Z" fill="#fff" ${LINE}/>
      ${rows('M36 56H56M37 70H58M39 84H50M38 98H56')}
      ${eyes(37, 55, 24)}<path d="M39 37q7 7 14 0" fill="none" ${LINE}/>
    </svg>`,

  appointment: `<svg viewBox="0 0 110 84">
      <path d="M6 6H104V78H6Z" fill="#8FD8FF" ${LINE}/>
      ${words('SEE YOU', 55, 33, 19)}${words('8 TO 5', 55, 64, 26)}
    </svg>`,

  insuranceCard: `<svg viewBox="0 0 110 80">
      <rect x="5" y="6" width="100" height="68" rx="10" fill="#7BE3A0" ${LINE}/>
      <path d="M7 22H103" stroke="${INK}" stroke-width="10"/>
      ${words('COVERED', 55, 49, 18.5)}${words('(ISH)', 55, 67, 15)}
    </svg>`,

  // There is nothing in it.
  folder: `<svg viewBox="0 0 110 90">
      <path d="M6 82V12H42L52 24H104V82Z" fill="#FF8A1F" ${LINE}/>
      <path d="M6 82V34H104V82Z" fill="#FFC27A" ${LINE}/>
      ${words('IMPORTANT', 55, 65, 15.5)}
    </svg>`,
};

export const ODDBALLS = {
  duck: `<svg viewBox="0 0 90 90">
    <path d="M10 48Q22 58 34 50Q26 38 32 24Q40 8 58 14Q74 20 70 38Q84 52 72 70Q62 82 38 80Q10 78 10 48Z" fill="#FFE14D" stroke="#1D1147" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M69 27L88 32L70 40Z" fill="#FF8A1F" stroke="#1D1147" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="56" cy="28" r="5" fill="#1D1147"/>
    <path d="M34 60q14 10 24-4" fill="none" stroke="#1D1147" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  cat: `<svg viewBox="0 0 120 110">
    <path d="M92 92Q118 88 110 62Q106 50 114 44" fill="none" stroke="#1D1147" stroke-width="17" stroke-linecap="round"/>
    <path d="M92 92Q118 88 110 62Q106 50 114 44" fill="none" stroke="#FF9A3D" stroke-width="9" stroke-linecap="round"/>
    <path d="M22 104Q14 60 24 46L20 10L44 26H66L90 10L86 46Q96 62 92 104Z" fill="#FF9A3D" stroke="#1D1147" stroke-width="5" stroke-linejoin="round"/>
    <path d="M48 28v11M56 28v14M64 28v11" stroke="#D9640A" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 52h16M64 52h16" stroke="#1D1147" stroke-width="6" stroke-linecap="round"/>
    <path d="M50 62h12l-6 7z" fill="#FF7FA8" stroke="#1D1147" stroke-width="3"/>
    <path d="M46 74q5 4 10-3q5 7 10 3M12 60l16 3M12 72l16-3M100 60l-16 3M100 72l-16-3" fill="none" stroke="#1D1147" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  toast: `<svg viewBox="0 0 90 90">
    <path d="M14 38Q4 12 28 10H62Q86 12 76 38V74Q76 82 68 82H22Q14 82 14 74Z" fill="#F6C27A" stroke="#8A4B16" stroke-width="7"/>
    <circle cx="35" cy="42" r="5" fill="#1D1147"/>
    <circle cx="55" cy="42" r="5" fill="#1D1147"/>
    <path d="M35 55q10 10 20 0" fill="none" stroke="#1D1147" stroke-width="5" stroke-linecap="round"/>
  </svg>`,

  sock: `<svg viewBox="0 0 100 100">
      <path d="M34 8H74V52Q74 60 66 66L40 88Q24 98 12 84T20 60L34 48Z" fill="#7BE3A0" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M35 24H73" stroke="#fff" stroke-width="9"/><path d="M34 8H74V18H34Z" fill="#FF7FA8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${eyes(46, 63, 44)}<path d="M48 56q7 6 13 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,

  banana: `<svg viewBox="0 0 100 100">
      <path d="M78 10L88 16Q100 74 44 90Q16 96 8 78Q60 80 72 22Z" fill="#FFE14D" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      ${eyes(56, 74, 56)}<path d="M54 68q8 6 14-2" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
    </svg>`,
};

/*
 * Things that can pop out of the shredder. Each one is a complete SVG picture.
 * What they do is in surprise-animations.js. What they say is in on-hold-cord/rewards.js.
 */
export const SURPRISE_ART = {
  // Lunch.
  toast: `<svg viewBox="0 0 90 90">
    <path d="M14 38Q4 12 28 10H62Q86 12 76 38V74Q76 82 68 82H22Q14 82 14 74Z" fill="#F6C27A" stroke="#8A4B16" stroke-width="7"/>
    <circle cx="35" cy="42" r="5" fill="#1D1147"/>
    <circle cx="55" cy="42" r="5" fill="#1D1147"/>
    <path d="M35 55q10 10 20 0" fill="none" stroke="#1D1147" stroke-width="5" stroke-linecap="round"/>
  </svg>`,

  // One of five.
  duck: `<svg viewBox="0 0 90 90">
    <path d="M10 48Q22 58 34 50Q26 38 32 24Q40 8 58 14Q74 20 70 38Q84 52 72 70Q62 82 38 80Q10 78 10 48Z" fill="#FFE14D" stroke="#1D1147" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M69 27L88 32L70 40Z" fill="#FF8A1F" stroke="#1D1147" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="56" cy="28" r="5" fill="#1D1147"/>
    <path d="M34 60q14 10 24-4" fill="none" stroke="#1D1147" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  // Sat on the button.
  cat: `<svg viewBox="0 0 120 110">
    <path d="M92 92Q118 88 110 62Q106 50 114 44" fill="none" stroke="#1D1147" stroke-width="17" stroke-linecap="round"/>
    <path d="M92 92Q118 88 110 62Q106 50 114 44" fill="none" stroke="#FF9A3D" stroke-width="9" stroke-linecap="round"/>
    <path d="M22 104Q14 60 24 46L20 10L44 26H66L90 10L86 46Q96 62 92 104Z" fill="#FF9A3D" stroke="#1D1147" stroke-width="5" stroke-linejoin="round"/>
    <path d="M48 28v11M56 28v14M64 28v11" stroke="#D9640A" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 52h16M64 52h16" stroke="#1D1147" stroke-width="6" stroke-linecap="round"/>
    <path d="M50 62h12l-6 7z" fill="#FF7FA8" stroke="#1D1147" stroke-width="3"/>
    <path d="M46 74q5 4 10-3q5 7 10 3M12 60l16 3M12 72l16-3M100 60l-16 3M100 72l-16-3" fill="none" stroke="#1D1147" stroke-width="4" stroke-linecap="round"/>
  </svg>`,

  // A paper plane.
  plane: `<svg viewBox="0 0 110 80">
    <path d="M4 36L106 6L62 74L46 48Z" fill="#fff" stroke="#1D1147" stroke-width="5" stroke-linejoin="round"/>
    <path d="M46 48L106 6L40 66Z" fill="#C9C3E6" stroke="#1D1147" stroke-width="5" stroke-linejoin="round"/>
  </svg>`,

  // Time, flying.
  flyingClock: `<svg viewBox="0 0 150 100">
    <g fill="#fff" stroke="#1D1147" stroke-width="5" stroke-linejoin="round">
    <path d="M40 52Q6 60 4 26Q18 32 22 28Q20 14 26 8Q44 22 48 40Z"/>
    <path d="M110 52Q144 60 146 26Q132 32 128 28Q130 14 124 8Q106 22 102 40Z"/>
    </g>
    <circle cx="75" cy="54" r="38" fill="#FF7FA8" stroke="#1D1147" stroke-width="5"/>
    <circle cx="75" cy="54" r="29" fill="#fff"/>
    <circle cx="65" cy="48" r="4.5" fill="#1D1147"/>
    <circle cx="85" cy="48" r="4.5" fill="#1D1147"/>
    <path d="M64 60q11 11 22 0" fill="none" stroke="#1D1147" stroke-width="5" stroke-linecap="round"/>
  </svg>`,

  // Your call, moving.
  snail: `<svg viewBox="0 0 130 90">
    <path d="M8 82Q4 74 16 72H84Q92 70 92 54Q92 38 104 38T118 52Q120 82 92 82Z" fill="#7BE3A0" stroke="#1D1147" stroke-width="5" stroke-linejoin="round"/>
    <path d="M99 40L94 18M110 40L118 20" stroke="#1D1147" stroke-width="5" stroke-linecap="round"/>
    <circle cx="94" cy="15" r="7" fill="#fff" stroke="#1D1147" stroke-width="4"/>
    <circle cx="119" cy="17" r="7" fill="#fff" stroke="#1D1147" stroke-width="4"/>
    <path d="M100 60q6 6 12 0" fill="none" stroke="#1D1147" stroke-width="4" stroke-linecap="round"/>
    <circle cx="50" cy="44" r="31" fill="#FF8A1F" stroke="#1D1147" stroke-width="5"/>
    <path d="M50 46q-6-2-4-8t12-3 5 17-22 3-3-28" fill="none" stroke="#1D1147" stroke-width="5" stroke-linecap="round"/>
  </svg>`,
};

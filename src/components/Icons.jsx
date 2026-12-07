const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', viewBox: '0 0 24 24', 'aria-hidden': true, focusable: 'false' };

export const IconSearch = (p) => (<svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>);
export const IconBag = (p) => (<svg {...base} {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>);
export const IconHeart = ({ filled, ...p }) => (<svg {...base} {...p} fill={filled ? 'currentColor' : 'none'}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>);
export const IconClose = (p) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconMenu = (p) => (<svg {...base} {...p}><path d="M4 8h16M4 16h16" /></svg>);
export const IconArrow = (p) => (<svg {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconArrowLeft = (p) => (<svg {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>);
export const IconPlus = (p) => (<svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const IconMinus = (p) => (<svg {...base} {...p}><path d="M5 12h14" /></svg>);
export const IconPlay = (p) => (<svg {...base} {...p}><path d="M8 5v14l11-7L8 5Z" fill="currentColor" /></svg>);
export const IconPause = (p) => (<svg {...base} {...p}><path d="M8 5v14M16 5v14" strokeWidth="2.5" /></svg>);
export const IconExpand = (p) => (<svg {...base} {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>);
export const IconRuler = (p) => (<svg {...base} {...p}><path d="M3 15 15 3l6 6L9 21l-6-6Z" /><path d="m7 11 2 2M10 8l2 2M13 5l2 2" /></svg>);
export const IconUpload = (p) => (<svg {...base} {...p}><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>);
export const IconCheck = (p) => (<svg {...base} {...p}><path d="m5 12 4.5 4.5L19 7" /></svg>);
export const IconGrid = ({ cols = 4, ...p }) => (
  <svg {...base} {...p}>
    {cols === 2 ? (<><rect x="4" y="4" width="7" height="16" /><rect x="13" y="4" width="7" height="16" /></>) : (<><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><rect x="14" y="14" width="6" height="6" /></>)}
  </svg>
);
export const IconTruck = (p) => (<svg {...base} {...p}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></svg>);
export const IconSound = ({ muted, ...p }) => (<svg {...base} {...p}><path d="M4 9v6h4l5 4V5L8 9H4Z" />{muted ? <path d="m17 9 4 6M21 9l-4 6" /> : <path d="M17 8a5 5 0 0 1 0 8" />}</svg>);

/* Accessibility glyphs */
export const IconAccessibility = (p) => (
  <svg {...base} strokeWidth="1.6" {...p}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="7" r="1.3" fill="currentColor" />
    <path d="M7 9.5c3.3 1 6.7 1 10 0M12 10.5V14m0 0-2.5 4.5M12 14l2.5 4.5" />
  </svg>
);
export const IconContrast = (p) => (<svg {...base} {...p}><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" /></svg>);
export const IconDrop = (p) => (<svg {...base} {...p}><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" /></svg>);
export const IconEye = (p) => (<svg {...base} {...p}><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></svg>);
export const IconText = (p) => (<svg {...base} {...p}><path d="M4 7V5h10v2M9 5v14M7 19h4M14 12v-1h6v1M17 11v8M15.5 19h3" /></svg>);
export const IconMotion = (p) => (<svg {...base} {...p}><path d="M3 12h4M5 7h6M5 17h6" /><circle cx="16" cy="12" r="4" /></svg>);
export const IconKeyboard = (p) => (<svg {...base} {...p}><rect x="2.5" y="6" width="19" height="12" rx="1.5" /><path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M7 14h10" /></svg>);
export const IconVoice = (p) => (<svg {...base} {...p}><path d="M4 9v6h4l5 4V5L8 9H4Z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>);
export const IconLink = (p) => (<svg {...base} {...p}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>);
export const IconGuide = (p) => (<svg {...base} {...p}><path d="M3 10h18v4H3zM6 6h12M6 18h12" /></svg>);
export const IconDyslexia = (p) => (<svg {...base} {...p}><path d="M5 18 9.5 6h1L15 18M6.6 14h7.3" /><path d="M17 18v-5.5a2 2 0 0 1 4 0V18" /></svg>);
export const IconReset = (p) => (<svg {...base} {...p}><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg>);

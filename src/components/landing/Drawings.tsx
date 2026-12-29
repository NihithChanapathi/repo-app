// Simple drawings standing in for photos on the landing page. They are examples, not real listings.
const frame = {
  viewBox: "0 0 200 200",
  preserveAspectRatio: "xMidYMid slice",
  "aria-hidden": true,
  focusable: false,
} as const;

function Lamp() {
  return (
    <svg {...frame}>
      <path fill="#c9a685" d="M0 0h200v200H0z" />
      <path fill="#a98563" d="M0 150h200v50H0z" />
      <circle cx="72" cy="86" r="46" fill="#e9cfa6" opacity=".55" />
      <path d="M124 152V92L88 60" fill="none" stroke="#33261f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M98 40 58 58 52 88 104 62Z" fill="#33261f" />
      <rect x="96" y="148" width="56" height="9" rx="4" fill="#33261f" />
    </svg>
  );
}

function Fridge() {
  return (
    <svg {...frame}>
      <path fill="#aab39c" d="M0 0h200v200H0z" />
      <path fill="#89937b" d="M0 162h200v38H0z" />
      <rect x="58" y="42" width="84" height="124" rx="7" fill="#efe9dd" />
      <path d="M58 84h84" stroke="#b9b09f" strokeWidth="3" />
      <path d="M69 56v16M69 96v24" stroke="#6e665a" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function Tickets() {
  const stub = (
    <>
      <rect width="124" height="56" rx="4" fill="#f6f1e6" />
      <path d="M90 2v52" stroke="#8f9aa3" strokeWidth="3" strokeDasharray="5 5" />
      <path fill="#3b4750" d="M12 14h56v8H12z" />
      <path fill="#98a1a8" d="M12 30h38v6H12z" />
    </>
  );
  return (
    <svg {...frame}>
      <path fill="#8f9aa3" d="M0 0h200v200H0z" />
      <g transform="rotate(-12 100 100) translate(38 52)">{stub}</g>
      <g transform="rotate(6 100 120) translate(42 98)">{stub}</g>
    </svg>
  );
}

function Jacket() {
  return (
    <svg {...frame}>
      <path fill="#d5c3a1" d="M0 0h200v200H0z" />
      <path d="M100 22c0-9 13-8 12 1-1 6-12 6-12 15" fill="none" stroke="#4a3f33" strokeWidth="4" strokeLinecap="round" />
      <path d="M78 46 46 62 30 132l22 6 8-34v66h80v-66l8 34 22-6-16-70-32-16c-8 12-36 12-44 0Z" fill="#4f6152" />
      <path d="M100 56v114" stroke="#364539" strokeWidth="3" />
      <path d="M70 126h18M112 126h18" stroke="#364539" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function Chair() {
  return (
    <svg {...frame}>
      <path fill="#b98f7d" d="M0 0h200v200H0z" />
      <path fill="#9a7161" d="M0 158h200v42H0z" />
      <rect x="66" y="34" width="68" height="68" rx="12" fill="#2f3a42" />
      <path d="M100 100v14" stroke="#1f272d" strokeWidth="8" />
      <rect x="56" y="110" width="88" height="17" rx="8" fill="#2f3a42" />
      <path d="M100 126v28M66 164l34-12 34 12" fill="none" stroke="#1f272d" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="66" cy="168" r="6" fill="#1f272d" />
      <circle cx="134" cy="168" r="6" fill="#1f272d" />
    </svg>
  );
}

function ParkingPass() {
  return (
    <svg {...frame}>
      <path fill="#7f8f93" d="M0 0h200v200H0z" />
      <g transform="rotate(7 100 100)">
        <path d="M66 26h68a8 8 0 0 1 8 8v132a8 8 0 0 1-8 8H66a8 8 0 0 1-8-8V80h14a16 16 0 1 0 0-32H58V34a8 8 0 0 1 8-8Z" fill="#f3ecdf" />
        <path d="M88 138V92h16a14 14 0 0 1 0 28H88" fill="none" stroke="#78322a" strokeWidth="10" strokeLinejoin="round" />
        <path d="M78 156h44" stroke="#b9b09f" strokeWidth="5" />
      </g>
    </svg>
  );
}

export const DRAWINGS = {
  lamp: Lamp,
  fridge: Fridge,
  tickets: Tickets,
  jacket: Jacket,
  chair: Chair,
  parking: ParkingPass,
};
export type DrawingName = keyof typeof DRAWINGS;

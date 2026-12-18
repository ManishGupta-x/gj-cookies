// Small ink drawings, in the same colour as the pairing illustration.
const flour = (
  <>
    <path d="M14 13 9 5q4-2 8 0t8 0q3-2 6 0l-5 8M17 12l-1-4m7 4 1-4M13 13h14q2 1 0 3H13q-2-2 0-3Z" />
    <path d="M14 16C8 20 4 29 7 34q2 3 13 3t13-3c3-5-1-14-7-18M20 33v-8m0 5q-5 0-6-5 5 0 6 5Zm0 0q5 0 6-5-5 0-6 5Zm0-5q-4-3 0-6 4 3 0 6Z" />
  </>
);

const drawings = {
  Jowar: (
    <>
      <path d="M4 21h32c-1 8-7 14-16 14S5 29 4 21ZM9 25q2 4 6 5m-2 6h14" />
      {[[9,18],[16,18],[23,18],[30,18],[13,12],[20,12],[27,12],[17,6],[24,6]].map(([x,y]) =>
        <circle key={x + '-' + y} cx={x} cy={y} r="3" />)}
    </>
  ),
  Ragi: (
    <>
      <path d="M13 37q7-8 8-17M17 31Q5 29 5 18q8 3 12 13Zm0 0q8-9 18-5-9 7-18 5Z" />
      {[[-55,12],[-28,15],[0,17],[28,15],[55,12]].map(([angle, length]) =>
        <g key={angle} transform={`translate(21 20) rotate(${angle})`}>
          <rect x="-2" y={-length} width="4" height={length - 2} rx="2" />
          <path d="M0-2V0m-2-7h2m0 3h2" />
        </g>)}
    </>
  ),
  'Sharbati atta': flour,
  Atta: flour,
  Oats: (
    <>
      {['translate(11 14) rotate(-28)', 'translate(28 13) rotate(40)', 'translate(21 30) rotate(75)'].map(t =>
        <g key={t} transform={t}>
          <path d="M1-10C6-10 7-5 6 1S4 10 0 10s-7-6-6-11 2-9 7-9Z" />
          <path d="M1-7Q-2-4 0 6m3-9v4" />
        </g>)}
    </>
  ),
  Butter: (
    <path d="m4 18 19-10 13 6-19 11-13-7Zm0 0v8l13 7 19-11v-8M17 25v8M9 15l13 7v8M14 13l13 6M7 23l3 1.5" />
  ),
  Jaggery: (
    <path d="M10 17 12 8q7-6 15-1l3 11M12 8q5 5 15-1M4 31l2-11 8-3 7 5-1 11-9 3-7-5Zm2-11 7 5 8-3m-8 3-2 11M21 21l9-3 6 6-1 9-10 2-5-4m1-10 6 5 9-2m-9 2-2 9M17 27v1m14 1v1M8 27v1m14-14h1" />
  ),
  Coconut: (
    <>
      <g transform="rotate(-24 20 20)">
        <ellipse cx="20" cy="16" rx="16" ry="9" />
        <ellipse cx="20" cy="16" rx="12" ry="5.5" />
        <path d="M4 16c0 23 32 23 32 0M9 23l3 5m3-3 1 4m14-6-3 5" />
      </g>
    </>
  ),
  Sugar: (
    <path d="m4 22 8-4 8 4-8 5-8-5Zm0 0v9l8 5 8-4V22m-8 5v9m8-14 8-4 8 4-8 5-8-5Zm0 10 8 4 8-5v-9m-8 5v9M12 18V9l8-5 8 5v9M12 9l8 5 8-5m-8 5v8" />
  ),
};

export default function IngredientIcon({ name }) {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {drawings[name] || flour}
    </svg>
  );
}

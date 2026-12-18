// A single definition shared by every wheat illustration on the page.
export default function Grain() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <g id="wheat">
          <path d="M0 600 Q-16 415 0 210 V0 M0 420 Q-24 303 -122 254 Q-37 315 0 461 M-4 334 Q12 257 92 188 Q25 265 -4 367" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} transform={`translate(0 ${i * 24 + 48}) scale(${.72 + i * .04})`}
              d="M0 0Q-2-30 31-55Q33-20 0 0L31-55 45-97M0 0Q2-30-31-55Q-33-20 0 0L-31-55-45-97" />
          ))}
          <path d="M0 35 Q-18 9 0 -21 Q18 9 0 35 M0 -21 V-75" />
        </g>
      </defs>
    </svg>
  );
}

// Fine botanical linework at the edges of the range, behind the copy and the cookie.
function Grain({ transform }) {
  return (
    <g transform={transform}>
      <path d="M0 600 Q-16 415 0 210 V0 M0 420 Q-24 303 -122 254 Q-37 315 0 461 M-4 334 Q12 257 92 188 Q25 265 -4 367" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`translate(0 ${i * 24 + 48}) scale(${.72 + i * .04})`}>
          {[-1, 1].map(side => (
            <path key={side} transform={`scale(${side} 1)`} d="M0 0 Q-2 -30 31 -55 Q33 -20 0 0 M0 0 L31 -55 L45 -97" />
          ))}
        </g>
      ))}
      <path d="M0 35 Q-18 9 0 -21 Q18 9 0 35 M0 -21 V-75" />
    </g>
  );
}

export default function RangeArt({ coconut }) {
  return (
    <svg className="range-art" viewBox="0 0 580 680" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      <Grain transform="translate(185 84) rotate(18)" />
      <Grain transform="translate(365 204) rotate(36) scale(.9)" />
      {coconut && (
        <g transform="translate(270 525) rotate(-24)">
          <ellipse rx="175" ry="99" />
          <ellipse rx="134" ry="71" />
          <path d="M-175 0 C-181 250 181 250 175 0 M-134 0 Q0 -95 134 0" />
          {Array.from({ length: 15 }, (_, i) => {
            const x = (i - 7) * 22;
            const y = 99 * Math.sqrt(1 - (x / 175) ** 2);
            return <path key={i} d={`M${x} ${y + 6} q${-x * .05} 36 ${-x * .2} 58`} />;
          })}
        </g>
      )}
    </svg>
  );
}

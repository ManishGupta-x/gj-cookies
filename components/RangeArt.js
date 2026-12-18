// Fine botanical linework at the edges of the range, behind the copy and the cookie.
export default function RangeArt({ coconut }) {
  return (
    <svg className="range-art" viewBox="0 0 580 680" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
      <use href="#wheat" transform="translate(185 84) rotate(18)" />
      <use href="#wheat" transform="translate(365 204) rotate(36) scale(.9)" />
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

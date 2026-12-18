import { memo } from 'react';
import Image from 'next/image';
import { ingredientSheet, shimlaSketch } from '@/lib/images';

// Sprite, tile in the 4×4 sheet, size, then desktop and portrait coordinates.
const pieces = [
  ['oats', 0, 6, 11, 28, 11, 20],
  ['jaggery', 11, 4, 21, 65, 7, 56],
  ['ragi', 9, 3.4, 30, 15, 34, 13],
  ['oats', 5, 4, 78, 20, 78, 18],
  ['jaggery', 8, 7, 91, 54, 96, 65],
  ['wheat', 5, 5, 83, 73, 83, 80],
  ['wheat', 2, 3.2, 10, 57, 4, 40],
  ['oats', 10, 4.3, 66, 79, 52, 81],
  ['ragi', 12, 2.7, 29, 78, 19, 77],
  ['oats', 5, 8, 3, 76, 3, 70],
  ['oats', 3, 7, 98, 18, 100, 12],
  ['ragi', 11, 3, 72, 61, 90, 48],
  ['wheat', 1, 3.2, 50, 12, 56, 17],
  ['ragi', 8, 2.5, 15, 68, 15, 83],
  ['oats', 2, 3.3, 92, 36, 95, 29],
  ['wheat', 9, 3.5, 28, 55, 37, 81],
];

// Reuse one grain cluster to build the branching heads of sorghum.
function SunsetField() {
  return (
    <div className="hero-field">
      <div className="setting-sun" />
      <svg className="foothills" viewBox="0 0 1440 400" preserveAspectRatio="none">
        <defs>
          <g id="grain-tip" strokeWidth="1">
            <path d="M0 32Q-1 9 0 0M0 24L-8 10M0 19L8 5" fill="none" />
            <circle r="5" /><circle cx="-7" cy="9" r="5.5" /><circle cx="7" cy="6" r="5" />
            <circle cy="12" r="5" /><circle cx="6" cy="18" r="4.5" /><circle cx="-5" cy="21" r="4.5" />
          </g>
          <g id="sorghum" fill="currentColor" stroke="currentColor">
            <path d="M0 7Q9 130 0 200T12 625" fill="none" strokeWidth="4" />
            <path d="M-1 236Q9 132 104 120C49 137 16 182 -2 270M-3 309Q-23 220 -117 197Q-22 236 -3 356M-3 383Q50 266 149 285Q58 271 -2 417" />
            <use href="#grain-tip" />
            {Array.from({ length: 6 }, (_, i) => (
              <g key={i} transform={`translate(2 ${i * 17 + 20}) scale(${[.56, .81, .97, 1.16, 1.04, .8][i]} 1)`}>
                <path d="M0 39Q-20 30 -23 0M0 40Q20 20 22 -6" strokeWidth="2" fill="none" />
                <use href="#grain-tip" transform={`translate(-26 ${i % 2 ? -12 : -4}) rotate(-17)`} />
                <use href="#grain-tip" transform={`translate(24 ${i % 2 ? -7 : -14}) rotate(19)`} />
                <use href="#grain-tip" transform={`translate(${i % 2 ? 9 : -8} 0) rotate(${i % 2 ? 18 : -18})`} />
              </g>
            ))}
          </g>
        </defs>
        <path fill="#ce5b29" d="M0 52Q96 56 206 98T385 123Q517 97 624 136T900 109Q982 83 1080 97T1250 73Q1360 28 1440 34V400H0Z" />
        <path fill="#9e3e22" d="M0 64C187 50 295 195 496 157S740 103 877 151S1206 68 1440 98V400H0Z" />
        <path fill="#662718" d="M0 105C290 105 337 219 631 210S1010 160 1177 173Q1321 180 1440 128V400H0Z" />
        <path fill="#3c1a10" d="M0 143C161 164 355 268 724 253S1220 190 1440 176V400H0Z" />
      </svg>
      {[0, 1].map(side => (
        <svg className="sorghum" key={side} viewBox="0 0 360 580" preserveAspectRatio="none">
          <use href="#sorghum" transform={`translate(${side ? "221 260" : "203 215"}) rotate(16) scale(.7)`} opacity=".53" />
          <use href="#sorghum" transform={`translate(32 ${side ? 152 : 111}) rotate(-8) scale(.92)`} opacity=".76" />
          <use href="#sorghum" transform={`translate(134 ${side ? 6 : 46}) rotate(10)`} />
          <use href="#sorghum" transform={`translate(${side ? "277 346" : "298 315"}) rotate(28) scale(.8)`} />
        </svg>
      ))}
      {Array.from({ length: 30 }, (_, i) => (
        <i key={i} className="glint" style={{
          left: (i * 61.58 + 3) % 100 + '%', top: 9 + (i * 24.1 + 3) % 58 + '%',
          width: i % 6 ? 2 + i % 3 : 10 + i % 7, animationDelay: -i * .79 + 's',
        }} />
      ))}
    </div>
  );
}

function CoconutArt() {
  return (
    <svg className="coconut-palm" viewBox="0 0 320 300" fill="currentColor">
      <path d="M177 145Q255 171 339 277L328 320Q264 211 177 145Z" />
      <path d="M165 132C111 113 104 44 161 2L163 41L148 57L163 51L164 79L144 91L165 88Z" />
      <path d="M174 130C177 67 243 37 307 71L265 89L244 79L253 94L225 106L201 91L214 111Z" />
      <path d="M182 138C226 109 294 124 323 195L278 178L269 157L266 173L235 161L231 141L224 157Z" />
      <path d="M165 150C153 206 184 257 250 267L226 230L204 226L220 220L202 191L181 187L195 181Z" />
      <path d="M152 149C86 160 58 232 102 294L115 251L99 223L119 236L129 205L116 187L134 194Z" />
      <path d="M154 137C111 88 34 99 3 177L48 165L60 137L63 161L89 154L105 129L103 151Z" />
    </svg>
  );
}

function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <SunsetField />
      <div className="hero-hills">
        <Image src={shimlaSketch} alt="" fetchPriority="low" />
        <CoconutArt />
      </div>
      <div className="hero-pieces">
        {pieces.map(([id, tile, size, x, y, px, py], i) => (
          <div className="swing" key={i} style={{
            '--x': x + '%', '--y': y + '%', '--px': px + '%', '--py': py + '%',
            '--size': size + 'cqw', '--lag': (i * 37) % 230 + 'ms',
            '--photo': ingredientSheet(id), '--tilt': i * 47 + 'deg',
            '--tile': `${(tile % 4) * 100 / 3}% ${Math.floor(tile / 4) * 100 / 3}%`,
          }}>
            <i className="glint" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(HeroArt);

import React from 'react';

const SIDE_POSES = ['down', 'up', 'tuck'];

const ARROWS = {
  'tilt-right': 'M150 34 Q196 44 214 84',
  'tilt-left': 'M90 34 Q44 44 26 84',
  'turn-right': 'M92 26 Q150 4 192 40',
  'turn-left': 'M148 26 Q90 4 48 40',
  shoulders: 'M214 168 L214 122',
  down: 'M176 52 Q206 84 192 124',
  up: 'M186 116 Q206 78 176 44',
  tuck: 'M206 92 L172 92',
};

// Фігура показана як у дзеркалі: права сторона людини — праворуч на екрані.
function NeckFigure({ pose, label }) {
  const side = SIDE_POSES.includes(pose);
  return (
    <svg className={`neck-figure pose-${pose}`} viewBox="0 0 240 230" role="img" aria-label={label}>
      <defs>
        <marker id="neck-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#e0632f" />
        </marker>
      </defs>

      <g className={`neck-view ${side ? '' : 'is-visible'}`}>
        <path className="neck-skin" d="M103 120 H137 V178 H103 Z" />
        <path className="neck-shirt neck-shoulders" d="M28 236 Q28 176 84 168 L102 162 Q120 178 138 162 L156 168 Q212 176 212 236 V270 H28 Z" />
        <g className="neck-head">
          <ellipse className="neck-skin neck-ear neck-ear--left" cx="76" cy="94" rx="8" ry="13" />
          <ellipse className="neck-skin neck-ear neck-ear--right" cx="164" cy="94" rx="8" ry="13" />
          <ellipse className="neck-skin" cx="120" cy="90" rx="43" ry="52" />
          <path className="neck-hair" d="M76 88 Q72 34 120 34 Q168 34 164 88 Q156 60 120 60 Q84 60 76 88 Z" />
          <g className="neck-face">
            <circle cx="104" cy="90" r="4" />
            <circle cx="136" cy="90" r="4" />
            <path className="neck-line" d="M120 94 L117 107 H122" />
            <path className="neck-line" d="M108 121 Q120 129 132 121" />
          </g>
        </g>
      </g>

      <g className={`neck-view ${side ? 'is-visible' : ''}`}>
        <path className="neck-skin neck-side-neck" d="M92 110 H130 L134 180 H86 Z" />
        <path className="neck-shirt" d="M58 270 Q50 186 88 166 Q110 178 134 166 Q166 188 162 270 Z" />
        <g className="neck-head-side">
          <path className="neck-skin" d="M70 88 Q70 38 116 38 Q154 38 157 76 L168 98 L157 102 L157 118 Q156 136 136 136 L100 134 Q70 126 70 88 Z" />
          <path className="neck-hair" d="M72 116 Q56 32 116 32 Q150 32 156 62 Q128 60 116 74 Q112 100 96 122 Z" />
          <ellipse className="neck-skin neck-ear" cx="110" cy="94" rx="8" ry="12" />
          <circle className="neck-eye" cx="144" cy="84" r="4" />
          <path className="neck-line" d="M144 118 H156" />
        </g>
      </g>

      {ARROWS[pose] && <path key={pose} className="neck-arrow" d={ARROWS[pose]} markerEnd="url(#neck-arrow)" />}
    </svg>
  );
}

export default NeckFigure;

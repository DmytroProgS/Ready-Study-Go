import React from 'react';

const SIDE_POSES = ['down', 'up', 'goose', 'heron'];

const TILT_RIGHT = 'M150 34 Q196 44 214 84';
const TILT_LEFT = 'M90 34 Q44 44 26 84';
const TURN_RIGHT = 'M92 26 Q150 4 192 40';
const TURN_LEFT = 'M148 26 Q90 4 48 40';

const ARROWS = {
  'tilt-right': TILT_RIGHT,
  'tilt-left': TILT_LEFT,
  down: 'M176 52 Q206 84 192 124',
  up: 'M186 116 Q206 78 176 44',
  goose: 'M182 92 L222 92',
  'goose-right': 'M176 84 Q204 104 194 142',
  'goose-left': 'M64 84 Q36 104 46 142',
  'sky-right': 'M176 104 Q212 88 216 48',
  'sky-left': 'M64 104 Q28 88 24 48',
  'frame-right': TURN_RIGHT,
  'frame-left': TURN_LEFT,
  'fakir-right': 'M140 150 L184 150',
  'fakir-left': 'M100 150 L56 150',
  'plane-right': 'M232 188 Q262 176 268 146',
  'plane-left': 'M8 188 Q-22 176 -28 146',
  heron: 'M190 112 Q210 78 180 44',
  tree: 'M-6 60 L-6 4',
};

// Плече, лікоть, кисть. Права рука людини — праворуч на екрані.
const FRONT_ARMS = {
  'frame-right': ['M190 204 L158 226 L72 186'],
  'frame-left': ['M50 204 L82 226 L168 186'],
  fakir: ['M48 200 L26 92 L112 6', 'M192 200 L214 92 L128 6'],
  plane: ['M50 196 L-4 194 L-46 192', 'M190 196 L244 194 L286 192'],
  'plane-right': ['M50 200 L6 214 L-38 228', 'M190 196 L232 152 L272 106'],
  'plane-left': ['M50 196 L8 152 L-32 106', 'M190 200 L234 214 L278 228'],
  tree: ['M48 200 L22 92 L96 0', 'M192 200 L218 92 L144 0'],
};
FRONT_ARMS['fakir-right'] = FRONT_ARMS.fakir;
FRONT_ARMS['fakir-left'] = FRONT_ARMS.fakir;

function Arm({ path }) {
  const [x, y] = path.slice(path.lastIndexOf('L') + 1).split(' ');
  return (
    <>
      <path className="neck-arm" d={path} />
      <circle className="neck-skin" cx={x} cy={y} r="13" />
    </>
  );
}

// Фігура показана як у дзеркалі: права сторона людини — праворуч на екрані.
function NeckFigure({ pose, label }) {
  const side = SIDE_POSES.includes(pose);
  return (
    <svg className={`neck-figure pose-${pose}`} viewBox="-62 -22 364 262" role="img" aria-label={label}>
      <defs>
        <marker id="neck-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#e0632f" />
        </marker>
      </defs>

      <g className={`neck-view ${side ? '' : 'is-visible'}`}>
        <path className="neck-skin" d="M103 120 H137 V178 H103 Z" />
        <path className="neck-shirt neck-shoulders" d="M28 236 Q28 176 84 168 L102 162 Q120 178 138 162 L156 168 Q212 176 212 236 V270 H28 Z" />
        {FRONT_ARMS[pose]?.map((path) => <Arm key={path} path={path} />)}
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
        {pose === 'heron' && <Arm path="M104 196 L62 214 L18 224" />}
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

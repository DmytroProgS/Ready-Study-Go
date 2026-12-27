import React, { useEffect, useRef, useState } from 'react';

const SIDE_POSES = ['down', 'up', 'goose', 'heron'];
const TURN_RIGHT = ['goose-right', 'sky-right', 'frame-right', 'fakir-right'];
const TURN_LEFT = ['goose-left', 'sky-left', 'frame-left', 'fakir-left'];

const TILT_RIGHT = 'M150 34 Q196 44 214 84';
const TILT_LEFT = 'M90 34 Q44 44 26 84';
const TURN_RIGHT_ARROW = 'M92 26 Q150 4 192 40';
const TURN_LEFT_ARROW = 'M148 26 Q90 4 48 40';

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
  'frame-right': TURN_RIGHT_ARROW,
  'frame-left': TURN_LEFT_ARROW,
  'fakir-right': 'M140 150 L184 150',
  'fakir-left': 'M100 150 L56 150',
  'plane-right': 'M232 188 Q262 176 268 146',
  'plane-left': 'M8 188 Q-22 176 -28 146',
  heron: 'M190 112 Q210 78 180 44',
  tree: 'M-6 60 L-6 4',
};

// Плече, лікоть, кисть (x, y). Права рука людини — праворуч на екрані.
// У спокої руки опущені вздовж тіла, кисті за нижнім краєм малюнка.
const LEFT_REST = [50, 200, 42, 236, 40, 276];
const RIGHT_REST = [190, 200, 198, 236, 200, 276];
const FRONT_ARMS = {
  'frame-right': [LEFT_REST, [190, 204, 158, 226, 72, 186]],
  'frame-left': [[50, 204, 82, 226, 168, 186], RIGHT_REST],
  fakir: [[48, 200, 26, 92, 112, 6], [192, 200, 214, 92, 128, 6]],
  plane: [[50, 196, -4, 194, -46, 192], [190, 196, 244, 194, 286, 192]],
  'plane-right': [[50, 200, 6, 214, -38, 228], [190, 196, 232, 152, 272, 106]],
  'plane-left': [[50, 196, 8, 152, -32, 106], [190, 200, 234, 214, 278, 228]],
  tree: [[48, 200, 22, 92, 96, 0], [192, 200, 218, 92, 144, 0]],
};
FRONT_ARMS['fakir-right'] = FRONT_ARMS.fakir;
FRONT_ARMS['fakir-left'] = FRONT_ARMS.fakir;

const SIDE_ARM_REST = [104, 196, 102, 236, 100, 276];
const SIDE_ARMS = { heron: [104, 196, 62, 214, 18, 224] };

function armTargets(pose) {
  const [left, right] = FRONT_ARMS[pose] || [LEFT_REST, RIGHT_REST];
  return [...left, ...right, ...(SIDE_ARMS[pose] || SIDE_ARM_REST)];
}

const DURATION = 900;
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Плавно переводить числа до нових значень (CSS не анімує форму ліній у Safari).
function useTween(target) {
  const [value, setValue] = useState(target);
  const valueRef = useRef(target);
  const key = target.join(',');

  useEffect(() => {
    const to = key.split(',').map(Number);
    if (reducedMotion()) {
      valueRef.current = to;
      setValue(to);
      return undefined;
    }
    const from = valueRef.current;
    const startedAt = performance.now();
    let frame = 0;
    const tick = now => {
      const progress = Math.min(1, (now - startedAt) / DURATION);
      const k = easeInOut(progress);
      const next = from.map((start, i) => start + (to[i] - start) * k);
      valueRef.current = next;
      setValue(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return value;
}

function Arm({ points }) {
  const [sx, sy, ex, ey, hx, hy] = points.map(n => Math.round(n * 10) / 10);
  return (
    <>
      <path className="neck-arm" d={`M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}`} />
      <circle className="neck-skin" cx={hx} cy={hy} r="13" />
    </>
  );
}

// Голова в профіль, обличчям праворуч.
function ProfileHead() {
  return (
    <>
      <path className="neck-skin" d="M70 88 Q70 38 116 38 Q154 38 157 76 L168 98 L157 102 L157 118 Q156 136 136 136 L100 134 Q70 126 70 88 Z" />
      <path className="neck-hair" d="M72 116 Q56 32 116 32 Q150 32 156 62 Q128 60 116 74 Q112 100 96 122 Z" />
      <ellipse className="neck-skin neck-ear" cx="110" cy="94" rx="8" ry="12" />
      <circle className="neck-eye" cx="144" cy="84" r="4" />
      <path className="neck-line" d="M144 118 H156" />
    </>
  );
}

// Фігура показана як у дзеркалі: права сторона людини — праворуч на екрані.
function NeckFigure({ pose, label }) {
  const side = SIDE_POSES.includes(pose);
  const turn = TURN_RIGHT.includes(pose) ? 'right' : TURN_LEFT.includes(pose) ? 'left' : null;
  const arms = useTween(armTargets(pose));

  return (
    <svg className={`neck-figure pose-${pose}`} viewBox="-62 -22 364 262" role="img" aria-label={label}>
      <defs>
        <marker id="neck-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#e0632f" />
        </marker>
      </defs>

      <g className={`neck-view ${side ? '' : 'is-visible'}`}>
        <path className="neck-skin" d="M103 120 H137 V178 H103 Z" />
        <path className="neck-shirt neck-breath-chest" d="M28 236 Q28 176 84 168 L102 162 Q120 178 138 162 L156 168 Q212 176 212 236 V270 H28 Z" />
        <g className="neck-breath-up">
          <Arm points={arms.slice(0, 6)} />
          <Arm points={arms.slice(6, 12)} />
          <g className={`neck-head ${turn ? 'is-hidden' : ''}`}>
            <ellipse className="neck-skin neck-ear" cx="76" cy="94" rx="8" ry="13" />
            <ellipse className="neck-skin neck-ear" cx="164" cy="94" rx="8" ry="13" />
            <ellipse className="neck-skin" cx="120" cy="90" rx="43" ry="52" />
            <path className="neck-hair" d="M76 88 Q72 34 120 34 Q168 34 164 88 Q156 60 120 60 Q84 60 76 88 Z" />
            <g className="neck-face">
              <circle cx="104" cy="90" r="4" />
              <circle cx="136" cy="90" r="4" />
              <path className="neck-line" d="M120 94 L117 107 H122" />
              <path className="neck-line" d="M108 121 Q120 129 132 121" />
            </g>
          </g>
          <g className={`neck-turn ${turn === 'right' ? 'is-visible' : ''}`} transform="translate(8 2)">
            <g className="neck-turn-head"><ProfileHead /></g>
          </g>
          <g className={`neck-turn ${turn === 'left' ? 'is-visible' : ''}`} transform="matrix(-1 0 0 1 232 2)">
            <g className="neck-turn-head"><ProfileHead /></g>
          </g>
        </g>
      </g>

      <g className={`neck-view ${side ? 'is-visible' : ''}`}>
        <path className="neck-skin neck-side-neck" d="M92 110 H130 L134 180 H86 Z" />
        <path className="neck-shirt neck-breath-chest" d="M58 270 Q50 186 88 166 Q110 178 134 166 Q166 188 162 270 Z" />
        <g className="neck-breath-up">
          <Arm points={arms.slice(12, 18)} />
          <g className="neck-head-side"><ProfileHead /></g>
        </g>
      </g>

      {ARROWS[pose] && <path key={pose} className="neck-arrow" d={ARROWS[pose]} markerEnd="url(#neck-arrow)" />}
    </svg>
  );
}

export default NeckFigure;

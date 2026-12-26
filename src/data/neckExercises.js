// Дев'ять основних вправ із відео (гімнастика доктора Шишоніна), у тому ж порядку.
// videoAt — секунда у відео. Кількість секунд і повторів підібрана приблизно
// під тривалість розділів відео, її можна змінити на сторінці.
// poses — пози одного повтору, between — положення між ними.
export const NECK_VIDEO_ID = 'a2F-yNyHY_c';

export const NECK_EXERCISES = [
  { id: 'metronome', name: 'Метроном', videoAt: 0, seconds: 15, reps: 5, poses: ['tilt-right', 'tilt-left'], hint: 'Нахиляй голову вухом до плеча. Спина рівна, плечі опущені.' },
  { id: 'spring', name: 'Пружина', videoAt: 210, seconds: 10, reps: 5, poses: ['down', 'up'], hint: 'Підборіддя до шиї, потім угору. Не закидай голову назад.' },
  { id: 'goose', name: 'Гусь', videoAt: 353, seconds: 12, reps: 5, poses: ['goose-right', 'goose-left'], between: 'goose', hint: 'Витягни шию вперед, потім веди підборіддя до пахви.' },
  { id: 'sky', name: 'Погляд у небо', videoAt: 530, seconds: 12, reps: 5, poses: ['sky-right', 'sky-left'], hint: 'Поверни голову вбік і трохи підніми, ніби дивишся на стелю.' },
  { id: 'frame', name: 'Рамка', videoAt: 680, seconds: 10, reps: 5, poses: ['frame-right', 'frame-left'], hint: 'Рука на протилежному плечі, підборіддя до іншого плеча.' },
  { id: 'fakir', name: 'Факір', videoAt: 805, seconds: 12, reps: 3, poses: ['fakir-right', 'fakir-left'], between: 'fakir', hint: 'Долоні разом над головою, повільно повертай голову.' },
  { id: 'plane', name: 'Літак', videoAt: 900, seconds: 12, reps: 2, poses: ['plane', 'plane-right', 'plane-left'], hint: 'Прямі руки в одну лінію і трохи назад.' },
  { id: 'heron', name: 'Чапля', videoAt: 997, seconds: 10, reps: 3, poses: ['heron'], hint: 'Прямі руки назад, підборіддя тягнеться вгору.' },
  { id: 'tree', name: 'Дерево', videoAt: 1043, seconds: 12, reps: 3, poses: ['tree'], hint: 'Руки вгору, долоні до стелі, пальці майже торкаються.' },
];

const POSE_NAMES = {
  center: 'Голова прямо',
  'tilt-right': 'Нахил праворуч',
  'tilt-left': 'Нахил ліворуч',
  down: 'Підборіддя вниз',
  up: 'Підборіддя вгору',
  goose: 'Шия вперед',
  'goose-right': 'До правої пахви',
  'goose-left': 'До лівої пахви',
  'sky-right': 'Праворуч і вгору',
  'sky-left': 'Ліворуч і вгору',
  'frame-right': 'Голова праворуч, права рука на лівому плечі',
  'frame-left': 'Голова ліворуч, ліва рука на правому плечі',
  fakir: 'Голова прямо, руки вгорі',
  'fakir-right': 'Голова праворуч',
  'fakir-left': 'Голова ліворуч',
  plane: 'Руки в сторони',
  'plane-right': 'Права рука вгору, ліва вниз',
  'plane-left': 'Ліва рука вгору, права вниз',
  heron: 'Руки назад, підборіддя вгору',
  tree: 'Руки вгору, долоні до стелі',
};

export const DEFAULT_SETTINGS = {
  items: NECK_EXERCISES.map(({ id, seconds, reps }) => ({ id, seconds, reps, enabled: true })),
  rest: 3,
  sound: true,
};

const PREPARE_SECONDS = 6;

const clamp = (value, min, max, fallback) => {
  const number = Math.round(Number(value));
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

export const clampSeconds = (value) => clamp(value, 3, 120, 10);
export const clampRest = (value) => clamp(value, 1, 30, DEFAULT_SETTINGS.rest);
export const clampReps = (value) => clamp(value, 1, 20, 3);

export const findExercise = (id) => NECK_EXERCISES.find((exercise) => exercise.id === id);

// Збережені налаштування можуть бути старими або пошкодженими.
export function normalizeSettings(saved) {
  if (!saved || !Array.isArray(saved.items)) return DEFAULT_SETTINGS;
  const items = [];
  saved.items.forEach((item) => {
    if (!findExercise(item?.id) || items.some(({ id }) => id === item.id)) return;
    items.push({
      id: item.id,
      seconds: clampSeconds(item.seconds),
      reps: clampReps(item.reps),
      enabled: item.enabled !== false,
    });
  });
  DEFAULT_SETTINGS.items.forEach((item) => {
    if (!items.some(({ id }) => id === item.id)) items.push(item);
  });
  return { items, rest: clampRest(saved.rest ?? DEFAULT_SETTINGS.rest), sound: saved.sound !== false };
}

// Перетворює налаштування на список кроків із часом початку й кінця (мс).
export function buildPlan({ items, rest }) {
  const steps = [];
  items.filter(({ enabled }) => enabled).forEach((item, exercise) => {
    const { name, hint, poses, between = 'center' } = findExercise(item.id);
    const add = (type, pose, title, seconds, rep) => steps.push({ type, pose, title, hint, name, exercise, seconds, rep });
    add('prepare', 'center', name, PREPARE_SECONDS, 0);
    for (let rep = 1; rep <= item.reps; rep += 1) {
      poses.forEach((pose, index) => {
        // Для «Гуся» і «Факіра» вихідне положення потрібне й перед першою позою.
        if (rep > 1 || index > 0 || between !== 'center') add('rest', between, POSE_NAMES[between], rest, rep);
        add('hold', pose, POSE_NAMES[pose], item.seconds, rep);
      });
    }
  });
  let time = 0;
  return steps.map((step) => {
    const start = time;
    time += step.seconds * 1000;
    return { ...step, start, end: time };
  });
}

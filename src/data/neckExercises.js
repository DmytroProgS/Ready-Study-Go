// Вправи для шиї. Порядок і секунди можна змінити і на самій сторінці.
export const NECK_VIDEO_ID = 'a2F-yNyHY_c';

export const NECK_EXERCISES = [
  { id: 'tilt-right', name: 'Нахил праворуч', hint: 'Вухо тягнеться до правого плеча, плечі опущені.', seconds: 15 },
  { id: 'tilt-left', name: 'Нахил ліворуч', hint: 'Вухо тягнеться до лівого плеча, плечі опущені.', seconds: 15 },
  { id: 'turn-right', name: 'Поворот праворуч', hint: 'Плавно подивися через праве плече.', seconds: 15 },
  { id: 'turn-left', name: 'Поворот ліворуч', hint: 'Плавно подивися через ліве плече.', seconds: 15 },
  { id: 'down', name: 'Нахил уперед', hint: 'Підборіддя м’яко опускається до грудей.', seconds: 15 },
  { id: 'up', name: 'Погляд угору', hint: 'Трохи підніми підборіддя. Не закидай голову назад.', seconds: 10 },
  { id: 'tuck', name: 'Підборіддя назад', hint: 'Посунь голову рівно назад, погляд прямо.', seconds: 10 },
  { id: 'shoulders', name: 'Плечі вгору', hint: 'Підніми плечі до вух і дихай спокійно.', seconds: 10 },
];

export const DEFAULT_SETTINGS = {
  items: NECK_EXERCISES.map(({ id, seconds }) => ({ id, seconds, enabled: true })),
  rest: 3,
  rounds: 1,
  sound: true,
};

const PREPARE_SECONDS = 5;

const clamp = (value, min, max, fallback) => {
  const number = Math.round(Number(value));
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
};

export const clampSeconds = (value) => clamp(value, 3, 120, 15);
export const clampRest = (value) => clamp(value, 0, 30, DEFAULT_SETTINGS.rest);
export const clampRounds = (value) => clamp(value, 1, 10, 1);

// Збережені налаштування можуть бути старими або пошкодженими.
export function normalizeSettings(saved) {
  if (!saved || !Array.isArray(saved.items)) return DEFAULT_SETTINGS;
  const items = [];
  saved.items.forEach((item) => {
    const known = NECK_EXERCISES.some(({ id }) => id === item?.id);
    if (!known || items.some(({ id }) => id === item.id)) return;
    items.push({ id: item.id, seconds: clampSeconds(item.seconds), enabled: item.enabled !== false });
  });
  DEFAULT_SETTINGS.items.forEach((item) => {
    if (!items.some(({ id }) => id === item.id)) items.push(item);
  });
  return {
    items,
    rest: clampRest(saved.rest ?? DEFAULT_SETTINGS.rest),
    rounds: clampRounds(saved.rounds ?? 1),
    sound: saved.sound !== false,
  };
}

// Перетворює налаштування на список кроків із часом початку й кінця (мс).
export function buildPlan({ items, rest, rounds }) {
  const active = items.filter(({ enabled }) => enabled);
  if (!active.length) return [];
  const steps = [{ pose: 'center', name: 'Приготуйся', hint: 'Сядь рівно, розслаб плечі.', seconds: PREPARE_SECONDS }];
  for (let round = 1; round <= rounds; round += 1) {
    active.forEach((item, index) => {
      if (rest > 0 && (round > 1 || index > 0)) {
        steps.push({ pose: 'center', name: 'Голова прямо', hint: 'Повернися в рівне положення.', seconds: rest });
      }
      const { name, hint } = NECK_EXERCISES.find(({ id }) => id === item.id);
      steps.push({ pose: item.id, name, hint, seconds: item.seconds, round });
    });
  }
  let time = 0;
  return steps.map((step) => {
    const start = time;
    time += step.seconds * 1000;
    return { ...step, start, end: time };
  });
}

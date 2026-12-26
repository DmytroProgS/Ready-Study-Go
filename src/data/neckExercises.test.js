import { buildPlan, DEFAULT_SETTINGS, normalizeSettings } from './neckExercises';

const item = (id, seconds, reps, enabled = true) => ({ id, seconds, reps, enabled });

test('plan alternates poses with the starting position and has no gaps', () => {
  const plan = buildPlan({ items: [item('metronome', 10, 2), item('sky', 8, 1, false), item('goose', 6, 1)], rest: 3 });
  expect(plan.map(({ pose }) => pose)).toEqual([
    'center', 'tilt-right', 'center', 'tilt-left', 'center', 'tilt-right', 'center', 'tilt-left',
    'center', 'goose', 'goose-right', 'goose', 'goose-left',
  ]);
  plan.slice(1).forEach((step, i) => expect(step.start).toBe(plan[i].end));
  expect(plan[plan.length - 1].end).toBe((6 + 4 * 10 + 3 * 3 + 6 + 2 * 6 + 2 * 3) * 1000);
});

test('every pose of the default plan has a title', () => {
  buildPlan(DEFAULT_SETTINGS).forEach(({ title }) => expect(title).toBeTruthy());
});

test('no plan without exercises', () => {
  expect(buildPlan({ items: [item('tree', 10, 1, false)], rest: 3 })).toEqual([]);
});

test('broken saved settings are repaired', () => {
  expect(normalizeSettings(null)).toBe(DEFAULT_SETTINGS);
  const result = normalizeSettings({ items: [item('tree', 9999, 0), item('tree', 5, 5), item('gone', 5, 5), null], rest: 'x' });
  expect(result.items).toHaveLength(DEFAULT_SETTINGS.items.length);
  expect(result.items[0]).toEqual(item('tree', 120, 1));
  expect(result.rest).toBe(3);
  expect(result.sound).toBe(true);
});

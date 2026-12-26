import { buildPlan, DEFAULT_SETTINGS, normalizeSettings } from './neckExercises';

const item = (id, seconds, enabled = true) => ({ id, seconds, enabled });

test('plan alternates poses with the centre and has no gaps', () => {
  const plan = buildPlan({ items: [item('down', 10), item('up', 8, false), item('tuck', 6)], rest: 3, rounds: 2 });
  expect(plan.map(({ pose }) => pose)).toEqual([
    'center', 'down', 'center', 'tuck', 'center', 'down', 'center', 'tuck',
  ]);
  plan.slice(1).forEach((step, i) => expect(step.start).toBe(plan[i].end));
  expect(plan[plan.length - 1].end).toBe((5 + 2 * 16 + 3 * 3) * 1000);
});

test('no pause steps with rest 0, and no plan without exercises', () => {
  expect(buildPlan({ items: [item('down', 10), item('up', 8)], rest: 0, rounds: 1 })).toHaveLength(3);
  expect(buildPlan({ items: [item('down', 10, false)], rest: 3, rounds: 1 })).toEqual([]);
});

test('broken saved settings are repaired', () => {
  expect(normalizeSettings(null)).toBe(DEFAULT_SETTINGS);
  const result = normalizeSettings({ items: [item('tuck', 9999), item('tuck', 5), item('gone', 5), null], rest: 'x', rounds: 0 });
  expect(result.items).toHaveLength(DEFAULT_SETTINGS.items.length);
  expect(result.items[0]).toEqual(item('tuck', 120));
  expect(result.rest).toBe(3);
  expect(result.rounds).toBe(1);
});

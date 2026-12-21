import { describe, expect, it } from 'vitest';
import { biggestLoss, percent } from './statistics';

describe('statistics', () => {
  const journey = { signed_up: 38, confirmed: 34, signed_in: 33, apiary: 24, first_record: 17, came_back: 13 };

  it('finds where the most were lost', () => {
    expect(biggestLoss(journey)).toEqual({ step: 'apiary', label: 'Apiary', lost: 9 });
  });

  it('names no loss when there is none', () => {
    expect(biggestLoss({ signed_up: 2, confirmed: 2, signed_in: 2, apiary: 2, first_record: 2, came_back: 2 })).toBeNull();
  });

  it('gives no percentage of a handful', () => {
    expect(percent(24, 38)).toBe('63%');
    expect(percent(5, 19)).toBeUndefined();
  });
});

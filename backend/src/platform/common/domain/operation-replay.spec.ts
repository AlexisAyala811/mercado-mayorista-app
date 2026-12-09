import { ConflictException } from '@nestjs/common';

import { requireSameOperation, sameMembers, sameSchedule } from './operation-replay.js';

describe('operation replay', () => {
  it('accepts a retry that matches the recorded operation', () => {
    expect(() => requireSameOperation(true)).not.toThrow();
  });

  it('rejects a reused identifier with an explicit conflict code', () => {
    try {
      requireSameOperation(false);
      throw new Error('No debía llegar aquí.');
    } catch (error) {
      expect(error).toBeInstanceOf(ConflictException);
      expect((error as ConflictException).getResponse()).toMatchObject({
        code: 'operation-id-conflict',
      });
    }
  });

  it('compares members independently of order', () => {
    expect(sameMembers(['a', 'b'], ['b', 'a'])).toBe(true);
    expect(sameMembers(['a', 'b'], ['a'])).toBe(false);
    expect(sameMembers(['a', 'b'], ['a', 'c'])).toBe(false);
    expect(sameMembers(['a', 'a'], ['a', 'b'])).toBe(false);
    expect(sameMembers(['a', 'b'], ['a', 'a'])).toBe(false);
  });

  it('compares a schedule by dates and agreed amounts, keeping repeated ones', () => {
    const stored = [
      { dueOn: '2026-12-10', initialAmountCents: '500' },
      { dueOn: '2026-12-10', initialAmountCents: '500' },
    ];
    const same = { dueOn: '2026-12-10', amountCents: 500 };
    expect(sameSchedule(stored, [same, same])).toBe(true);
    expect(sameSchedule(stored, [same])).toBe(false);
    expect(sameSchedule(stored, [same, { ...same, amountCents: 400 }])).toBe(false);
    expect(sameSchedule(stored, [same, { ...same, dueOn: '2026-12-11' }])).toBe(false);
    expect(sameSchedule([], [])).toBe(true);
  });
});

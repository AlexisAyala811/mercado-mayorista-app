import { touchSlop } from '@/ui/touch';
import { touchTarget } from '@/ui/tokens';

// Spec 011 (RQ-ST17, T1195).
describe('touchSlop', () => {
  it('extends a small icon to a 48 × 48 touch area', () => {
    const slop = touchSlop(24, 22);
    expect(24 + slop.left + slop.right).toBeGreaterThanOrEqual(touchTarget);
    expect(22 + slop.top + slop.bottom).toBeGreaterThanOrEqual(touchTarget);
    expect(slop).toEqual({ bottom: 13, left: 12, right: 12, top: 13 });
  });

  it('adds nothing to a control that already measures 48 or more', () => {
    expect(touchSlop(48, 60)).toEqual({ bottom: 0, left: 0, right: 0, top: 0 });
  });
});

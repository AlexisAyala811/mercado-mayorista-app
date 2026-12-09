import { touchTarget } from './tokens';

export type TouchInsets = { top: number; bottom: number; left: number; right: number };

// Spec 011 (RQ-ST17): an icon that lives inside a field or a cell keeps its
// drawn size; this returns the hitSlop that brings its touch area to 48 × 48.
export function touchSlop(width: number, height: number): TouchInsets {
  const x = Math.max(0, Math.ceil((touchTarget - width) / 2));
  const y = Math.max(0, Math.ceil((touchTarget - height) / 2));
  return { bottom: y, left: x, right: x, top: y };
}

import { createLucideIcon } from 'lucide-react-native';

/**
 * Glyphs Lucide does not have, drawn on the same 24-grid with the same 2 pt stroke so they sit
 * next to Lucide without anyone noticing the seam. The paths are the ones on the Figma tiles
 * (B1, C10), so the design file and the app draw the identical shape.
 *
 * `createLucideIcon` wraps the paths into a component with Lucide's props (size, color,
 * strokeWidth), which is what `Icon` expects — so these plug into the registry like any other.
 */
export const Barbell = createLucideIcon('barbell', [
  ['path', { d: 'M6 4v16M18 4v16M3 8v8M21 8v8M6 12h12', key: 'a' }],
]);

export const TrapBar = createLucideIcon('trap-bar', [
  ['path', { d: 'M4 12h16', key: 'a' }],
  ['path', { d: 'M8 8l-4 4 4 4', key: 'b' }],
  ['path', { d: 'M16 8l4 4-4 4', key: 'c' }],
  ['path', { d: 'M7 4v16M17 4v16', key: 'd' }],
]);

export const LegPress = createLucideIcon('leg-press', [
  ['path', { d: 'M3 21h18', key: 'a' }],
  ['path', { d: 'M5 21V11l7-6 7 6v10', key: 'b' }],
  ['path', { d: 'M9 21v-6h6v6', key: 'c' }],
]);

export const PullUpBar = createLucideIcon('pull-up-bar', [
  ['path', { d: 'M3 4h18', key: 'a' }],
  ['path', { d: 'M8 4v6a4 4 0 0 0 8 0V4', key: 'b' }],
  ['path', { d: 'M12 14v7', key: 'c' }],
]);

/** A leg seen from the front: thigh, knee joint, shin. `side` marks which knee. */
export const KneeLeft = createLucideIcon('knee-left', [
  ['path', { d: 'M9 3v8l-3 10', key: 'a' }],
  ['path', { d: 'M9 11l4 10', key: 'b' }],
  ['circle', { cx: '9', cy: '11', r: '2', key: 'c' }],
]);

export const KneeRight = createLucideIcon('knee-right', [
  ['path', { d: 'M15 3v8l-3 10', key: 'a' }],
  ['path', { d: 'M15 11l4 10', key: 'b' }],
  ['circle', { cx: '15', cy: '11', r: '2', key: 'c' }],
]);

export const Hip = createLucideIcon('hip', [
  ['path', { d: 'M6 3v6a6 6 0 0 0 12 0V3', key: 'a' }],
  ['path', { d: 'M8 15l-2 6M16 15l2 6', key: 'b' }],
]);

export const Shoulder = createLucideIcon('shoulder', [
  ['path', { d: 'M6 12a6 6 0 0 1 12 0v9H6z', key: 'a' }],
  ['path', { d: 'M6 15h12', key: 'b' }],
]);

export const LowBack = createLucideIcon('low-back', [
  ['path', { d: 'M12 3v18', key: 'a' }],
  ['path', { d: 'M8 7h8M8 12h8M8 17h8', key: 'b' }],
]);

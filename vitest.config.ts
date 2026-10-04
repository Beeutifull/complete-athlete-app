import { defineConfig } from 'vitest/config';

/**
 * Unit tests for the pure parts of the app: what the assessment sends, what the ramp suggests,
 * how a Serbian date is read. Screens are checked in the simulator; the logic under them here.
 * Integration tests talk to the local API and skip themselves when it is not running.
 */
export default defineConfig({
  test: {
    include: ['apps/mobile/src/**/*.test.ts', 'packages/ui/src/**/*.test.ts'],
    environment: 'node',
  },
});

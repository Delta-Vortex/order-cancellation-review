import { defineConfig } from '@playwright/test';
import type { Implementation } from './harness/subject';

/** The developer's own tests, run against a deliberately broken version of the feature. */
const developerTestsAgainst = (implementation: Implementation) => ({
  name: `broken-${implementation}`,
  testDir: './tests/developer',
  metadata: { implementation },
});

export default defineConfig({
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 10_000,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  projects: [
    { name: 'developer', testDir: './tests/developer' },
    { name: 'review', testDir: './tests/review' },
    developerTestsAgainst('stock-never-restored'),
    developerTestsAgainst('status-never-saved'),
    developerTestsAgainst('repeat-restores-stock'),
  ],
});

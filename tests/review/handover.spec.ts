import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

const root = join(__dirname, '..', '..');
const MARKER = /^.*\/\/ ---- Supplied code below this line[^\n]*\n/s;
const read = (path: string) => readFileSync(join(root, path), 'utf8').replace(/\r\n/g, '\n');

for (const [used, supplied] of [
  ['src/types.ts', 'handover/types.ts.txt'],
  ['src/order-service.ts', 'handover/order-service.ts.txt'],
  ['tests/developer/order-service.spec.ts', 'handover/order-service.spec.ts.txt'],
]) {
  test(`TC-00 ${used} is the supplied code, unchanged`, () => {
    expect(read(used).replace(MARKER, '')).toBe(read(supplied));
  });
}

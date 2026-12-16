import assert from 'node:assert/strict';
import { test } from 'node:test';

test('intentional CI failure demo (do not merge)', () => {
  assert.fail('Expected failure for branch protection verification');
});

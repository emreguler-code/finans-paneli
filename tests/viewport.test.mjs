import test from "node:test";
import assert from "node:assert/strict";
import { viewportMetrics, focusScrollDelta } from "../src/viewport.mjs";
test("keyboard occlusion accounts for viewport pan without changing layout height", () => {
  assert.deepEqual(
    viewportMetrics({
      layoutHeight: 844,
      visualHeight: 420,
      top: 80,
      editing: true,
    }),
    { keyboard: true, inset: 344, follow: true },
  );
  assert.equal(
    viewportMetrics({ layoutHeight: 844, visualHeight: 780, editing: true })
      .keyboard,
    false,
  );
});
test("manual pinch zoom never triggers automatic keyboard following", () => {
  assert.deepEqual(
    viewportMetrics({
      layoutHeight: 844,
      visualHeight: 420,
      scale: 2,
      editing: true,
    }),
    { keyboard: false, inset: 0, follow: false },
  );
  assert.equal(
    viewportMetrics({ layoutHeight: 844, visualHeight: 420, editing: false })
      .follow,
    false,
  );
});
test("focus correction uses only the distance outside visible bounds", () => {
  assert.equal(focusScrollDelta({ top: 120, bottom: 164 }, 56, 420), 0);
  assert.equal(focusScrollDelta({ top: 400, bottom: 444 }, 56, 420), 40);
  assert.equal(focusScrollDelta({ top: 40, bottom: 84 }, 56, 420), -32);
});

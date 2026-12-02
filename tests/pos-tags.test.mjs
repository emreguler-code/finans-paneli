import test from "node:test";
import assert from "node:assert/strict";
import { posKey, posLabel, posSuggestions } from "../src/pos-tags.mjs";
test("POS catalog merges Turkish labels without changing program identity", () => {
  assert.equal(posKey("  DENİZ   POS "), "deniz pos");
  assert.equal(posLabel("garanti:bonus"), "Garanti Bonus");
  assert.equal(posLabel("custom:Deniz POS"), "Deniz POS");
  const options = posSuggestions([
    { pos_programs: ["garanti:bonus", "custom:Deniz POS"] },
    { pos_programs: ["custom:DENİZ POS"] },
  ]);
  assert.equal(options.length, 4);
  assert.equal(options.at(-1).value, "custom:Deniz POS");
});

import test from "node:test";
import assert from "node:assert/strict";
import { runningBalances } from "../src/balances.mjs";
test("balances reconcile full chronology independently of display/filter order and cancelled records", () => {
  const rows = [
    { id: 3, event_date: "2026-11-30", cash_effect: 999, cancelled: true },
    { id: 2, event_date: "2026-11-29", cash_effect: -200 },
    { id: 1, event_date: "2026-11-28", cash_effect: 1000 },
    { id: 4, event_date: "2026-12-01", scheduled: true, cash_effect: 500 },
  ];
  const balances = runningBalances(rows, (e) => e.cash_effect, 1800);
  assert.equal(balances.get(1), 2000);
  assert.equal(balances.get(2), 1800);
  assert.equal(balances.get(3), 1800);
  assert.equal(balances.has(4), false);
  assert.equal(rows[0].id, 3);
});

// Reconcile once in chronological order; display sorting and filters never change balances.
export function runningBalances(events, effect, current) {
  const rows = [...events]
    .filter((e) => !e.scheduled)
    .sort(
      (a, b) =>
        (a.event_date + "T" + (a.event_time || "00:00:00")).localeCompare(
          b.event_date + "T" + (b.event_time || "00:00:00"),
        ) || Number(a.id) - Number(b.id),
    );
  const value = (e) => (e.cancelled ? 0 : Number(effect(e)) || 0);
  let running = Number(current) - rows.reduce((sum, e) => sum + value(e), 0);
  const result = new Map();
  for (const e of rows) {
    running += value(e);
    result.set(e.id, running);
  }
  return result;
}

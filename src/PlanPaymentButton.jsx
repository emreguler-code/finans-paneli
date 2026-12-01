import { useState } from "react";
import { api, requestId } from "./api";
import { DatePicker, Popover } from "./DatePicker";
import { Button, Input } from "./components/ui/controls";
export function PlanPaymentButton({ event: e, data, onState, notify }) {
  const [anchor, setAnchor] = useState(null),
    [date, setDate] = useState(data.today),
    [reason, setReason] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [key, setKey] = useState(requestId);
  async function save(ev) {
    ev.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const r = await api("event_realize", {
        id: e.id,
        version: e.version,
        date,
        reason,
        requestId: key,
      });
      onState(r.state);
      setAnchor(null);
      setReason("");
      setKey(requestId());
      notify?.("Ödeme kaydedildi", e.description);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className="text-button"
        onClick={(ev) => setAnchor(ev.currentTarget)}
      >
        Ödendi
      </button>
      {anchor && (
        <Popover
          anchor={anchor}
          onClose={() => !busy && setAnchor(null)}
          label="Ödeme gerçekleşmesi"
        >
          <form onSubmit={save} className="installment-plan-fields">
            <label className="cari-field">
              Gerçek ödeme tarihi
              <DatePicker
                label="Gerçek ödeme tarihi"
                value={date}
                onChange={setDate}
                max={data.today}
                today={data.today}
              />
            </label>
            <label className="cari-field">
              Gerekçe *
              <Input
                required
                value={reason}
                onChange={(ev) => setReason(ev.target.value)}
              />
            </label>
            {error && (
              <p role="alert" className="cari-error">
                {error}
              </p>
            )}
            <Button disabled={busy}>
              {busy ? "Kaydediliyor…" : "Ödemeyi kaydet"}
            </Button>
          </form>
        </Popover>
      )}
    </>
  );
}

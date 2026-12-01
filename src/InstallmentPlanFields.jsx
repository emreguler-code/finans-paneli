import { DatePicker } from "./DatePicker";
import { SelectControl } from "./SelectControl";
export function InstallmentPlanFields({ form: f, change, today }) {
  const count = (key, label) => (
    <label className="cari-field">
      {label}
      <SelectControl
        aria-label={label}
        value={String(f[key])}
        onChange={(e) => {
          const value = Number(e.target.value);
          change(key, value);
          if (key === "paymentInstallments" && value > 1)
            change("paymentPaid", false);
        }}
      >
        {Array.from({ length: 36 }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {i ? `${i + 1} taksit` : "Tek sefer"}
          </option>
        ))}
      </SelectControl>
    </label>
  );
  return (
    <div className="installment-plan-fields">
      <label className="check-label">
        <input
          type="checkbox"
          checked={f.planEnabled}
          onChange={(e) => change("planEnabled", e.target.checked)}
        />
        Taksit planı kullan
      </label>
      {f.planEnabled && (
        <>
          <fieldset>
            <legend>Personele / cariye yansıtma</legend>
            {count("partyInstallments", "Cari taksit sayısı")}
            <label className="cari-field">
              İlk taksit tarihi
              <DatePicker
                label="İlk cari taksit tarihi"
                value={f.partyFirstDate}
                onChange={(v) => change("partyFirstDate", v)}
                today={today}
              />
            </label>
            <p className="cari-hint">
              Taksitler baştan kaydedilir; yalnız tarihi gelenler güncel
              bakiyeye girer.
            </p>
          </fieldset>
          <fieldset>
            <legend>İşletmenin ödemesi</legend>
            {count("paymentInstallments", "İşletme ödeme sayısı")}
            <label className="cari-field">
              İlk ödeme / kart dönemi
              <DatePicker
                label="İlk işletme ödeme tarihi"
                value={f.paymentFirstDate}
                onChange={(v) => {
                  change("paymentFirstDate", v);
                  if (v > today) change("paymentPaid", false);
                }}
                today={today}
              />
            </label>
            {!f.cardId && (
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={Boolean(
                    f.paymentPaid && Number(f.paymentInstallments) === 1,
                  )}
                  disabled={
                    Number(f.paymentInstallments) !== 1 ||
                    f.paymentFirstDate > today
                  }
                  onChange={(e) => change("paymentPaid", e.target.checked)}
                />
                Tek ödeme yapıldı
              </label>
            )}
            <p className="cari-hint">
              {f.cardId
                ? "Kart taksitleri ilgili ekstre dönemlerine dağılır; banka/kasa çıkışı oluşturmaz."
                : "Planlı kasa/banka taksitleri yalnız Ödendi onayıyla hesaptan çıkar."}
            </p>
          </fieldset>
        </>
      )}
    </div>
  );
}

import { SaveNotice } from "./SaveNotice";
import { useSaveFeedback } from "./useSaveFeedback";
import { SelectControl } from "./SelectControl";
import { EntrySurface } from "./EntrySurface";
import { EntryForm, FormSection } from "./EntryForm";
import {
  vehicleKinds,
  bodyStyles,
  maintenanceKinds,
} from "./vehicle-display.mjs";
import { useState } from "react";
import { api, requestId } from "./api";
import { ChevronDown } from "lucide-react";
import { can, fmt } from "./ui";
import { DatePicker, dateLabel } from "./DatePicker";
import { MoneyInput } from "./MoneyInput";
import { normalizeMoney } from "./list-utils.mjs";
import { POS_PROGRAMS } from "./BankCards";
import { AuditHistory } from "./AuditHistory";
import {
  vehicleTypes,
  rewardTypes,
  paymentAmount,
  cardPurchases,
  campaignMatches,
} from "./tracking-utils.mjs";
const money = (n) => String((n || 0) / 100).replace(".", ",");
export function TrackingDialog({ context, data, onClose, onState, notify }) {
  const { entity, item = {}, initial = {} } = context;
  const editing = !!item.id,
    readOnly =
      context.mode === "view" ||
      (editing ? !can(data.user, "edit") : !can(data.user, "create"));
  const [form, setForm] = useState(() => ({
    requestId: requestId(),
    vehicle_kind: "car",
    body_style: "other",
    maintenance_kind: "periodic",
    name: "",
    plate: "",
    owner: "",
    vin: "",
    year: "0",
    km: "0",
    notes: "",
    type: entity === "vehicle_record" ? "maintenance" : "insurance",
    reason: "",
    vehicle_id:
      initial.vehicle_id || data.vehicles?.find((v) => v.active)?.id || "",
    company: "",
    policy_no: "",
    title: "",
    date: data.today,
    end_date: "",
    next_date: "",
    next_km: "0",
    due_date: "",
    reminder_days: "30",
    estimated: false,
    amount: "0",
    payment_events: [],
    installments: [],
    start_date: data.today,
    join_by: "",
    participation: "not_required",
    reward_type: "points",
    reward_mode: "fixed",
    reward_value: "0",
    per_tx_cap: "0",
    total_cap: "0",
    min_spend: "0",
    required_count: "1",
    extra_installments: "0",
    defer_days: "0",
    card_ids: [],
    party_ids: [],
    pos_programs: [],
    tags: [],
    source_url: "",
    campaign_id: initial.campaign_id || "",
    event_id: initial.event_id || "",
    received: "0",
    confirmed: false,
    active: true,
    ...item,
    ...initial,
    ...(entity === "vehicle_record" && editing
      ? {
          amount: money(item.amount_cents),
          installments: (item.installments || []).map((row) => ({
            date: row.date,
            amount: money(row.amount_cents),
          })),
        }
      : {}),
    ...(entity === "campaign" && editing
      ? { min_spend: money(item.min_spend_cents) }
      : {}),
    ...Object.fromEntries(
      ["reward_value", "per_tx_cap", "total_cap", "received"].map((key) => [
        key,
        String(item[key] ?? 0).replace(".", ","),
      ]),
    ),
  }));
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [paymentSearch, setPaymentSearch] = useState(""),
    [tagText, setTagText] = useState((item.tags || []).join(", "));
  const feedback = useSaveFeedback();
  const [validation, setValidation] = useState("");
  const change = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const field = (key, label, type = "text", required = false) => (
    <label
      className="cari-field"
      data-field-width={
        ["name", "holder", "title", "owner", "vin"].includes(key)
          ? "wide"
          : ["year", "km", "lastFour", "cut"].includes(key)
            ? "short"
            : "normal"
      }
    >
      {label}
      <input
        name={key}
        type={type}
        required={required}
        value={form[key] ?? ""}
        min={type === "number" ? 0 : undefined}
        onChange={(e) => change(key, e.target.value)}
      />
    </label>
  );
  const amountField = (key, label) => (
    <label className="cari-field">
      {label}
      <MoneyInput
        name={key}
        value={String(form[key] ?? "0")}
        onValueChange={(value) => change(key, value)}
      />
    </label>
  );
  const date = (key, label, required = false) => (
    <label className="cari-field">
      {label}
      <DatePicker
        value={form[key]}
        onChange={(value) => change(key, value)}
        today={data.today}
        label={label}
        name={key}
        required={required}
      />
    </label>
  );
  const select = (key, label, options) => (
    <label className="cari-field">
      {label}
      <SelectControl
        modern
        aria-label={label}
        required={key.endsWith("_id")}
        value={form[key]}
        onChange={(e) => change(key, e.target.value)}
      >
        {key.endsWith("_id") && <option value="">Seçin</option>}
        {options.map(([value, text]) => (
          <option value={value} key={value}>
            {text}
          </option>
        ))}
      </SelectControl>
    </label>
  );
  const multi = (key, label, options) => (
    <fieldset className="tracking-options">
      <legend>{label}</legend>
      {options.map(([id, text]) => (
        <label className="check-label" key={id}>
          <input
            type="checkbox"
            checked={form[key].includes(id)}
            onChange={(e) =>
              change(
                key,
                e.target.checked
                  ? [...form[key], id]
                  : form[key].filter((value) => value !== id),
              )
            }
          />
          {text}
        </label>
      ))}
      {!options.length && <p className="muted">Önce ilgili kaydı ekleyin.</p>}
    </fieldset>
  );
  async function save(e) {
    e.preventDefault();
    if (busy || readOnly) return;
    setBusy(true);
    feedback.setPhase("saving");
    setError("");
    try {
      const body = {
        ...form,
        tags: tagText
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        requestId: form.requestId,
      };
      for (const key of [
        "amount",
        "reward_value",
        "per_tx_cap",
        "total_cap",
        "min_spend",
        "received",
      ])
        body[key] = normalizeMoney(String(body[key]));
      body.installments = form.installments.map((row) => ({
        ...row,
        amount: normalizeMoney(row.amount),
      }));
      const r = await api(entity + "_save", body);
      onState(r.state);
      notify("Kayıt tamamlandı", form.name || form.title || "");
      if (entity === "vehicle_record" && !editing) {
        await feedback.complete(() => {
          setForm((old) => ({
            ...old,
            requestId: requestId(),
            title: "",
            company: "",
            km: String(
              data.vehicles?.find((v) => v.id === Number(old.vehicle_id))?.km ||
                0,
            ),
            next_km: "0",
            estimated: false,
            amount: "0",
            notes: "",
            policy_no: "",
            date: data.today,
            end_date: "",
            next_date: "",
            due_date: "",
            payment_events: [],
            installments: [],
            reason: "",
          }));
          setValidation("");
        });
      } else onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
      feedback.setPhase((p) => (p === "saving" ? "preview" : p));
    }
  }
  const title =
    entity === "vehicle"
      ? editing
        ? "Aracı düzenle"
        : "Araç ekle"
      : entity === "vehicle_record"
        ? editing
          ? "Araç kaydını düzenle"
          : "Araç kaydı ekle"
        : entity === "campaign"
          ? editing
            ? "Kampanyayı düzenle"
            : "Kampanya ekle"
          : "Kampanya işlemi";
  if (entity === "vehicle_record" && !readOnly)
    return (
      <EntrySurface
        key={form.requestId}
        variant="inline"
        title={editing ? "Araç işlemini düzenle" : "Yeni araç işlemi"}
        onClose={onClose}
        busy={busy}
        autoFocus={false}
      >
        <EntryForm
          onSubmit={save}
          className="transaction-form vehicle-transaction-form"
          data-save-phase={feedback.phase}
          onValidation={setValidation}
          onEdit={() => setError("")}
          hideSummary
        >
          <div className="sheet-scroll">
            <div className="transaction-main" inert={busy ? true : undefined}>
              <div className="transaction-heading">
                <h2>{editing ? "İşlemi düzenle" : "Yeni işlem"}</h2>
                <div className="transaction-meta">
                  <DatePicker
                    iconOnly
                    value={form.date}
                    today={data.today}
                    label="İşlem tarihi"
                    required
                    onChange={(v) => change("date", v)}
                  />
                </div>
                <div
                  className="operation-choices"
                  role="group"
                  aria-label="Kayıt türü"
                >
                  {Object.entries(vehicleTypes).map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      aria-pressed={form.type === value}
                      onClick={() => change("type", value)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="transaction-values">
                {field("title", "İşlem / dönem adı *", "text", true)}
                {field(
                  "company",
                  form.type === "maintenance" ? "Servis" : "Şirket / kurum",
                )}
                {amountField("amount", "Toplam tutar (TL)")}
              </div>
              <div className="transaction-conditions">
                {context.initial?.vehicle_id ? (
                  <div className="cari-field">
                    <span>Araç</span>
                    <span className="static-control">
                      {
                        data.vehicles.find(
                          (v) => v.id === Number(form.vehicle_id),
                        )?.plate
                      }
                    </span>
                  </div>
                ) : (
                  select(
                    "vehicle_id",
                    "Araç",
                    data.vehicles
                      .filter((v) => v.active || v.id === item.vehicle_id)
                      .map((v) => [v.id, v.plate + " · " + v.name]),
                  )
                )}
                {form.type === "maintenance"
                  ? field("km", "İşlem kilometresi", "number")
                  : date("end_date", "Geçerlilik sonu")}
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={form.estimated}
                    onChange={(e) => change("estimated", e.target.checked)}
                  />
                  Tahmini tutar
                </label>
                <details className="transaction-more">
                  <summary aria-label="Diğer bilgiler" title="Diğer bilgiler">
                    <ChevronDown size={18} />
                  </summary>
                  <div className="transaction-option-fields">
                    {["insurance", "casco"].includes(form.type) &&
                      field("policy_no", "Poliçe numarası")}
                    {date("due_date", "Ödeme son tarihi")}
                    {form.type === "maintenance" && (
                      <>
                        {select(
                          "maintenance_kind",
                          "Bakım kalemi",
                          Object.entries(maintenanceKinds),
                        )}
                        {date("next_date", "Sonraki bakım tarihi")}
                        {field(
                          "next_km",
                          "Sonraki bakım kilometresi",
                          "number",
                        )}
                      </>
                    )}
                    {field(
                      "reminder_days",
                      "Kaç gün önce hatırlatılsın?",
                      "number",
                    )}
                    {field("notes", "Notlar")}
                    {editing && can(data.user, "admin") && (
                      <label className="check-label">
                        <input
                          type="checkbox"
                          checked={form.active}
                          onChange={(e) => change("active", e.target.checked)}
                        />
                        Takipte
                      </label>
                    )}
                    <details className="cari-fold">
                      <summary>Prim / ödeme planı</summary>
                      <p className="muted">
                        Taksitlerin toplamı kayıt tutarına eşit olmalı. Gerçek
                        ödemeler vadesi en eski taksitten düşülür.
                      </p>
                      {form.installments.map((row, index) => (
                        <div className="schedule-row" key={index}>
                          <DatePicker
                            label={"Taksit " + (index + 1) + " tarihi"}
                            value={row.date}
                            today={data.today}
                            onChange={(date) =>
                              change(
                                "installments",
                                form.installments.map((r, i) =>
                                  i === index ? { ...r, date } : r,
                                ),
                              )
                            }
                          />
                          <MoneyInput
                            value={row.amount}
                            onValueChange={(amount) =>
                              change(
                                "installments",
                                form.installments.map((r, i) =>
                                  i === index ? { ...r, amount } : r,
                                ),
                              )
                            }
                          />
                          <button
                            type="button"
                            className="text-button"
                            onClick={() =>
                              change(
                                "installments",
                                form.installments.filter((_, i) => i !== index),
                              )
                            }
                          >
                            Kaldır
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() =>
                          change("installments", [
                            ...form.installments,
                            { date: form.due_date || data.today, amount: "0" },
                          ])
                        }
                      >
                        Taksit ekle
                      </button>
                    </details>
                    <details className="cari-fold">
                      <summary>
                        Gerçek ödemeleri bağla ({form.payment_events.length})
                      </summary>
                      <p className="muted">
                        Mevcut giderler bağlanır; yeni banka veya kart işlemi
                        oluşturulmaz.
                      </p>
                      <label className="cari-field">
                        Ödeme ara
                        <input
                          value={paymentSearch}
                          onChange={(e) => setPaymentSearch(e.target.value)}
                        />
                      </label>
                      <div className="tracking-payment-list">
                        {data.events
                          .filter(
                            (e) =>
                              (paymentAmount(e) > 0 ||
                                form.payment_events.includes(e.id)) &&
                              `${e.description} ${e.account_name || ""} ${e.card_name || ""}`
                                .toLocaleLowerCase("tr")
                                .includes(
                                  paymentSearch.toLocaleLowerCase("tr"),
                                ),
                          )
                          .map((e) => (
                            <label className="check-label" key={e.id}>
                              <input
                                type="checkbox"
                                checked={form.payment_events.includes(e.id)}
                                onChange={(event) =>
                                  change(
                                    "payment_events",
                                    event.target.checked
                                      ? [...form.payment_events, e.id]
                                      : form.payment_events.filter(
                                          (id) => id !== e.id,
                                        ),
                                  )
                                }
                              />
                              <span>
                                {dateLabel(e.event_date)} ·{" "}
                                {e.description || e.kind}
                                <small>
                                  {e.account_name || e.card_name} ·{" "}
                                  {fmt(paymentAmount(e))} TL
                                  {e.cancelled ? " · İptal" : ""}
                                </small>
                              </span>
                            </label>
                          ))}
                      </div>
                    </details>
                  </div>
                </details>
              </div>
              {editing && (
                <label className="cari-field edit-reason">
                  Değişiklik gerekçesi *
                  <input
                    name="reason"
                    required
                    value={form.reason}
                    onChange={(e) => change("reason", e.target.value)}
                  />
                </label>
              )}
            </div>
            <aside className="transaction-preview">
              <h3>İşlemin etkisi</h3>
              <p>
                {form.estimated
                  ? "Tahmini kayıt; kesin borç veya ödeme oluşturmaz."
                  : "Araç kaydı güncellenir. Yalnız bağlanan mevcut ödemeler hesaba katılır; ikinci ödeme oluşturulmaz."}
              </p>
              <small>{form.payment_events.length} bağlı ödeme</small>
              <SaveNotice phase={feedback.phase} error={validation || error} />
              <div className="sheet-footer">
                <button
                  type="button"
                  className="secondary-button"
                  disabled={busy}
                  onClick={onClose}
                >
                  Vazgeç
                </button>
                <button className="primary-button" disabled={busy}>
                  {busy ? "Kaydediliyor…" : editing ? "Güncelle" : "Kaydet"}
                </button>
              </div>
            </aside>
          </div>
        </EntryForm>
      </EntrySurface>
    );
  return (
    <EntrySurface
      key={form.requestId}
      variant={
        readOnly ? "modal" : entity === "vehicle" && !editing ? "page" : "dock"
      }
      title={readOnly ? "Kayıt bilgileri" : title}
      onClose={onClose}
      busy={busy}
    >
      <EntryForm onSubmit={save}>
        <div className="sheet-scroll">
          <fieldset disabled={readOnly || busy} className="tracking-fields">
            {entity === "vehicle" ? (
              <>
                <FormSection title="Araç bilgileri">
                  {field("plate", "Plaka *", "text", true)}
                  {field("name", "Marka / model *", "text", true)}
                  {select(
                    "vehicle_kind",
                    "Araç türü",
                    Object.entries(vehicleKinds),
                  )}
                  {form.vehicle_kind === "car" &&
                    select(
                      "body_style",
                      "Gövde tipi",
                      Object.entries(bodyStyles),
                    )}
                  {field("year", "Model yılı", "number")}
                  {field("km", "Güncel kilometre", "number")}
                </FormSection>
                <FormSection title="Araç ayrıntıları" optional>
                  {field("owner", "Ruhsat sahibi")}
                  {field("vin", "Şasi numarası")}
                </FormSection>
              </>
            ) : entity === "vehicle_record" ? (
              <>
                <FormSection title="Kayıt bilgileri">
                  {select(
                    "vehicle_id",
                    "Araç",
                    (data.vehicles || [])
                      .filter((v) => v.active || v.id === item.vehicle_id)
                      .map((v) => [v.id, v.plate + " · " + v.name]),
                  )}
                  {select("type", "Kayıt türü", Object.entries(vehicleTypes))}
                  {field("title", "İşlem / dönem adı *", "text", true)}
                  {field(
                    "company",
                    form.type === "maintenance" ? "Servis" : "Şirket / kurum",
                  )}
                  {["insurance", "casco"].includes(form.type) &&
                    field("policy_no", "Poliçe numarası")}
                  {date(
                    "date",
                    ["insurance", "casco"].includes(form.type)
                      ? "Başlangıç tarihi *"
                      : "İşlem tarihi *",
                    true,
                  )}
                  {["insurance", "casco", "inspection"].includes(form.type) &&
                    date("end_date", "Geçerlilik sonu")}
                  {amountField("amount", "Toplam tutar (TL)")}
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={form.estimated}
                      onChange={(e) => change("estimated", e.target.checked)}
                    />
                    Tahmini tutar; ödeme planına eklenmesin
                  </label>
                  {date("due_date", "Ödeme son tarihi")}
                  {form.type === "maintenance" && (
                    <>
                      {select(
                        "maintenance_kind",
                        "Bakım kalemi",
                        Object.entries(maintenanceKinds),
                      )}
                      {field("km", "İşlem kilometresi", "number")}
                      {date("next_date", "Sonraki bakım tarihi")}
                      {field("next_km", "Sonraki bakım kilometresi", "number")}
                    </>
                  )}
                  {field(
                    "reminder_days",
                    "Kaç gün önce hatırlatılsın?",
                    "number",
                  )}
                </FormSection>
                <details className="cari-fold">
                  <summary>Prim / ödeme planı</summary>
                  <p className="muted">
                    Taksitlerin toplamı kayıt tutarına eşit olmalı. Gerçek
                    ödemeler vadesi en eski taksitten düşülür.
                  </p>
                  {form.installments.map((row, index) => (
                    <div className="schedule-row" key={index}>
                      <DatePicker
                        label={"Taksit " + (index + 1) + " tarihi"}
                        value={row.date}
                        today={data.today}
                        onChange={(date) =>
                          change(
                            "installments",
                            form.installments.map((r, i) =>
                              i === index ? { ...r, date } : r,
                            ),
                          )
                        }
                      />
                      <MoneyInput
                        value={row.amount}
                        onValueChange={(amount) =>
                          change(
                            "installments",
                            form.installments.map((r, i) =>
                              i === index ? { ...r, amount } : r,
                            ),
                          )
                        }
                      />
                      <button
                        type="button"
                        className="text-button"
                        onClick={() =>
                          change(
                            "installments",
                            form.installments.filter((_, i) => i !== index),
                          )
                        }
                      >
                        Kaldır
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() =>
                      change("installments", [
                        ...form.installments,
                        { date: form.due_date || data.today, amount: "0" },
                      ])
                    }
                  >
                    Taksit ekle
                  </button>
                </details>
                <details className="cari-fold">
                  <summary>
                    Gerçek ödemeleri bağla ({form.payment_events.length})
                  </summary>
                  <p className="muted">
                    Mevcut giderler bağlanır; yeni banka veya kart işlemi
                    oluşturulmaz.
                  </p>
                  <label className="cari-field">
                    Ödeme ara
                    <input
                      value={paymentSearch}
                      onChange={(e) => setPaymentSearch(e.target.value)}
                    />
                  </label>
                  <div className="tracking-payment-list">
                    {data.events
                      .filter(
                        (e) =>
                          (paymentAmount(e) > 0 ||
                            form.payment_events.includes(e.id)) &&
                          `${e.description} ${e.account_name || ""} ${e.card_name || ""}`
                            .toLocaleLowerCase("tr")
                            .includes(paymentSearch.toLocaleLowerCase("tr")),
                      )
                      .map((e) => (
                        <label className="check-label" key={e.id}>
                          <input
                            type="checkbox"
                            checked={form.payment_events.includes(e.id)}
                            onChange={(event) =>
                              change(
                                "payment_events",
                                event.target.checked
                                  ? [...form.payment_events, e.id]
                                  : form.payment_events.filter(
                                      (id) => id !== e.id,
                                    ),
                              )
                            }
                          />
                          <span>
                            {dateLabel(e.event_date)} ·{" "}
                            {e.description || e.kind}
                            <small>
                              {e.account_name || e.card_name} ·{" "}
                              {fmt(paymentAmount(e))} TL
                              {e.cancelled ? " · İptal" : ""}
                            </small>
                          </span>
                        </label>
                      ))}
                  </div>
                </details>
              </>
            ) : entity === "campaign" ? (
              <>
                <FormSection title="Kampanya bilgileri">
                  {field("name", "Kampanya adı *", "text", true)}
                  {multi(
                    "card_ids",
                    "Geçerli kartlar *",
                    data.cards
                      .filter((c) => c.active || form.card_ids.includes(c.id))
                      .map((c) => [c.id, c.name]),
                  )}
                  {date("start_date", "Başlangıç tarihi *", true)}
                  {date("end_date", "Bitiş tarihi *", true)}
                  {select("participation", "Katılım durumu", [
                    ["not_required", "Katılım gerekmiyor"],
                    ["required", "Katılım gerekiyor"],
                    ["joined", "Katıldım"],
                  ])}
                  {date("join_by", "Katılım son günü")}
                  {select(
                    "reward_type",
                    "Kazanç türü",
                    Object.entries(rewardTypes),
                  )}
                  {select("reward_mode", "Kazanç hesabı", [
                    ["fixed", "İşlem başına sabit"],
                    ["percent", "Harcamanın yüzdesi"],
                  ])}
                  {amountField(
                    "reward_value",
                    form.reward_mode === "percent"
                      ? "Kazanç oranı (%)"
                      : form.reward_type === "points"
                        ? "İşlem başına puan"
                        : "İşlem başına kazanç (TL)",
                  )}
                  {amountField("min_spend", "Asgari işlem tutarı (TL)")}
                  {field("required_count", "Gerekli işlem sayısı", "number")}
                  {amountField(
                    "per_tx_cap",
                    form.reward_type === "points"
                      ? "İşlem başına puan sınırı (0: sınırsız)"
                      : "İşlem başına kazanç sınırı (TL, 0: sınırsız)",
                  )}
                  {amountField(
                    "total_cap",
                    form.reward_type === "points"
                      ? "Toplam puan sınırı (0: sınırsız)"
                      : "Toplam kazanç sınırı (TL, 0: sınırsız)",
                  )}
                  {form.reward_type === "installments" &&
                    field("extra_installments", "Ek taksit sayısı", "number")}
                  {form.reward_type === "deferment" &&
                    field("defer_days", "Erteleme süresi (gün)", "number")}
                </FormSection>
                <details className="cari-fold">
                  <summary>Geçerli yerler ve POS</summary>
                  {multi(
                    "party_ids",
                    "Tedarikçiler (boşsa tümü)",
                    data.parties
                      .filter((p) => p.type === "Tedarikçi")
                      .map((p) => [p.id, p.name]),
                  )}
                  {multi(
                    "pos_programs",
                    "POS banka / programı",
                    POS_PROGRAMS.map((p) => [p.code, p.label]),
                  )}
                  <label className="cari-field">
                    Etiket / sektör kapsamı (virgülle ayırın)
                    <input
                      value={tagText}
                      onChange={(e) => setTagText(e.target.value)}
                    />
                  </label>
                </details>
                {field("source_url", "Kampanya kaynak bağlantısı", "url")}
              </>
            ) : (
              <>
                {select(
                  "campaign_id",
                  "Kampanya",
                  (data.campaigns || [])
                    .filter((c) => c.active || c.id === form.campaign_id)
                    .map((c) => [c.id, c.name]),
                )}
                {select(
                  "event_id",
                  "Kart harcaması",
                  cardPurchases(data)
                    .filter((e) => {
                      const c = data.campaigns.find(
                        (c) => c.id === Number(form.campaign_id),
                      );
                      return c && campaignMatches(c, e, data);
                    })
                    .map((e) => [
                      e.id,
                      `${dateLabel(e.event_date)} · ${e.description || e.party_name} · ${fmt(e.amount_cents)} TL`,
                    ]),
                )}
                {amountField(
                  "received",
                  "Alınan kazanç (kampanyanın puan / TL biriminde)",
                )}
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={form.confirmed}
                    onChange={(e) => change("confirmed", e.target.checked)}
                  />
                  Kazanç banka tarafından verildi
                </label>
                <p className="muted">Bu kayıt nakit bakiyesini değiştirmez.</p>
              </>
            )}
            {entity !== "campaign_entry" && (
              <FormSection title="Notlar" optional>
                <label className="cari-field">
                  Notlar
                  <textarea
                    value={form.notes}
                    maxLength={2000}
                    onChange={(e) => change("notes", e.target.value)}
                  />
                </label>
              </FormSection>
            )}
            {editing && can(data.user, "admin") && (
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => change("active", e.target.checked)}
                />
                {entity === "vehicle_record" ? "Takipte" : "Aktif"}
              </label>
            )}
          </fieldset>
          {editing && (
            <details className="cari-fold">
              <summary>Değişiklik geçmişi</summary>
              <AuditHistory entity={entity} id={item.id} data={data} />
            </details>
          )}
          {error && (
            <p role="alert" className="cari-error">
              {error}
            </p>
          )}
        </div>
        <div className="sheet-footer">
          <button
            type="button"
            className="secondary-button"
            onClick={onClose}
            disabled={busy}
          >
            Vazgeç
          </button>
          {!readOnly && (
            <button className="primary-button" disabled={busy}>
              {busy ? "Kaydediliyor…" : "Kaydet"}
            </button>
          )}
        </div>
      </EntryForm>
    </EntrySurface>
  );
}

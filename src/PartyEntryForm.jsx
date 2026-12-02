import { SaveNotice } from "./SaveNotice";
import { Button, Input } from "./components/ui/controls";
import { InstallmentPlanFields } from "./InstallmentPlanFields";
import { fmt } from "./ui";
import { transactionPreview } from "./transaction-preview.mjs";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Check,
  LoaderCircle,
  CalendarClock,
  CalendarSync,
  ChevronDown,
} from "lucide-react";
import { EntrySurface } from "./EntrySurface";
import { EntryForm } from "./EntryForm";
import { SelectControl } from "./SelectControl";
import { TagInput } from "./TagInput";
import { MoneyInput } from "./MoneyInput";
import { DatePicker, Popover } from "./DatePicker";
import { operations } from "./operations.mjs";
export function PartyEntryForm({
  context,
  data,
  party,
  e,
  f,
  formId,
  ready,
  change,
  choose,
  setF,
  paymentMode,
  setPaymentMode,
  save,
  onClose,
  busy,
  error,
  feedback,
  clearError,
  invoice,
  invoiceReturn,
  borcland,
  needsAccount,
  opts,
  effect,
}) {
  const [validation, setValidation] = useState("");
  const mainRef = useRef(null);
  const [expanded, setExpanded] = useState(false),
    [attention, setAttention] = useState(false),
    [dateSelected, setDateSelected] = useState(
      Boolean(e.id || context.initial?.date),
    );
  const previousOperation = useRef(null);
  const [installmentAnchor, setInstallmentAnchor] = useState(null);
  useEffect(() => {
    setValidation("");
    setDateSelected(Boolean(e.id || context.initial?.date));
    setExpanded(false);
    previousOperation.current = null;
  }, [f.requestId]);
  const transfer = ["transfer", "card_payment", "cash_advance"].includes(
    f.operation,
  );
  const salary =
      f.operation === "salary" ||
      (f.operation === "staff_credit" && f.paymentPurpose !== "Tahsilat"),
    staff = party?.type === "Personel",
    hasDue = invoice || salary || f.scheduled || Boolean(f.linkedId),
    accountRequired = needsAccount && !salary;
  const partialRequired = invoice && f.immediate;
  const requiredSignature = [
    accountRequired ? "account" : "",
    transfer ? "target" : "",
    partialRequired ? "settled" : "",
  ].join("|");
  const missing =
    (accountRequired && !f.account && !f.cardId) ||
    (partialRequired && !f.settled) ||
    (transfer && (f.operation === "transfer" ? !f.target : !f.account));
  const hasExtras = Boolean(
    f.operation &&
    ((f.cardId && invoice) ||
      (!party && !context.lockedCardId) ||
      !staff ||
      (invoiceReturn && !f.immediate)),
  );
  useLayoutEffect(() => {
    const changed = previousOperation.current !== f.operation;
    previousOperation.current = f.operation;
    if (changed) {
      setExpanded(false);
      if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
        const node = mainRef.current?.querySelector(".transaction-conditions");
        node?.getAnimations().forEach((a) => a.cancel());
        node?.animate([{ opacity: 0.35 }, { opacity: 1 }], {
          duration: 180,
          easing: "ease-out",
        });
      }
    }
    setAttention(Boolean(missing));
    const timer = setTimeout(() => setAttention(false), 750);
    return () => clearTimeout(timer);
  }, [f.operation, requiredSignature]);
  const accountOptions = [
    ["", "Hesap seçin"],
    ...data.accounts.filter((a) => a.active).map((a) => [a.id, a.name]),
    ...data.cards
      .filter((c) => c.active)
      .map((c) => ["card:" + c.id, c.name + " · Kart"]),
  ];
  const control = (label, value, options, onChange, required = false, name) => (
    <label
      className="cari-field"
      data-attention={attention && required && !value ? "true" : undefined}
    >
      {label}
      {required && !label.includes("*") ? " *" : null}
      <SelectControl
        modern
        aria-label={label}
        name={name}
        value={String(value ?? "")}
        required={required}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </SelectControl>
    </label>
  );
  const money = (
    key,
    label,
    value,
    onValueChange,
    required = false,
    disabled = false,
  ) => (
    <label
      className="cari-field"
      data-attention={attention && required && !value ? "true" : undefined}
    >
      {label}
      {required && !label.includes("*") ? " *" : null}
      <MoneyInput
        name={key}
        aria-label={label}
        value={value}
        onValueChange={onValueChange}
        required={required}
        disabled={disabled}
        placeholder="0,00"
      />
    </label>
  );
  const setAccount = (value) =>
    setF((s) => ({
      ...s,
      account: value.startsWith("card:") ? "" : value,
      cardId: value.startsWith("card:") ? Number(value.slice(5)) : "",
      immediate: invoice || salary ? Boolean(value) : s.immediate,
      settled: value ? (paymentMode === "full" ? s.amount : s.settled) : "0",
    }));
  const options = staff
    ? ["employee_purchase", "staff_credit"]
    : opts.filter(
        (op) => op !== "employee_expense" && op !== "employee_advance",
      );
  const tagControl = (
    <label className="cari-field">
      <span>Etiket</span>
      <TagInput
        value={f.tag}
        selectOnFocus={Boolean(e.id)}
        onChange={(v) => change("tag", v)}
        options={[
          ...new Set([
            "Genel",
            "Gıda",
            "Kırtasiye",
            "Otomotiv",
            ...data.events.map((event) => event.tag || "Genel"),
          ]),
        ]}
      />
    </label>
  );
  const extraFields = (
    <>
      {hasExtras && (
        <details
          className="transaction-more"
          open={expanded}
          onToggle={(ev) => setExpanded(ev.currentTarget.open)}
        >
          <summary aria-label="Diğer bilgiler" title="Diğer bilgiler">
            <ChevronDown size={18} />
          </summary>
          <div className="transaction-option-fields">
            {f.cardId && invoice && (
              <label className="cari-field compact-date">
                Kart dönem tarihi
                <DatePicker
                  value={f.periodDate}
                  today={data.today}
                  label="Kart dönem tarihi"
                  onChange={(v) => change("periodDate", v)}
                />
              </label>
            )}
            {!party && !context.lockedCardId && (
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={f.scheduled}
                  onChange={(e) => change("scheduled", e.target.checked)}
                />
                Planlı işlem
              </label>
            )}
            {invoiceReturn &&
              !f.immediate &&
              control(
                "İade yöntemi",
                f.returnMode,
                [
                  ["offset", "Cari hesaptan düş"],
                  ["later", "Sonra öde / tahsil et"],
                ],
                (v) => change("returnMode", v),
              )}
            {!staff && (
              <label className="cari-field">
                Belge / fatura no
                <input
                  name="document"
                  value={f.document}
                  maxLength={160}
                  onChange={(event) => change("document", event.target.value)}
                />
              </label>
            )}
          </div>
        </details>
      )}
    </>
  );
  const conditions = (
    <div className="transaction-conditions">
      {borcland &&
        control(
          "Borç ekleme şekli",
          f.operation,
          [
            ["employee_purchase", "İşletmeden alışveriş"],
            ["employee_expense", "Personel adına ödeme"],
            ["employee_advance", "Avans"],
          ],
          choose,
        )}
      {staff &&
        f.operation === "staff_credit" &&
        control(
          "Borçlanma sebebi",
          f.paymentPurpose,
          ["Maaş", "Prim", "Tahsilat", "Şirket adına harcama", "Diğer"].map(
            (v) => [v, v],
          ),
          (v) =>
            setF((old) => ({
              ...old,
              paymentPurpose: v,
              account: "",
              cardId: "",
              immediate: false,
              settled: "0",
            })),
          true,
          "paymentPurpose",
        )}

      {context.lockedCardId && (
        <div className="cari-field">
          <span>Kredi kartı</span>
          <span className="static-control">
            {
              data.cards.find((c) => c.id === Number(context.lockedCardId))
                ?.name
            }
          </span>
        </div>
      )}
      {salary &&
        control(
          "İşlem hesabı",
          f.immediate ? f.account : "",
          [
            ["", "Ödeme yapılmadı"],
            ...data.accounts.filter((a) => a.active).map((a) => [a.id, a.name]),
          ],
          (value) => {
            setPaymentMode("full");
            setF((s) => ({
              ...s,
              immediate: Boolean(value),
              account: value,
              cardId: "",
              settled: "0",
            }));
          },
          false,
          "salaryAccount",
        )}
      {salary &&
        money(
          "settled",
          "Ödenen tutar (TL)",
          f.immediate ? (paymentMode === "full" ? f.amount : f.settled) : "",
          (v) => {
            setPaymentMode("partial");
            change("settled", v);
          },
          Boolean(f.immediate),
          !f.immediate,
        )}
      {(accountRequired || invoice || f.operation === "employee_advance") &&
        !context.lockedCardId &&
        !["card_payment", "cash_advance"].includes(f.operation) &&
        control(
          invoice
            ? "Ödeme / tahsilat hesabı"
            : accountRequired
              ? "İşlem hesabı *"
              : "İşlem hesabı (isteğe bağlı)",
          f.cardId ? "card:" + f.cardId : f.account,
          transfer
            ? accountOptions.filter(([v]) => !String(v).startsWith("card:"))
            : accountOptions.map(([v, t]) => [
                v,
                !v && invoice ? "Açık hesap · ödeme yok" : t,
              ]),
          setAccount,
          accountRequired,
          "account",
        )}
      {invoice &&
        money(
          "settled",
          f.operation === "sale" || f.operation === "supplier_return"
            ? "Şimdi tahsil edilen (TL) *"
            : "Şimdi ödenen (TL) *",
          f.immediate ? (paymentMode === "full" ? f.amount : f.settled) : "",
          (v) => {
            setPaymentMode("partial");
            change("settled", v);
          },
          partialRequired,
          !f.immediate,
        )}
      {staff &&
        f.operation === "payment" &&
        control(
          "Ödeme amacı",
          f.paymentPurpose,
          [
            ["Maaş", "Maaş"],
            ["Avans", "Avans"],
            ["Diğer", "Diğer"],
          ],
          (v) => change("paymentPurpose", v),
        )}
      {f.operation === "opening" &&
        control(
          "Bakiye yönü",
          f.direction,
          [
            ["Alacak", "Alacak"],
            ["Borç", "Borç"],
          ],
          (v) => change("direction", v),
        )}
      {transfer &&
        control(
          f.operation === "cash_advance"
            ? "Paranın gireceği hesap *"
            : f.operation === "card_payment"
              ? "Ödeme kaynağı *"
              : "Hedef hesap *",
          f.operation === "transfer" ? f.target : f.account,
          [
            ["", "Hesap seçin"],
            ...data.accounts
              .filter(
                (a) =>
                  a.active &&
                  (f.operation !== "transfer" || a.id !== f.account),
              )
              .map((a) => [a.id, a.name]),
          ],
          (v) => change(f.operation === "transfer" ? "target" : "account", v),
          true,
        )}
      {!context.lockedPartyId &&
        !context.lockedCardId &&
        !transfer &&
        control(
          "Cari (isteğe bağlı)",
          f.partyId,
          [
            ["", "Bağımsız işlem"],
            ...data.parties.filter((p) => p.active).map((p) => [p.id, p.name]),
          ],
          (v) =>
            setF((s) => {
              const incoming = ["income", "collection"].includes(s.operation);
              return {
                ...s,
                partyId: v,
                operation: v
                  ? incoming
                    ? "collection"
                    : "payment"
                  : incoming
                    ? "income"
                    : "expense",
                immediate: false,
              };
            }),
          false,
          "partyId",
        )}
      {extraFields}
    </div>
  );
  return (
    <EntrySurface
      key={f.requestId}
      variant="inline"
      externalFormId={formId}
      resetKey={f.requestId + String(ready)}
      title={e.id ? "İşlemi düzenle" : "Yeni işlem"}
      onClose={onClose}
      busy={busy}
      autoFocus={false}
    >
      <EntryForm
        id={formId}
        onSubmit={save}
        className="transaction-form"
        data-save-phase={feedback.phase}
        aria-busy={busy}
        onValidation={setValidation}
        onEdit={clearError}
        hideSummary
      >
        <div className="sheet-scroll">
          <div
            className="transaction-main"
            ref={mainRef}
            inert={busy ? true : undefined}
          >
            <div className="transaction-heading">
              <h2>{e.id ? "İşlemi düzenle" : "Yeni işlem"}</h2>
              <div
                className="operation-choices"
                role="group"
                aria-label="İşlem"
              >
                {options
                  .filter((op) => op !== "purchase_no_invoice")
                  .map((op) => (
                    <button
                      key={op}
                      type="button"
                      aria-pressed={
                        f.operation === op ||
                        (op === "employee_purchase" && borcland) ||
                        (op === "staff_credit" &&
                          ["salary", "meal", "collection", "payment"].includes(
                            f.operation,
                          )) ||
                        (op === "purchase_invoice" &&
                          f.operation === "purchase_no_invoice")
                      }
                      onClick={() => choose(op)}
                    >
                      {op === "purchase_invoice"
                        ? "Alış"
                        : context.settlement && op === "expense"
                          ? "Ödeme"
                          : operations[op]}
                    </button>
                  ))}
              </div>
              <div className="transaction-meta">
                <div className="cari-field compact-date">
                  <DatePicker
                    value={f.date}
                    today={data.today}
                    max={f.scheduled ? undefined : data.today}
                    required
                    label="İşlem tarihi"
                    iconOnly
                    textOnly={false}
                    displayText={
                      dateSelected
                        ? new Date(f.date + "T12:00:00Z").toLocaleDateString(
                            "tr-TR",
                            { day: "numeric", month: "short", timeZone: "UTC" },
                          )
                        : undefined
                    }
                    timeValue={f.time}
                    onTimeChange={(v) => change("time", v)}
                    onChange={(v) => {
                      setDateSelected(true);
                      setF((s) => ({
                        ...s,
                        date: v,
                        periodDate: s.periodDate === s.date ? v : s.periodDate,
                      }));
                    }}
                  />
                </div>
                {hasDue && (
                  <DatePicker
                    value={f.due}
                    today={data.today}
                    label="Vade"
                    iconOnly
                    icon={CalendarClock}
                    onChange={(v) => change("due", v)}
                  />
                )}
                {!hasDue && (
                  <button
                    type="button"
                    className="list-icon"
                    disabled
                    aria-label="Vade bu işlemde kullanılmaz"
                    title="Vade bu işlemde kullanılmaz"
                  >
                    <CalendarClock size={18} />
                  </button>
                )}
                <button
                  type="button"
                  className="list-icon"
                  aria-label="Taksitli işlem"
                  title="Taksitli işlem"
                  aria-expanded={Boolean(installmentAnchor)}
                  data-draft-value={f.installments}
                  onClick={(ev) =>
                    setInstallmentAnchor(
                      installmentAnchor ? null : ev.currentTarget,
                    )
                  }
                >
                  <CalendarSync size={18} />
                </button>
                {installmentAnchor && (
                  <Popover
                    anchor={installmentAnchor}
                    onClose={() => setInstallmentAnchor(null)}
                    label="Taksitli işlem"
                  >
                    {party &&
                    [
                      "employee_purchase",
                      "employee_expense",
                      "employee_advance",
                      "staff_credit",
                      "salary",
                      "meal",
                      "purchase_invoice",
                      "sale",
                      "supplier_return",
                      "customer_return",
                    ].includes(f.operation) &&
                    !(
                      f.operation === "staff_credit" &&
                      f.paymentPurpose === "Tahsilat"
                    ) ? (
                      <InstallmentPlanFields
                        form={f}
                        change={change}
                        today={data.today}
                      />
                    ) : f.cardId && !party && !e.id ? (
                      control(
                        "Taksit sayısı",
                        f.installments,
                        Array.from({ length: 36 }, (_, i) => [
                          i + 1,
                          i ? `${i + 1} taksit` : "Tek çekim",
                        ]),
                        (v) => change("installments", Number(v)),
                      )
                    ) : (
                      <p className="cari-hint">
                        Taksit ayrıntıları yeni kredi kartı harcama/iade
                        kaydında girilir. Cari ödeme tek kayıttır.
                      </p>
                    )}
                  </Popover>
                )}
              </div>
            </div>
            <input
              type="hidden"
              name="operation"
              value={f.operation}
              data-draft-value={f.operation}
            />
            <input
              type="hidden"
              name="installments"
              value={f.installments}
              data-draft-value={f.installments}
            />
            <input
              type="hidden"
              name="planDraft"
              value={JSON.stringify([
                f.planEnabled,
                f.partyInstallments,
                f.partyFirstDate,
                f.paymentInstallments,
                f.paymentFirstDate,
                f.paymentPaid,
              ])}
              data-draft-value={JSON.stringify([
                f.planEnabled,
                f.partyInstallments,
                f.partyFirstDate,
                f.paymentInstallments,
                f.paymentFirstDate,
                f.paymentPaid,
              ])}
            />
            <div className="transaction-values">
              <label className="cari-field">
                Açıklama (isteğe bağlı)
                <Input
                  name="description"
                  aria-label="Açıklama (isteğe bağlı)"
                  value={f.description}
                  placeholder="Açıklama ekleyin"
                  maxLength={1000}
                  onChange={(ev) => change("description", ev.target.value)}
                />
              </label>
              {tagControl}
              {money(
                "amount",
                "Tutar (TL)",
                f.amount,
                (v) => change("amount", v),
                true,
              )}
            </div>
            {f.operation === "card_transfer" &&
              control(
                "Hedef kredi kartı *",
                f.targetCardId,
                [
                  ["", "Kart seçin"],
                  ...data.cards
                    .filter((c) => c.active && c.id !== Number(f.cardId))
                    .map((c) => [c.id, c.name]),
                ],
                (v) => change("targetCardId", v),
                true,
              )}
            {conditions}
            {e.id && (
              <label className="cari-field edit-reason">
                Değişiklik gerekçesi *
                <input
                  name="reason"
                  required
                  value={f.reason}
                  maxLength={1000}
                  onChange={(ev) => change("reason", ev.target.value)}
                />
              </label>
            )}
          </div>
          <aside className="transaction-preview" aria-label="İşlemin etkisi">
            <h3>İşlemin etkisi</h3>
            {party && (
              <BalancePreview
                party={party}
                event={e}
                form={f}
                paymentMode={paymentMode}
              />
            )}
            <p>{f.operation ? effect() : "Başlamak için işlem seçin."}</p>
            <SaveNotice phase={feedback.phase} error={validation || error} />
            <div className="sheet-footer">
              <Button
                variant="outline"
                type="button"
                data-entry-cancel
                className="secondary-button"
                aria-label={
                  e.id ? "Düzenlemeyi iptal et" : "Yeni işlemi iptal et"
                }
                disabled={busy}
                onClick={onClose}
              >
                Vazgeç
              </Button>
              <Button
                type="submit"
                aria-label={e.id ? "Değişiklikleri kaydet" : "İşlemi kaydet"}
                form={formId}
                className="primary-button"
                disabled={busy || !f.operation}
              >
                {busy ? (
                  <LoaderCircle className="loading-spinner" size={16} />
                ) : (
                  <Check size={18} />
                )}
                {busy ? "Kaydediliyor…" : e.id ? "Güncelle" : "Kaydet"}
              </Button>
            </div>
          </aside>
        </div>
      </EntryForm>
    </EntrySurface>
  );
}
function BalancePreview({ party, event, form, paymentMode }) {
  const result = transactionPreview(party, event, form, paymentMode);
  return (
    <dl>
      <div>
        <dt>{event.id ? "Değişiklik" : "Cari etki"}</dt>
        <dd>{result ? fmt(result.delta) + " TL" : "—"}</dd>
      </div>
      <div className="preview-result">
        <dt>Kayıttan sonra</dt>
        <dd>{result ? fmt(result.balance) + " TL" : "—"}</dd>
      </div>
    </dl>
  );
}

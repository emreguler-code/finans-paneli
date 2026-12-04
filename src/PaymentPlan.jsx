import { SelectControl } from "./SelectControl";
import { RecordHost } from "./InlineRecords";
import { matchesChoice } from "./search-query.mjs";
import { ContentColumns } from "./AppShell";
import { PageHeading, SummaryBar } from "./PageLayout";
import { useScopedState } from "./SearchState";
import { useState, useLayoutEffect } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { DatePicker } from "./DatePicker";
import { Sheet } from "./ui";
import { ListTools } from "./ListTools";
import { fmt, can } from "./ui";
import { dateAdd, weekStart, planItems, sortPlanItems } from "./list-utils.mjs";
const label = (d) =>
  new Date(d + "T12:00:00Z").toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
export function PaymentPlan({
  data,
  open,
  exportCSV,
  initialDue = "all",
  initialParty,
  initialDate,
}) {
  const [view, setView] = useScopedState("Ödeme Planı" + ":view", "Aylık"),
    [anchor, setAnchor] = useScopedState(
      "Ödeme Planı" + ":anchor",
      initialDue === "late"
        ? planItems(data)
            .filter((x) => x.date < data.today)
            .sort((a, b) => a.date.localeCompare(b.date))[0]?.date || data.today
        : data.today,
    ),
    [query, setQuery] = useScopedState("Ödeme Planı" + ":query", ""),
    [filters, setFilters] = useState(false),
    [type, setType] = useScopedState(
      "Ödeme Planı" + ":type",
      initialDue === "borç"
        ? "Cari ödeme"
        : initialDue === "alacak"
          ? "Tahsilat"
          : "Tümü",
    ),
    [scope, setScope] = useScopedState("Ödeme Planı" + ":scope", "Tümü"),
    [sort, setSort] = useScopedState("Ödeme Planı" + ":sort", "date-asc");
  const [party, setParty] = useScopedState(
    "Ödeme Planı:party",
    initialParty || "all",
  );
  useLayoutEffect(() => {
    if (initialParty) {
      setParty(initialParty);
      setQuery("");
      setScope("Tümü");
      setType("Tümü");
      setSelectedDate(null);
    }
  }, [initialParty]);
  const [selectedDate, setSelectedDate] = useScopedState(
      "Ödeme Planı:selectedDate",
      null,
    ),
    [extra, setExtra] = useState(null);
  useLayoutEffect(() => {
    if (initialDue === "all") return;
    setQuery("");
    setScope("Tümü");
    setSelectedDate(null);
    setType(
      initialDue === "borç"
        ? "Cari ödeme"
        : initialDue === "alacak"
          ? "Tahsilat"
          : "Tümü",
    );
    setAnchor(
      initialDue === "late"
        ? planItems(data)
            .filter((x) => x.date < data.today)
            .sort((a, b) => a.date.localeCompare(b.date))[0]?.date || data.today
        : data.today,
    );
  }, [initialDue]);
  useLayoutEffect(() => {
    if (initialDate) {
      setAnchor(initialDate);
      setSelectedDate(initialDate);
      setView("Aylık");
    }
  }, [initialDate]);
  let first = anchor,
    last = anchor,
    days = [];
  if (view === "Haftalık") {
    first = weekStart(anchor);
    last = dateAdd(first, 6);
  }
  if (view === "Aylık") {
    first = anchor.slice(0, 7) + "-01";
    const d = new Date(first + "T12:00:00Z");
    d.setUTCMonth(d.getUTCMonth() + 1);
    last = dateAdd(d.toISOString().slice(0, 10), -1);
  }
  const sources = planItems(data).map((item) => {
    const event =
      item.source === "scheduled"
        ? data.events.find((e) => e.id === item.recordId)
        : null;
    return {
      ...item,
      scopeIds:
        item.source === "card"
          ? ["card:" + item.recordId]
          : item.source === "account"
            ? ["account:" + item.recordId]
            : event
              ? [
                  event.account_id && "account:" + event.account_id,
                  event.target_id && "account:" + event.target_id,
                  event.card_id && "card:" + event.card_id,
                ].filter(Boolean)
              : [],
    };
  });
  const all = sortPlanItems(
    sources.filter(
      (x) =>
        matchesChoice(type, x.type) &&
        matchesChoice(party, x.partyId) &&
        (scope === "Tümü" || x.scopeIds.includes(scope)) &&
        `${x.name} ${x.description || ""} ${x.type}`
          .toLocaleLowerCase("tr")
          .includes(query.toLocaleLowerCase("tr")),
    ),
    sort,
  );
  const items = all.filter((x) => x.date >= first && x.date <= last);
  const undated = data.claims
    .filter(
      (c) =>
        !c.due &&
        matchesChoice(party, c.partyId) &&
        matchesChoice(type, c.type === "alacak" ? "Tahsilat" : "Cari ödeme") &&
        scope === "Tümü" &&
        `${c.name} ${c.desc}`
          .toLocaleLowerCase("tr")
          .includes(query.toLocaleLowerCase("tr")),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "tr"));
  const payment = items
      .filter((x) => x.direction < 0)
      .reduce((s, x) => s + x.amount, 0),
    income = items
      .filter((x) => x.direction > 0)
      .reduce((s, x) => s + x.amount, 0);
  const gridFirst = view === "Aylık" ? weekStart(first) : first,
    gridLast = view === "Aylık" ? dateAdd(weekStart(last), 6) : last;
  for (let d = gridFirst; d <= gridLast; d = dateAdd(d, 1)) days.push(d);
  function navigate(n) {
    setSelectedDate(null);
    if (view === "Aylık") {
      const d = new Date(first + "T12:00:00Z");
      d.setUTCMonth(d.getUTCMonth() + n);
      setAnchor(d.toISOString().slice(0, 10));
    } else setAnchor(dateAdd(anchor, n * (view === "Haftalık" ? 7 : 1)));
  }
  function details(x) {
    const entity =
      x.source === "vehicle"
        ? "vehicle_record"
        : x.source === "card"
          ? "card"
          : x.source === "bill" || x.source === "scheduled"
            ? "event"
            : "account";
    const rows =
      entity === "vehicle_record"
        ? data.vehicle_records
        : entity === "card"
          ? data.cards
          : entity === "event"
            ? data.events
            : data.accounts;
    const item = rows.find((r) => String(r.id) === String(x.recordId));
    if (item) open({ entity, item, mode: "view" });
  }
  function settle(x) {
    if (x.source === "vehicle") {
      open({
        entity: "vehicle_record",
        item: data.vehicle_records.find((record) => record.id === x.recordId),
      });
      return;
    }
    if (x.source === "bill") {
      const e = data.events.find((e) => e.id === x.recordId);
      if (e) open({ entity: "event", mode: "view", item: e });
    } else if (x.source === "card") {
      const c = data.cards.find((c) => c.id === x.recordId);
      open(
        can(data.user, "create")
          ? {
              entity: "event",
              initial: {
                kind: "Kart ödemesi",
                cardId: c.id,
                amount: String(c.statement).replace(".", ","),
                description: "Kart borcu ödemesi",
                operation: "card_payment",
              },
            }
          : { entity: "card", item: c, mode: "history" },
      );
    } else if (x.source === "scheduled") {
      const e = data.events.find((e) => e.id === x.recordId);
      open({
        entity: "event",
        mode: "edit",
        item: e,
        initial: { scheduled: false, date: data.today },
      });
    } else {
      const a = data.accounts.find((a) => a.id === x.recordId);
      open({
        entity: "account",
        item: a,
        mode: can(data.user, "edit") ? "edit" : "history",
      });
    }
  }
  const csv = () =>
    exportCSV(
      "odeme-plani",
      ["Tarih", "Ad", "Tür", "Tutar TL"],
      items.map((x) => [
        x.date,
        x.name,
        x.type,
        x.direction ? x.amount / 100 : "",
      ]),
    );
  return (
    <>
      <PageHeading
        title="Ödeme Planı"
        subtitle="Ödemeler, tahsilatlar ve hesap vade hatırlatmaları."
      />
      <SummaryBar
        label="Seçili dönem özeti"
        className="plan-summary"
        items={[
          { label: "Bu dönemde ödenecek", value: fmt(payment) + " TL" },
          { label: "Beklenen tahsilat", value: fmt(income) + " TL" },
          {
            label: "Hesap vade sonu",
            value: items.filter((x) => x.direction === 0).length + " hesap",
          },
        ]}
      />

      <ContentColumns className="plan-layout">
        <section className="panel plan-panel">
          <ListTools
            resultCount={items.length}
            filterDisplay="sheet"
            filterTitle="Ödeme Planı filtreleri"
            {...{ query, setQuery, filters, setFilters, sort, setSort, csv }}
            placeholder="Cari, kart veya hesap ara"
            count={Number(type !== "Tümü") + Number(scope !== "Tümü")}
            reset={() => {
              setQuery("");
              setType("Tümü");
              setScope("Tümü");
              setParty("all");
              setSort("date-asc");
            }}
            sortOptions={[
              ["date-asc", "Tarih: eskiden yeniye"],
              ["date-desc", "Tarih: yeniden eskiye"],
              ["amount-desc", "Tutar: yüksekten düşüğe"],
            ]}
          >
            <label>
              Tür
              <SelectControl
                aria-label="Tür"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                {[
                  "Tümü",
                  "Cari ödeme",
                  "Tahsilat",
                  "Kart ödemesi",
                  "Planlanan ödeme",
                  "Planlanan tahsilat",
                  "Hesap vade sonu",
                  "Araç ödemesi",
                ].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </SelectControl>
            </label>
            <label>
              Kart / hesap
              <SelectControl
                aria-label="Kart / hesap"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
              >
                <option>Tümü</option>
                {data.accounts
                  .filter((x) => x.active)
                  .map((x) => (
                    <option value={"account:" + x.id} key={"account:" + x.id}>
                      {x.name}
                    </option>
                  ))}
                {data.cards
                  .filter((x) => x.active)
                  .map((x) => (
                    <option value={"card:" + x.id} key={"card:" + x.id}>
                      {x.name} · Kart
                    </option>
                  ))}
              </SelectControl>
            </label>
            <label>
              Cari
              <SelectControl
                aria-label="Cari"
                value={party}
                onChange={(e) => setParty(e.target.value)}
              >
                <option value="all">Tüm cariler ve diğer kaynaklar</option>
                {data.parties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </SelectControl>
            </label>
          </ListTools>
          <div className="plan-controls">
            <div className="plan-period">
              <button
                className="list-icon"
                aria-label="Önceki dönem"
                onClick={() => navigate(-1)}
              >
                <ChevronLeft size={16} />
              </button>
              <DatePicker
                displayText={
                  view === "Aylık"
                    ? new Date(first + "T12:00:00Z").toLocaleDateString(
                        "tr-TR",
                        { month: "long", year: "numeric", timeZone: "UTC" },
                      )
                    : view === "Haftalık"
                      ? `${label(first)} – ${label(last)}`
                      : label(first)
                }
                value={anchor}
                onChange={(date) => {
                  setAnchor(date);
                  setSelectedDate(date);
                }}
                required
                today={data.today}
                label="Takvim tarihi"
              />
              <button
                className="list-icon"
                aria-label="Sonraki dönem"
                onClick={() => navigate(1)}
              >
                <ChevronRight size={16} />
              </button>
              <button
                className="text-button"
                onClick={() => {
                  setAnchor(data.today);
                  setSelectedDate(data.today);
                }}
              >
                Bugün
              </button>
            </div>
            <div className="plan-views">
              {["Günlük", "Haftalık", "Aylık"].map((v) => (
                <button
                  key={v}
                  aria-pressed={view === v}
                  className={view === v ? "active" : ""}
                  onClick={() => setView(v)}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          <div className="plan-extra-controls">
            <button className="text-button" onClick={() => setExtra("late")}>
              Gecikmiş:{" "}
              {
                all.filter((x) => x.date < data.today && x.direction !== 0)
                  .length
              }{" "}
              kayıt ·{" "}
              {fmt(
                all
                  .filter((x) => x.date < data.today && x.direction < 0)
                  .reduce((sum, x) => sum + x.amount, 0),
              )}{" "}
              TL ödeme ·{" "}
              {fmt(
                all
                  .filter((x) => x.date < data.today && x.direction > 0)
                  .reduce((sum, x) => sum + x.amount, 0),
              )}{" "}
              TL tahsilat
            </button>
            <button className="text-button" onClick={() => setExtra("undated")}>
              Vadesiz ({undated.length})
            </button>
          </div>
          {view !== "Günlük" && (
            <div className="plan-weekdays">
              {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
          )}
          {view === "Günlük" ? (
            <div className="plan-daily-list">
              {items.map((x) => (
                <button
                  key={x.id}
                  className="finance-due"
                  onClick={() => details(x)}
                >
                  <span>
                    <strong>{x.name}</strong>
                    <small>{x.description || x.type}</small>
                  </span>
                  <strong
                    className={
                      x.direction < 0
                        ? "danger-text"
                        : x.direction > 0
                          ? "positive"
                          : ""
                    }
                  >
                    {x.direction ? fmt(x.amount) + " TL" : "Vade sonu"}
                  </strong>
                </button>
              ))}
              {!items.length && (
                <p className="empty">Bu gün planlanan işlem yok.</p>
              )}
            </div>
          ) : (
            <div
              className={
                "plan-grid dot-calendar " +
                (view === "Aylık" ? "monthly" : "weekly")
              }
              style={{
                gridTemplateRows: `repeat(${view === "Aylık" ? days.length / 7 : 1},minmax(var(--calendar-row-min),1fr))`,
              }}
            >
              {days.map((d) => {
                const entries = all.filter((x) => x.date === d),
                  payments = entries
                    .filter((x) => x.direction < 0)
                    .reduce((sum, x) => sum + x.amount, 0),
                  income = entries
                    .filter((x) => x.direction > 0)
                    .reduce((sum, x) => sum + x.amount, 0);
                return (
                  <button
                    key={d}
                    className={
                      "plan-day " +
                      (d === data.today ? "today " : "") +
                      (d < first || d > last ? "outside " : "") +
                      (selectedDate === d ? "is-selected" : "")
                    }
                    aria-label={
                      label(d) + ", " + entries.length + " planlanan işlem"
                    }
                    aria-pressed={selectedDate === d}
                    aria-controls="plan-selected-day"
                    onClick={() => {
                      setSelectedDate(d);
                      if (window.matchMedia("(max-width: 760px)").matches) {
                        requestAnimationFrame(() =>
                          document
                            .getElementById("plan-selected-day")
                            ?.scrollIntoView({
                              block: "nearest",
                              behavior: "instant",
                            }),
                        );
                      }
                    }}
                  >
                    <header>
                      <strong>{new Date(d + "T12:00:00Z").getUTCDate()}</strong>
                      {entries.length > 0 && (
                        <span className="plan-count">
                          {entries.length}
                          <span className="calendar-count-label"> kayıt</span>
                        </span>
                      )}
                    </header>
                    {entries.length > 0 && (
                      <div className="calendar-cell-content">
                        {payments > 0 && (
                          <span
                            className="calendar-total danger-text"
                            title={fmt(payments) + " TL ödeme"}
                          >
                            Ödeme <strong>{fmt(payments)}</strong>
                          </span>
                        )}
                        {income > 0 && (
                          <span
                            className="calendar-total positive"
                            title={fmt(income) + " TL tahsilat"}
                          >
                            Tahsilat <strong>{fmt(income)}</strong>
                          </span>
                        )}
                        {entries.slice(0, 2).map((x) => (
                          <span
                            className="calendar-preview"
                            key={x.id}
                            title={x.name}
                          >
                            {x.name}
                          </span>
                        ))}
                        {entries.length > 2 && (
                          <small className="calendar-more">
                            +{entries.length - 2} kayıt
                          </small>
                        )}
                        {entries.some((x) => x.direction === 0) && (
                          <small className="calendar-maturity">Vade sonu</small>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {!items.length && (
            <div className="calendar-empty" role="status">
              <p>Bu dönemde sonuç yok.</p>
              {all.length > 0 && (
                <button
                  className="text-button"
                  onClick={() => {
                    const target =
                      all.find((x) => x.date >= data.today) || all[0];
                    setAnchor(target.date);
                    setSelectedDate(target.date);
                  }}
                >
                  İlk uygun tarihe git
                </button>
              )}
            </div>
          )}
        </section>
        <aside className="plan-aside">
          <section id="plan-selected-day" className="panel selected-day-panel">
            <div className="panel-heading">
              <div>
                <h2>
                  {selectedDate
                    ? label(selectedDate)
                    : "Bugün ve yaklaşan işler"}
                </h2>
                <small>
                  {selectedDate
                    ? "Seçilen günün kayıtları"
                    : "Geciken ve önümüzdeki 7 gün"}
                </small>
              </div>
            </div>
            {selectedDate && (
              <button
                className="text-button pad"
                onClick={() => setSelectedDate(null)}
              >
                Yaklaşanlara dön
              </button>
            )}
            {(() => {
              const entries = selectedDate
                ? all.filter((x) => x.date === selectedDate)
                : all.filter((x) => x.date <= dateAdd(data.today, 7));
              return (
                <>
                  {entries.map((x) => (
                    <article className="plan-agenda-item" key={x.id}>
                      <button
                        className="finance-due"
                        onClick={() => details(x)}
                      >
                        <span>
                          <strong>{x.name}</strong>
                          <small>
                            {label(x.date)} · {x.type}
                          </small>
                          <small>{x.description}</small>
                        </span>
                        <strong
                          className={
                            x.direction < 0
                              ? "danger-text"
                              : x.direction > 0
                                ? "positive"
                                : ""
                          }
                        >
                          {x.direction ? fmt(x.amount) + " TL" : "Vade sonu"}
                        </strong>
                      </button>
                      {x.direction !== 0 && can(data.user, "create") && (
                        <button
                          className="text-button agenda-action"
                          onClick={() => settle(x)}
                        >
                          {x.source === "vehicle"
                            ? "Ödeme ilişkilendir"
                            : x.source === "scheduled"
                              ? "İşlemi gerçekleştir"
                              : x.direction < 0
                                ? "Ödeme kaydet"
                                : "Tahsilat kaydet"}
                        </button>
                      )}
                    </article>
                  ))}
                  {!entries.length && (
                    <p className="empty">Planlanan işlem yok.</p>
                  )}
                  <div className="plan-agenda-totals">
                    {[
                      ["Ödeme", -1],
                      ["Tahsilat", 1],
                    ].map(([name, direction]) => (
                      <div key={name}>
                        <span>{name}</span>
                        <strong
                          className={direction < 0 ? "danger-text" : "positive"}
                        >
                          {fmt(
                            entries
                              .filter((x) => x.direction === direction)
                              .reduce((sum, x) => sum + x.amount, 0),
                          )}{" "}
                          TL
                        </strong>
                      </div>
                    ))}
                  </div>
                </>
              );
            })()}
            <RecordHost entity="event" />
            <RecordHost entity="vehicle_record" />
          </section>
        </aside>
      </ContentColumns>
      {extra && (
        <Sheet
          title={
            extra === "late"
              ? "Gecikmiş ödemeler ve tahsilatlar"
              : "Vadesi belirtilmeyen açık kalemler"
          }
          onClose={() => setExtra(null)}
        >
          <div className="sheet-scroll">
            {extra === "late"
              ? all
                  .filter((x) => x.date < data.today && x.direction !== 0)
                  .map((x) => (
                    <button
                      className="finance-due"
                      key={x.id}
                      onClick={() => {
                        setExtra(null);
                        details(x);
                      }}
                    >
                      <span>
                        <strong>{x.name}</strong>
                        <small>
                          {label(x.date)} · {x.type}
                        </small>
                      </span>
                      <strong>{fmt(x.amount)} TL</strong>
                    </button>
                  ))
              : undated.map((c) => (
                  <div className="finance-due" key={c.id}>
                    <div>
                      <strong>{c.name}</strong>
                      <p>{c.type === "borç" ? "Ödeme" : "Tahsilat"}</p>
                      <strong>{fmt(c.amount_cents)} TL</strong>
                    </div>
                    {can(data.user, "edit") && (
                      <button
                        className="text-button"
                        onClick={() => {
                          setExtra(null);
                          open({
                            entity: "event",
                            mode: "edit",
                            item: data.events.find((e) => e.id === c.id),
                          });
                        }}
                      >
                        <CalendarDays size={16} />
                        Tarih belirle
                      </button>
                    )}
                  </div>
                ))}
            {(extra === "late"
              ? !all.some((x) => x.date < data.today && x.direction !== 0)
              : !undated.length) && <p className="empty">Kayıt yok.</p>}
          </div>
        </Sheet>
      )}
    </>
  );
}

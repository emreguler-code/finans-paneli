import { SelectControl } from "./SelectControl";
import {
  movementReport,
  reportRows,
  downloadReportPdf,
} from "./movement-report.mjs";
import { RecordHost } from "./InlineRecords";
import { matchesChoice } from "./search-query.mjs";
import { ContentColumns, PageFooter } from "./AppShell";
import { useRecordState, useNavigation } from "./Navigation";
import { PartyContext } from "./PartyContext";
import { PartyHeader } from "./PartyHeader";
import { GlobalSearchTools } from "./GlobalSearch";
import { listedPartyEffect } from "./party-ledger.mjs";
import { RecentActivity } from "./ActivityPanels";
import { useDelayedBusy } from "./Motion";
import { useScopedState } from "./SearchState";
import { useState, useEffect } from "react";
import {
  Plus,
  ChevronRight,
  ArrowUpRight,
  ArrowDownLeft,
  Dot,
  Users,
  UserRound,
} from "lucide-react";
import { api } from "./api";
import { can, fmt, tone } from "./ui";
import { ListTools } from "./ListTools";
import { PaymentPlan } from "./PaymentPlan";
import { DatePicker } from "./DatePicker";
import { dueMatches, presetRange } from "./date-utils.mjs";
import { PageHeading, SummaryBar } from "./PageLayout";
import { Reports } from "./Reports";
import { dateAdd, globalEventAmount } from "./list-utils.mjs";
import { Ledger } from "./Ledger";
import { sortLedgerEvents } from "./sorting.mjs";
import { SortLabel } from "./SortHeader";
import { operationLabel } from "./operations.mjs";
import { grossPartyAmount } from "./account-utils.mjs";
import { exportRows as exportCSV } from "./csv.mjs";
import { UsersPage } from "./UsersPage";
const TYPES = ["Tedarikçi", "Müşteri", "Personel"];
const day = (d) =>
  d
    ? new Date(d + "T12:00:00").toLocaleDateString("tr-TR", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
export function FinancePages({
  page,
  data,
  open,
  search = "",
  initialAccount = "all",
  initialParty,
  initialDate,
  initialDue = "all",
  initialEventId,
}) {
  const nav = useNavigation();
  const [selected, setSelected] = useRecordState(page);
  const [query, setQuery] = useScopedState(page + ":query", ""),
    [type, setType] = useScopedState(page + ":type", "Tümü"),
    [parties, setParties] = useState(data.parties),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [filters, setFilters] = useState(false),
    [kind, setKind] = useScopedState(page + ":kind", "Tümü"),
    [person, setPerson] = useScopedState(page + ":person", "Tümü"),
    [account, setAccount] = useScopedState(
      page + ":account",
      initialAccount === "all" ? "Tümü" : initialAccount,
    ),
    [cancelled, setCancelled] = useScopedState(page + ":cancelled", true),
    [archived, setArchived] = useScopedState(page + ":archived", false),
    [from, setFrom] = useScopedState(
      page + ":from",
      page === "Raporlar" ? presetRange("Bu Ay", data.today).from : "",
    ),
    [to, setTo] = useScopedState(
      page + ":to",
      page === "Raporlar" ? presetRange("Bu Ay", data.today).to : "",
    ),
    [dueFilter, setDueFilter] = useScopedState(page + ":dueFilter", initialDue),
    [balance, setBalance] = useScopedState(page + ":balance", "Tümü"),
    [directorySort, setDirectorySort] = useScopedState(
      page + ":directorySort",
      "name-asc",
    ),
    [movementSort, setMovementSort] = useScopedState(
      page + ":movementSort",
      "date-desc",
    );
  const sort =
      page === "Cari hesaplar" && !selected ? directorySort : movementSort,
    setSort =
      page === "Cari hesaplar" && !selected
        ? setDirectorySort
        : setMovementSort;
  const [tag, setTag] = useScopedState(page + ":tag", "all"),
    [filterParty, setFilterParty] = useScopedState(
      page + ":filterParty",
      "all",
    ),
    [minAmount, setMinAmount] = useScopedState(page + ":minAmount", ""),
    [maxAmount, setMaxAmount] = useScopedState(page + ":maxAmount", "");
  const [selectedDay, setSelectedDay] = useScopedState(
      page + ":selectedDay",
      null,
    ),
    [duePresence, setDuePresence] = useScopedState(
      page + ":duePresence",
      "all",
    ),
    [dueClosure, setDueClosure] = useScopedState(page + ":dueClosure", "all");
  const cari = page === "Cari hesaplar",
    reports = page === "Raporlar",
    settle = page === "Tahsilat & Ödeme",
    plan = page === "Ödeme Planı",
    isUsers = page === "Kullanıcılar";
  const party = cari ? data.parties.find((p) => p.id === selected) : null;
  const canCreate = can(data.user, "create");
  useEffect(() => {
    if (!cari || party) return;
    const c = new AbortController();
    const q = (query || search).trim();
    setLoading(true);
    setError("");
    const timer = setTimeout(
      () =>
        api(
          "parties",
          undefined,
          {
            q: q.length >= 3 ? q : "",
            type: Array.isArray(type) ? "Tümü" : type,
          },
          c.signal,
        )
          .then((r) => setParties(r.parties))
          .catch((e) => {
            if (e.name !== "AbortError") setError(e.message);
          })
          .finally(() => {
            if (!c.signal.aborted) setLoading(false);
          }),
      q.length >= 3 ? 400 : 0,
    );
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [query, search, type, data, cari, selected]);
  useEffect(() => {
    if (initialAccount !== "all") {
      setAccount(initialAccount);
      setSelectedDay(null);
    }
  }, [initialAccount]);
  function reset() {
    setQuery("");
    setTag("all");
    setFilterParty("all");
    setMinAmount("");
    setMaxAmount("");
    setType("Tümü");
    setKind("Tümü");
    setPerson("Tümü");
    setAccount(initialAccount === "all" ? "Tümü" : initialAccount);
    setFrom("");
    setTo("");
    setCancelled(true);
    setArchived(false);
    setBalance("Tümü");
    setDueFilter("all");
    setDuePresence("all");
    setDueClosure("all");
    setSelectedDay(null);
    setSort(cari && !party ? "name-asc" : "date-desc");
  }
  function select(id) {
    setSelected(id);
  }
  function createEvent(initial = {}) {
    open({
      entity: "event",
      lockedPartyId: party?.id,
      initial: {
        partyId: party?.id,
        kind: "Tahsilat",
        ...initial,
      },
    });
  }
  const amount = (e) => (party ? grossPartyAmount(e) : globalEventAmount(e));
  const accountLabel = (e) =>
    e.kind === "Virman"
      ? `${e.account_name} → ${e.target_name}`
      : e.card_name
        ? e.account_name
          ? `${e.account_name} → ${e.card_name}`
          : e.card_name
        : e.account_name || "Nakit hareketi yok";
  let events = data.events.filter(
    (e) =>
      (cancelled || !e.cancelled) &&
      (!party || e.party_id === party.id) &&
      (!settle || Boolean(e.cash_effect) || Boolean(e.card_effect)) &&
      (!party ||
        [dueFilter, duePresence, dueClosure].every((f) =>
          dueMatches(e, data, f),
        )) &&
      matchesChoice(kind, operationLabel(e)) &&
      matchesChoice(person, e.created_by ?? "") &&
      (matchesChoice(account, e.account_id) ||
        matchesChoice(account, e.target_id) ||
        matchesChoice(account, "card:" + e.card_id)) &&
      (!from || e.event_date >= from) &&
      (!to || e.event_date <= to) &&
      `${e.description} ${e.party_name || ""} ${e.creator} ${e.document_no} ${e.account_name || ""} ${e.card_name || ""}`
        .toLocaleLowerCase("tr")
        .includes((query || search).toLocaleLowerCase("tr")),
  );
  events = events.filter(
    (e) =>
      matchesChoice(tag, e.tag || "Genel") &&
      matchesChoice(filterParty, e.party_id) &&
      (!minAmount ||
        Math.abs(amount(e)) >= Math.round(Number(minAmount) * 100)) &&
      (!maxAmount ||
        Math.abs(amount(e)) <= Math.round(Number(maxAmount) * 100)),
  );
  const reportEvents = events;
  if (reports && selectedDay)
    events = events.filter(
      (e) => e.event_date >= selectedDay.from && e.event_date <= selectedDay.to,
    );
  events = sortLedgerEvents(events, sort, { amount, accountLabel });
  const exportReport = () =>
    movementReport({
      title: party ? "Cari Hesap Ekstresi" : "Hesap Hareketleri",
      subject: party ? `${party.title || party.name} · ${party.type}` : page,
      events,
      accountLabel,
      allEvents: party
        ? data.events.filter((e) => e.party_id === party.id)
        : null,
      from,
      to,
      amount,
      party: Boolean(party),
      balance: party ? party.balance_cents : null,
      balanceLabel: "Güncel cari bakiye",
      scope: [
        from && "Başlangıç: " + from,
        to && "Bitiş: " + to,
        query && "Arama: " + query,
        kind !== "Tümü" && "İşlem: " + kind,
        tag !== "all" && "Etiket: " + tag,
        person !== "Tümü" && "Ekleyen: " + person,
        dueFilter !== "all" &&
          "Vade filtresi: " +
            (Array.isArray(dueFilter) ? dueFilter : [dueFilter])
              .map(
                (value) =>
                  ({
                    soon: "Vadesi yaklaşan (7 gün)",
                    today: "Vadesi bugün",
                    late: "Gecikmiş",
                  })[value] || "Seçili vade",
              )
              .join(", "),
        minAmount && "En az: " + minAmount + " TL",
        maxAmount && "En çok: " + maxAmount + " TL",
        cancelled && "İptal kayıtları dahil",
        `${events.length} kayıt · Seçili filtreler`,
      ]
        .filter(Boolean)
        .join(" · "),
    });
  const csv = () => {
    const report = exportReport();
    exportCSV(
      "finans-hareketleri",
      report.csv.columns,
      reportRows(report, true),
    );
  };
  csv.pdf = () => downloadReportPdf("finans-hareketleri", exportReport());
  const summary = party
    ? party.balance_cents
    : data.parties.reduce((s, p) => s + p.balance_cents, 0);
  const count = [
    dueFilter !== "all",
    duePresence !== "all",
    dueClosure !== "all",
    kind !== "Tümü",
    person !== "Tümü",
    account !== "Tümü",
    !!(from || to),
    !cancelled,
  ].filter(Boolean).length;
  const sortOptions = [
    ["date-desc", "Tarih: yeniden eskiye"],
    ["date-asc", "Tarih: eskiden yeniye"],
    ["amount-desc", "Tutar: yüksekten düşüğe"],
    ["amount-asc", "Tutar: düşükten yükseğe"],
  ];
  const controls = {
    query,
    setQuery,
    filters,
    setFilters,
    sort,
    setSort,
    reset,
  };
  const partyEvents = party
    ? data.events.filter(
        (e) => e.party_id === party.id && !e.cancelled && !e.scheduled,
      )
    : [];
  const latestParty = partyEvents
    .slice()
    .sort(
      (a, b) =>
        (b.event_date + b.event_time).localeCompare(
          a.event_date + a.event_time,
        ) || b.id - a.id,
    )[0];
  const searching = useDelayedBusy(loading);
  const header = party ? (
    <>
      <GlobalSearchTools data={data} showActions={false} showFilters={false} />
      <PartyHeader
        party={party}
        data={data}
        latest={latestParty}
        count={partyEvents.length}
        back={() => select(null)}
        create={() => createEvent()}
        edit={() => open({ entity: "party", item: party })}
      />
    </>
  ) : (
    <PageHeading
      title={page}
      subtitle={
        cari
          ? "Kişi ve firmaların bakiyeleri, tek bir yerde."
          : settle
            ? "Gerçekleşen tahsilat ve ödemeler."
            : reports
              ? "Nakit akışı ve açık bakiyeler. Kâr/zarar hesabı değildir."
              : isUsers
                ? "Çalışma alanının kullanıcıları ve yetkileri."
                : ""
      }
      actions={
        (isUsers ? can(data.user, "admin") : canCreate) &&
        !reports &&
        !plan &&
        !settle && (
          <button
            className="primary-button icon-only"
            aria-label="Yeni kayıt ekle"
            title="Yeni kayıt ekle"
            onClick={() =>
              open({ entity: cari ? "party" : isUsers ? "user" : "event" })
            }
          >
            <Plus size={18} />
          </button>
        )
      }
    />
  );
  const toolbar = (
    <ListTools
      {...controls}
      columnSorting
      placement={party ? "inline" : "header"}
      resultCount={events.length}
      placeholder={
        party ? "Seçili carinin hareketlerinde ara" : page + " içinde ara"
      }
      scopeControl={
        party ? (
          <button className="text-button" onClick={() => select(null)}>
            Cari hesap listesinde ara
          </button>
        ) : null
      }
      count={count}
      csv={csv}
      sortOptions={sortOptions}
    >
      <label>
        İşlem
        <SelectControl
          aria-label="İşlem"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option>Tümü</option>
          {[
            "Faturalı Alış",
            "Faturasız Alış",
            "Satış",
            "İade",
            "Maaş Ekle",
            "Borçlandır",
            "Tahsilat",
            "Ödeme",
            "Harcama",
            "Virman",
            "Kart ödemesi",
            "Nakit avans",
            "Açılış",
          ].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </SelectControl>
      </label>
      <label>
        Etiket
        <SelectControl
          aria-label="Etiket"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
        >
          <option value="all">Tümü</option>
          {[...new Set(data.events.map((e) => e.tag || "Genel"))]
            .sort()
            .map((value) => (
              <option key={value}>{value}</option>
            ))}
        </SelectControl>
      </label>
      {!party && (
        <label>
          Cari
          <SelectControl
            aria-label="Cari"
            value={filterParty}
            onChange={(e) => setFilterParty(e.target.value)}
          >
            <option value="all">Tümü</option>
            {data.parties.map((p) => (
              <option value={p.id} key={p.id}>
                {p.name}
              </option>
            ))}
          </SelectControl>
        </label>
      )}
      <label>
        En az tutar (TL)
        <input
          name="amountMin"
          type="number"
          min="0"
          step="0.01"
          value={minAmount}
          onChange={(e) => setMinAmount(e.target.value)}
        />
      </label>
      <label>
        En fazla tutar (TL)
        <input
          name="amountMax"
          type="number"
          min="0"
          step="0.01"
          value={maxAmount}
          onChange={(e) => setMaxAmount(e.target.value)}
        />
      </label>
      <label>
        Ekleyen kişi
        <SelectControl
          aria-label="Ekleyen kişi"
          value={person}
          onChange={(e) => setPerson(e.target.value)}
        >
          <option>Tümü</option>
          <option value="">Önceki kayıt</option>
          {data.users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.short_name || u.username}
            </option>
          ))}
        </SelectControl>
      </label>
      <label>
        Hesap
        <SelectControl
          aria-label="Hesap"
          value={account}
          onChange={(e) => setAccount(e.target.value)}
        >
          <option>Tümü</option>
          {data.accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
          {data.cards.map((c) => (
            <option key={"card:" + c.id} value={"card:" + c.id}>
              {c.name} · Kart
            </option>
          ))}
        </SelectControl>
      </label>
      <label>
        Tarih aralığı
        <DatePicker
          range
          from={from}
          to={to}
          today={data.today}
          label="Tarih aralığı"
          onChange={(r) => {
            setFrom(r.from);
            setTo(r.to);
            setSelectedDay(null);
          }}
        />
      </label>
      {party && (
        <>
          <label>
            Vade
            <SelectControl
              aria-label="Vade"
              value={duePresence}
              onChange={(e) => setDuePresence(e.target.value)}
            >
              {[
                ["all", "Tümü"],
                ["dated", "Vadesi belirtilmiş"],
                ["undated", "Vadesiz"],
              ].map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </SelectControl>
          </label>
          <label>
            Kapama durumu
            <SelectControl
              aria-label="Kapama durumu"
              value={dueClosure}
              onChange={(e) => setDueClosure(e.target.value)}
            >
              {[
                ["all", "Tümü"],
                ["open", "Açık"],
                ["partial", "Kısmen kapanmış"],
                ["closed", "Kapanmış"],
              ].map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </SelectControl>
          </label>
          <label>
            Vade durumu
            <SelectControl
              aria-label="Vade durumu"
              value={dueFilter}
              onChange={(e) => setDueFilter(e.target.value)}
            >
              {[
                ["all", "Tümü"],
                ["soon", "Vadesi yaklaşan (7 gün)"],
                ["today", "Vadesi bugün"],
                ["late", "Gecikmiş"],
              ].map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </SelectControl>
          </label>
        </>
      )}
      <label className="check-label">
        <input
          type="checkbox"
          checked={cancelled}
          data-filter-default={true}
          onChange={(e) => setCancelled(e.target.checked)}
        />
        İptal edilenleri göster
      </label>
    </ListTools>
  );
  const targetEvent = data.events.find(
    (e) =>
      String(e.id) === String(initialEventId || nav.route.event) &&
      (!party || e.party_id === party.id),
  );
  const visibleEvents = [
    ...events.filter(
      (e) => !e.scheduled || e.future_party || e === targetEvent,
    ),
    ...(targetEvent && !events.includes(targetEvent) ? [targetEvent] : []),
  ];
  const listScope = party ? (
    <div className="party-list-scope">
      <span>
        {visibleEvents.length} hareket ·{" "}
        {sortOptions.find(([value]) => value === sort)?.[1]}
      </span>
      {sort !== "date-desc" && (
        <button className="text-button" onClick={() => setSort("date-desc")}>
          Son hareketler
        </button>
      )}
      {(query ||
        count ||
        tag !== "all" ||
        filterParty !== "all" ||
        minAmount ||
        maxAmount) && (
        <span className="party-filter-total">
          Listelenen hareketlerin net etkisi:{" "}
          <strong>{fmt(listedPartyEffect(visibleEvents))} TL</strong>
          <small>
            İptal ve planlanan kayıtlar dahil değil · Güncel cari bakiye
            değişmez
          </small>
        </span>
      )}
    </div>
  ) : null;
  const table = (
    <Ledger
      key={party ? "party-" + party.id : "global"}
      onSort={setSort}
      autoCreate={settle || Boolean(party)}
      settlement={settle}
      title={party ? "Cari hareketleri" : "Hareketler"}
      scope={
        <>
          {" "}
          {listScope}
          {targetEvent && !events.includes(targetEvent) && (
            <p className="muted" role="status">
              Bağlantıdaki kayıt, mevcut filtreler korunarak ayrıca
              gösteriliyor.
            </p>
          )}
        </>
      }
      sort={sort}
      monthEvents={
        party ? data.events.filter((e) => e.party_id === party.id) : undefined
      }
      balanceMode={party ? "party" : undefined}
      events={visibleEvents}
      focusEvent={
        initialEventId || nav.route.event
          ? { id: Number(initialEventId || nav.route.event) }
          : null
      }
      data={data}
      open={open}
      toolbar={toolbar}
      amount={amount}
      accountLabel={accountLabel}
      party={Boolean(party)}
      lockedPartyId={party?.active ? party.id : undefined}
      global={!party}
    />
  );
  const latest = new Map();
  for (const e of data.events)
    if (e.party_id)
      latest.set(e.party_id, Math.max(latest.get(e.party_id) || 0, e.id));
  let partyRows = parties.filter(
    (p) =>
      matchesChoice(type, p.type) &&
      `${p.name} ${p.title || ""}`
        .toLocaleLowerCase("tr")
        .includes(query.toLocaleLowerCase("tr")) &&
      (archived || p.active) &&
      (balance === "Tümü" ||
        (balance === "Alacak" && p.balance_cents > 0) ||
        (balance === "Borç" && p.balance_cents < 0) ||
        (balance === "Sıfır" && p.balance_cents === 0)),
  );
  partyRows.sort((a, b) =>
    sort.startsWith("balance-")
      ? (sort === "balance-asc" ? 1 : -1) * (a.balance_cents - b.balance_cents)
      : sort.startsWith("type-")
        ? (sort === "type-asc" ? 1 : -1) * a.type.localeCompare(b.type, "tr") ||
          a.name.localeCompare(b.name, "tr")
        : sort === "recent"
          ? (latest.get(b.id) || 0) - (latest.get(a.id) || 0)
          : (sort === "name-desc" ? -1 : 1) *
            a.name.localeCompare(b.name, "tr"),
  );
  const cashRows = settle
    ? events.filter(
        (e) => !e.cancelled && !e.scheduled && e.operation !== "transfer",
      )
    : [];
  const cashIn = cashRows.reduce(
    (sum, e) => sum + Math.max(0, Number(e.cash_effect) || 0),
    0,
  );
  const cashOut = cashRows.reduce(
    (sum, e) => sum + Math.max(0, -Number(e.cash_effect) || 0),
    0,
  );
  const listSummary = (
    <>
      {" "}
      {cari && !party && (
        <SummaryBar
          label="Cari durum"
          className="party-list-summary"
          items={[
            {
              label: "Toplam alacak",
              value:
                fmt(
                  parties.reduce(
                    (sum, p) => sum + Math.max(0, p.balance_cents),
                    0,
                  ),
                ) + " TL",
              tone: "positive",
            },
            {
              label: "Toplam borç",
              value:
                fmt(
                  parties.reduce(
                    (sum, p) => sum + Math.max(0, -p.balance_cents),
                    0,
                  ),
                ) + " TL",
              tone: "danger-text",
            },
            {
              label: "Net cari bakiye",
              value: fmt(summary) + " TL",
              tone: tone(summary),
            },
          ]}
        />
      )}
    </>
  );
  const content = (
    <>
      {plan ? (
        <PaymentPlan
          data={data}
          open={open}
          exportCSV={exportCSV}
          initialDue={initialDue}
          initialParty={initialParty}
          initialDate={initialDate}
        />
      ) : cari && !party ? (
        <>
          <RecordHost entity="party" />
          <section
            className="panel cari-list party-directory"
            aria-busy={loading}
          >
            <GlobalSearchTools
              data={data}
              showActions={false}
              showFilters={false}
            />
            <ListTools
              {...controls}
              placement="inline"
              columnSorting
              resultCount={partyRows.length}
              busy={searching}
              placeholder="Cari adı veya unvan ara"
              count={
                [type !== "Tümü", balance !== "Tümü", archived].filter(Boolean)
                  .length
              }
              csv={() =>
                exportCSV(
                  "cari-hesaplar",
                  ["Cari", "Unvan", "Tür", "Bakiye TL"],
                  [
                    ...partyRows.map((p) => [
                      p.name,
                      p.title,
                      p.type,
                      p.balance_cents / 100,
                    ]),
                    [
                      "Toplam bakiye",
                      "",
                      "",
                      partyRows.reduce((n, p) => n + p.balance_cents, 0) / 100,
                    ],
                  ],
                )
              }
              sortOptions={[
                ["name-asc", "Ad: A–Z"],
                ["name-desc", "Ad: Z–A"],
                ["balance-desc", "Bakiye: yüksekten düşüğe"],
                ["balance-asc", "Bakiye: düşükten yükseğe"],
                ["recent", "Son hareket"],
              ]}
            >
              <label>
                Tür
                <SelectControl
                  aria-label="Tür"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option>Tümü</option>
                  {TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </SelectControl>
              </label>
              <label>
                Bakiye
                <SelectControl
                  aria-label="Bakiye"
                  value={balance}
                  onChange={(e) => setBalance(e.target.value)}
                >
                  {["Tümü", "Alacak", "Borç", "Sıfır"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </SelectControl>
              </label>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={archived}
                  onChange={(e) => setArchived(e.target.checked)}
                />
                Arşiv dahil
              </label>
            </ListTools>
            <div className="party-column-head">
              <span>
                <SortLabel
                  label="Cari"
                  field="name"
                  sort={sort}
                  onSort={setSort}
                />
              </span>
              <span>
                <SortLabel
                  label="Tür"
                  field="type"
                  sort={sort}
                  onSort={setSort}
                />
              </span>
              <span>
                <SortLabel
                  label="Net bakiye"
                  field="balance"
                  sort={sort}
                  onSort={setSort}
                />
              </span>
              <span />
            </div>
            <div className="party-rows">
              {partyRows.map((p) => (
                <button
                  className="party-row"
                  key={p.id}
                  onClick={() => select(p.id)}
                >
                  <span className="cari-avatar">
                    {p.type === "Personel" ? (
                      <UserRound size={20} />
                    ) : (
                      <Users size={20} />
                    )}
                  </span>
                  <span className="party-name">
                    <strong>{p.name}</strong>
                    <small className="mobile-party-type">{p.type}</small>
                    {p.title && p.title !== p.name && <small>{p.title}</small>}
                  </span>
                  <span className="cari-type party-type" data-type={p.type}>
                    {p.type}
                    {!p.active ? " · Arşiv" : ""}
                  </span>
                  <span
                    className={
                      "cari-number party-list-balance " + tone(p.balance_cents)
                    }
                    aria-label={
                      (p.balance_cents > 0
                        ? "Alacak"
                        : p.balance_cents < 0
                          ? "Borç"
                          : "Dengede") +
                      " " +
                      fmt(Math.abs(p.balance_cents)) +
                      " TL"
                    }
                  >
                    {p.balance_cents > 0 ? (
                      <ArrowUpRight size={16} aria-hidden="true" />
                    ) : p.balance_cents < 0 ? (
                      <ArrowDownLeft size={16} aria-hidden="true" />
                    ) : (
                      <Dot size={16} aria-hidden="true" />
                    )}
                    {fmt(Math.abs(p.balance_cents))} TL
                  </span>
                  <ChevronRight size={16} />
                </button>
              ))}
            </div>
            {!partyRows.length && <p className="empty">Cari bulunamadı.</p>}
            <div className="cari-table-footer">
              <span>{partyRows.length} cari</span>
            </div>
          </section>
        </>
      ) : isUsers ? (
        <UsersPage data={data} open={open} />
      ) : (
        <>
          <>
            {reports && (
              <Reports
                events={reportEvents}
                data={data}
                selectedDay={selectedDay}
                onClearDay={() => setSelectedDay(null)}
                onDay={(date, group) =>
                  setSelectedDay({
                    from: date,
                    to: group === "Haftalık" ? dateAdd(date, 6) : date,
                    label: day(date) + (group === "Haftalık" ? " haftası" : ""),
                  })
                }
              />
            )}
            {table}
          </>
        </>
      )}
    </>
  );
  return (
    <div className="cari-page finance-page">
      {!plan && header}
      {error && (
        <p className="cari-error" role="alert">
          {error}
        </p>
      )}
      {settle && (
        <SummaryBar
          label="Seçili dönemin banka ve kasa hareketleri"
          items={[
            {
              label: "Banka / kasa girişi",
              value: fmt(cashIn) + " TL",
              tone: "positive",
            },
            {
              label: "Banka / kasa çıkışı",
              value: fmt(cashOut) + " TL",
              tone: "danger-text",
            },
            {
              label: "Net nakit hareketi",
              value: fmt(cashIn - cashOut) + " TL",
              tone: tone(cashIn - cashOut),
            },
          ]}
        />
      )}
      {listSummary}

      {cari && selected && !party && (
        <p className="empty" role="status">
          Bu cari bulunamadı veya erişilemiyor.{" "}
          <button className="text-button" onClick={() => select(null)}>
            Cari hesaplara dön
          </button>
        </p>
      )}
      {cari ? (
        <ContentColumns className="party-workspace">
          <div className="party-main">{content}</div>
          <aside className="context-aside">
            {party ? (
              <PartyContext key={party.id} {...{ party, data, open }} />
            ) : (
              <RecentActivity
                data={data}
                source="parties"
                title="Son 5 işlem"
                open={open}
              />
            )}
          </aside>
        </ContentColumns>
      ) : (
        content
      )}
      {!isUsers && (
        <PageFooter>
          <span>
            {data.demo ? "Örnek veriler" : "Kalıcı kayıtlar"} · Banka bağlantısı
            yok
          </span>
          <span>Tutarlar Türk lirası (TL)</span>
        </PageFooter>
      )}
    </div>
  );
}

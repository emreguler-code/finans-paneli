import { TrackingDialog } from "./TrackingDialog";
import { useLedgerEditing } from "./LedgerEditing";
import { SelectControl } from "./SelectControl";
import { RecordHost } from "./InlineRecords";
import { matchesChoice, selectedValues } from "./search-query.mjs";
import { ContentColumns } from "./AppShell";
import { useRecordState, useRouteTab, useNavigation } from "./Navigation";
import { VehicleIcon } from "./VehicleIcon";
import {
  vehicleKinds,
  bodyStyles,
  maintenanceKinds,
  vehicleProgress,
} from "./vehicle-display.mjs";
import { useState, useLayoutEffect } from "react";
import {
  Plus,
  Pencil,
  Info,
  ChevronRight,
  ChevronDown,
  Shield,
  Landmark,
  Wrench,
  ClipboardCheck,
  Link,
  History,
} from "lucide-react";
import { useScopedState } from "./SearchState";
import { PageHeading, SummaryBar } from "./PageLayout";
import { ListTools, ListActions } from "./ListTools";
import { DatePicker, dateLabel } from "./DatePicker";
import { NotificationPreview } from "./ActivityPanels";
import { AuditHistory } from "./AuditHistory";
import { can, fmt } from "./ui";
import {
  vehicleTypes,
  vehiclePaid,
  currentVehicleRecord,
  vehicleRecordStatus,
} from "./tracking-utils.mjs";
import { exportRows } from "./csv.mjs";
const typeIcons = {
  insurance: Shield,
  casco: Shield,
  tax: Landmark,
  maintenance: Wrench,
  inspection: ClipboardCheck,
};
export function VehiclePayment({ record, data }) {
  const paid = vehiclePaid(record, data);
  return (
    <span className="vehicle-payment">
      <strong className="money-nowrap">{fmt(record.amount_cents)} TL</strong>
      <small>
        {record.estimated
          ? "Tahmini tutar"
          : paid >= record.amount_cents
            ? "Ödendi"
            : paid > 0
              ? "Kısmen ödendi"
              : "Ödenmedi"}
      </small>
      {paid > 0 && (
        <small>
          Ödenen <span className="money-nowrap">{fmt(paid)} TL</span>
        </small>
      )}
      {!record.estimated && paid < record.amount_cents && (
        <small>
          Kalan{" "}
          <span className="money-nowrap">
            {fmt(record.amount_cents - paid)} TL
          </span>
        </small>
      )}
    </span>
  );
}
export function VehiclesPage({
  data,
  open,
  initialRecord,
  onNotifications,
  onState,
  notify,
}) {
  const nav = useNavigation();
  const editor = useLedgerEditing();
  const [newOpen, setNewOpen] = useState(true);
  initialRecord = Number(nav.route.entry) || initialRecord;
  const [selected, setSelected] = useRecordState("Araçlarım");
  const [query, setQuery] = useScopedState("vehicles:query", ""),
    [view, setView] = useRouteTab("İşlemler"),
    [type, setType] = useScopedState("vehicles:type", "all"),
    [archive, setArchive] = useScopedState("vehicles:archive", false),
    [filters, setFilters] = useState(false),
    [from, setFrom] = useScopedState("vehicles:from", ""),
    [to, setTo] = useScopedState("vehicles:to", ""),
    [sort, setSort] = useScopedState("vehicles:sort", "date-desc"),
    [expanded, setExpanded] = useState(null),
    [history, setHistory] = useState(null),
    [recordLimit, setRecordLimit] = useState(30);
  const vehicle = data.vehicles.find((v) => v.id === selected),
    all = (data.vehicle_records || []).filter(
      (r) => r.vehicle_id === vehicle?.id,
    );
  useLayoutEffect(() => {
    const record = data.vehicle_records?.find((r) => r.id === initialRecord);
    if (record) {
      setRecordLimit(data.vehicle_records.length);
      setExpanded(record.id);
      setQuery("");
      setType("all");
      setFrom("");
      setTo("");
    }
  }, [initialRecord]);
  const list = data.vehicles.filter(
    (v) =>
      (archive || v.active) &&
      `${v.plate} ${v.name} ${v.owner}`
        .toLocaleLowerCase("tr")
        .includes(query.toLocaleLowerCase("tr")),
  );
  list.sort((a, b) => a.plate.localeCompare(b.plate, "tr", { numeric: true }));
  const records = all
    .filter(
      (r) =>
        (matchesChoice(type, r.type) ||
          (selectedValues(type).includes("policies") &&
            ["insurance", "casco"].includes(r.type))) &&
        (!from || r.date >= from) &&
        (!to || r.date <= to) &&
        `${r.title} ${r.company} ${r.policy_no} ${r.notes} ${vehicleTypes[r.type]}`
          .toLocaleLowerCase("tr")
          .includes(query.toLocaleLowerCase("tr")),
    )
    .sort(
      (a, b) =>
        (sort === "date-asc" ? 1 : -1) *
        (a.date.localeCompare(b.date) || a.id - b.id),
    );
  function inspect(kind) {
    setView("İşlemler");
    setType(kind);
    setExpanded(null);
    setHistory(null);
    setQuery("");
    setFrom("");
    setTo("");
  }
  function selectVehicle(id) {
    setSelected(id);
    setNewOpen(true);
  }
  function targetAlert(alert) {
    const record = data.vehicle_records.find((r) => r.id === alert.recordId);
    if (record)
      nav.navigate(
        {
          page: "Araçlarım",
          record: String(record.vehicle_id),
          tab: "İşlemler",
          entry: String(record.id),
        },
        { fresh: true },
      );
  }
  function reset() {
    setQuery("");
    setFrom("");
    setTo("");
    setArchive(false);
    setType("all");
    setSort("date-desc");
  }
  const latest = (kind) => currentVehicleRecord(all, kind, data.today);
  const status = (record) => {
    const s = vehicleRecordStatus(record, vehicle, data);
    return <span className={"record-status " + s.level}>{s.text}</span>;
  };
  function category(kind, chosen) {
    const record = chosen || latest(kind);
    const progress = vehicleProgress(record, vehicle, data.today);
    const tyre = record?.maintenance_kind?.endsWith("_tyre");
    return (
      <div className="vehicle-overview-record" key={record?.id || kind}>
        <header>
          <h3>
            {kind === "maintenance"
              ? maintenanceKinds[record?.maintenance_kind || "periodic"]
              : vehicleTypes[kind]}
          </h3>
          {record && status(record)}
        </header>
        {!record ? (
          <p className="muted">Henüz kayıt yok.</p>
        ) : (
          <>
            <p className="vehicle-summary-record-title">{record.title}</p>
            {["insurance", "casco", "inspection"].includes(kind) && (
              <dl>
                <div>
                  <dt>Geçerlilik tarihi</dt>
                  <dd>
                    {dateLabel(record.date)} –{" "}
                    {dateLabel(record.end_date) || "Belirtilmedi"}
                  </dd>
                </div>
              </dl>
            )}
            {kind === "tax" && (
              <dl>
                <div>
                  <dt>Ödeme son tarihi</dt>
                  <dd>{dateLabel(record.due_date) || "Belirtilmedi"}</dd>
                </div>
              </dl>
            )}
            {kind === "maintenance" && (
              <dl>
                <div>
                  <dt>{tyre ? "Son değişim" : "Son bakım"}</dt>
                  <dd>
                    {dateLabel(record.date)} ·{" "}
                    {record.km.toLocaleString("tr-TR")} km
                  </dd>
                </div>
                {record.next_date && (
                  <div>
                    <dt>
                      {tyre ? "Sonraki değişim planı" : "Sonraki bakım tarihi"}
                    </dt>
                    <dd>{dateLabel(record.next_date)}</dd>
                  </div>
                )}
                {record.next_km > 0 && (
                  <>
                    <div>
                      <dt>Sonraki bakım</dt>
                      <dd>{record.next_km.toLocaleString("tr-TR")} km</dd>
                    </div>
                    <div>
                      <dt>Kalan mesafe</dt>
                      <dd>
                        {Math.max(
                          0,
                          record.next_km - vehicle.km,
                        ).toLocaleString("tr-TR")}{" "}
                        km
                        {vehicle.km > record.next_km
                          ? " · Bakım kilometresi geçti"
                          : ""}
                      </dd>
                    </div>
                  </>
                )}
              </dl>
            )}
            <div className={"vehicle-progress " + progress.level}>
              {progress.value !== null && (
                <progress
                  max="100"
                  value={progress.value}
                  aria-label={
                    kind === "maintenance"
                      ? "Değişim aralığının kullanılan bölümü"
                      : "Geçerlilik süresinin kullanılan bölümü"
                  }
                />
              )}
              <small>{progress.text}</small>
              {kind === "maintenance" && record.next_km > 0 && (
                <small>
                  Kilometre güncellemesi: {dateLabel(vehicle.km_updated)}
                </small>
              )}
            </div>
            <VehiclePayment {...{ record, data }} />
          </>
        )}
      </div>
    );
  }
  const csv = () =>
    exportRows(
      "arac-islemleri",
      ["Tarih", "Kayıt", "Tür", "Tutar TL", "Ödenen TL", "Tahmini"],
      records.map((r) => [
        r.date,
        r.title,
        vehicleTypes[r.type],
        r.amount_cents / 100,
        vehiclePaid(r, data) / 100,
        r.estimated ? "Evet" : "Hayır",
      ]),
    );
  return (
    <div className="finance-page cari-page tracking-page">
      <PageHeading
        title={vehicle ? vehicle.plate : "Araçlarım"}
        subtitle={
          vehicle
            ? vehicle.name
            : "Sigorta, kasko, vergi, muayene ve bakım takibi."
        }
        back={vehicle ? () => setSelected(null) : null}
        backLabel="Araç listesine dön"
        actions={
          can(data.user, "create") &&
          (!vehicle || vehicle.active) && (
            <button
              className="primary-button icon-only"
              aria-label={vehicle ? "Araç kaydı ekle" : "Araç ekle"}
              title={vehicle ? "Araç kaydı ekle" : "Araç ekle"}
              onClick={() =>
                open(
                  vehicle
                    ? {
                        entity: "vehicle_record",
                        initial: {
                          vehicle_id: vehicle.id,
                          type:
                            Array.isArray(type) ||
                            ["all", "policies"].includes(type)
                              ? "insurance"
                              : type,
                        },
                      }
                    : { entity: "vehicle" },
                )
              }
            >
              <Plus size={18} />
            </button>
          )
        }
      />
      <ListTools
        query={query}
        setQuery={(value) => {
          setQuery(value);
          if (vehicle && value) setView("İşlemler");
        }}
        filters={filters}
        setFilters={setFilters}
        showActions={false}
        resultCount={vehicle ? records.length : list.length}
        placeholder={
          vehicle
            ? "Seçili aracın kayıtlarında ara"
            : "Plaka, araç veya ruhsat sahibi ara"
        }
        reset={reset}
      >
        <label className="check-label">
          <input
            type="checkbox"
            checked={archive}
            onChange={(e) => setArchive(e.target.checked)}
          />
          Arşivdeki araçlar dahil
        </label>
        {vehicle && (
          <>
            <label>
              Kayıt türü
              <SelectControl
                aria-label="Kayıt türü"
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  setView("İşlemler");
                }}
              >
                <option value="all">Tüm kayıt türleri</option>
                <option value="policies">Poliçeler</option>
                {Object.entries(vehicleTypes).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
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
                onChange={(range) => {
                  setFrom(range.from);
                  setTo(range.to);
                  setView("İşlemler");
                }}
              />
            </label>
          </>
        )}
      </ListTools>
      {vehicle && (
        <>
          <SummaryBar
            label="Araç özeti"
            className="vehicle-detail-summary"
            actions={
              <>
                <button
                  className="list-icon"
                  aria-label="Araç bilgileri"
                  onClick={() =>
                    open({ entity: "vehicle", mode: "view", item: vehicle })
                  }
                >
                  <Info size={18} />
                </button>
                {can(data.user, "edit") && (
                  <button
                    className="list-icon"
                    aria-label="Aracı düzenle"
                    onClick={() => open({ entity: "vehicle", item: vehicle })}
                  >
                    <Pencil size={18} />
                  </button>
                )}
              </>
            }
            items={[
              {
                label: "Güncel kilometre",
                value: vehicle.km.toLocaleString("tr-TR") + " km",
              },
              {
                label: "Ruhsat sahibi",
                metadata: true,
                value: vehicle.owner || "Belirtilmedi",
              },
              {
                label: "Model yılı",
                metadata: true,
                value: vehicle.year || "Belirtilmedi",
              },
              {
                label: "Kilometre güncellemesi",
                metadata: true,
                value: dateLabel(vehicle.km_updated),
              },
            ]}
          />
          <div className="cari-tabs vehicle-main-tabs">
            {["Özet", "İşlemler"].map((label) => (
              <button
                key={label}
                aria-pressed={view === label}
                className={view === label ? "active" : ""}
                onClick={() => setView(label)}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      <ContentColumns className="vehicle-workspace">
        <div className="vehicle-main">
          <RecordHost entity="vehicle" id={vehicle?.id || ""} />
          {view === "İşlemler" &&
            vehicle?.active &&
            can(data.user, "create") &&
            newOpen &&
            !editor?.externalEditor && (
              <div className="panel ledger-composer">
                <TrackingDialog
                  key={vehicle.id}
                  context={{
                    entity: "vehicle_record",
                    initial: { vehicle_id: vehicle.id, type: "maintenance" },
                  }}
                  data={data}
                  onState={onState}
                  notify={notify}
                  onClose={() => setNewOpen(false)}
                />
              </div>
            )}
          <RecordHost entity="vehicle_record" />

          {!vehicle ? (
            <>
              <div className="vehicle-grid">
                {list.map((v) => (
                  <article className="panel vehicle-card" key={v.id}>
                    <header>
                      <VehicleIcon vehicle={v} />
                    </header>
                    <button
                      className="vehicle-card-main"
                      onClick={() => selectVehicle(v.id)}
                    >
                      <h2>{v.plate}</h2>
                      <p>
                        {v.name} · {vehicleKinds[v.vehicle_kind || "car"]}
                        {v.vehicle_kind !== "motorcycle" &&
                        v.vehicle_kind !== "van" &&
                        v.body_style &&
                        v.body_style !== "other"
                          ? " · " + bodyStyles[v.body_style]
                          : ""}
                        {!v.active ? " · Arşiv" : ""}
                      </p>
                      <strong>{v.km.toLocaleString("tr-TR")} km</strong>
                      <small>Son güncelleme: {dateLabel(v.km_updated)}</small>
                    </button>
                  </article>
                ))}
              </div>
              {!list.length && (
                <p className="panel empty">
                  Henüz araç yok veya aramanızla eşleşmiyor.
                </p>
              )}
            </>
          ) : view === "Özet" ? (
            <section
              className="vehicle-overview-grid"
              aria-label="Araç durum özeti"
            >
              {[
                ["Poliçeler", Shield, ["insurance", "casco"]],
                ["MTV", Landmark, ["tax"]],
                ["Bakım", Wrench, ["maintenance"]],
                ["Muayene", ClipboardCheck, ["inspection"]],
              ].map(([title, Icon, kinds]) => (
                <section
                  className={
                    "panel vehicle-overview-section " +
                    (title === "Poliçeler" ? "vehicle-policies" : "")
                  }
                  key={title}
                >
                  <header>
                    <h2>
                      <Icon size={18} />
                      {title}
                    </h2>
                    <button
                      className="text-button"
                      onClick={() =>
                        inspect(title === "Poliçeler" ? "policies" : kinds[0])
                      }
                    >
                      İşlemlerde incele <ChevronRight size={16} />
                    </button>
                  </header>
                  {kinds.flatMap((kind) => {
                    if (kind !== "maintenance") return [category(kind)];
                    const groups = [
                      ...new Set(
                        all
                          .filter((r) => r.active && r.type === "maintenance")
                          .map((r) => r.maintenance_kind || "periodic"),
                      ),
                    ];
                    return groups.length
                      ? groups.map((group) =>
                          category(
                            kind,
                            currentVehicleRecord(
                              all.filter(
                                (r) =>
                                  (r.maintenance_kind || "periodic") === group,
                              ),
                              kind,
                              data.today,
                            ),
                          ),
                        )
                      : [category(kind)];
                  })}
                  {title === "Poliçeler" && (
                    <p className="muted vehicle-overview-note">
                      Geçerlilik ve ödeme durumu ayrı izlenir.
                    </p>
                  )}
                </section>
              ))}
            </section>
          ) : (
            <section className="panel vehicle-records">
              <header className="vehicle-records-heading">
                <div>
                  <h2>İşlemler</h2>
                  <p>İşlem / başlangıç tarihi · {records.length} kayıt</p>
                </div>
                <ListActions
                  {...{ sort, setSort, csv }}
                  sortOptions={[
                    ["date-desc", "Tarih: yeniden eskiye"],
                    ["date-asc", "Tarih: eskiden yeniye"],
                  ]}
                />
              </header>
              <div className="vehicle-record-column-head">
                <span>Tarih</span>
                <span>İşlem</span>
                <span>Açıklama</span>
                <span>Tutar</span>
                <span />
              </div>
              {records.slice(0, recordLimit).map((record) => {
                const Icon = typeIcons[record.type],
                  isOpen = expanded === record.id;
                return (
                  <article
                    className={
                      "vehicle-record " + (isOpen ? "is-expanded" : "")
                    }
                    key={record.id}
                  >
                    <button
                      className="vehicle-record-row"
                      aria-expanded={isOpen}
                      onClick={() => {
                        setExpanded(isOpen ? null : record.id);
                        setHistory(null);
                      }}
                    >
                      <span>{dateLabel(record.date)}</span>
                      <span>
                        <Icon size={14} /> {vehicleTypes[record.type]}
                      </span>
                      <span>
                        <strong>{record.title}</strong>
                        <small>
                          {record.company ||
                            (record.km
                              ? record.km.toLocaleString("tr-TR") + " km"
                              : "")}
                          {!record.active ? " · Takip kapalı" : ""}
                        </small>
                      </span>
                      <VehiclePayment {...{ record, data }} />
                      {isOpen ? (
                        <ChevronDown size={16} />
                      ) : (
                        <ChevronRight size={16} />
                      )}
                    </button>
                    {isOpen && (
                      <div className="vehicle-record-expanded">
                        <dl>
                          {[
                            [
                              "Bakım kalemi",
                              record.type === "maintenance"
                                ? maintenanceKinds[
                                    record.maintenance_kind || "periodic"
                                  ]
                                : "",
                            ],
                            ["Şirket / servis", record.company],
                            ["Poliçe numarası", record.policy_no],
                            ["Geçerlilik sonu", dateLabel(record.end_date)],
                            ["Ödeme son tarihi", dateLabel(record.due_date)],
                            [
                              "İşlem kilometresi",
                              record.type === "maintenance"
                                ? record.km.toLocaleString("tr-TR") + " km"
                                : "",
                            ],
                            ["Sonraki bakım", dateLabel(record.next_date)],
                            [
                              "Sonraki bakım kilometresi",
                              record.next_km
                                ? record.next_km.toLocaleString("tr-TR") + " km"
                                : "",
                            ],
                            ["Notlar", record.notes],
                          ]
                            .filter(([, v]) => v)
                            .map(([label, value]) => (
                              <div key={label}>
                                <dt>{label}</dt>
                                <dd>{value}</dd>
                              </div>
                            ))}
                        </dl>
                        {record.installments?.length > 0 && (
                          <div className="vehicle-installments">
                            <h3>Ödeme planı</h3>
                            {record.installments.map((r, i) => (
                              <p key={i}>
                                {dateLabel(r.date)} ·{" "}
                                <span className="money-nowrap">
                                  {fmt(r.amount_cents)} TL
                                </span>
                              </p>
                            ))}
                          </div>
                        )}
                        {record.payment_events?.length > 0 && (
                          <div className="vehicle-payment-links">
                            <h3>Bağlı gerçek ödemeler</h3>
                            {record.payment_events.map((id) => {
                              const e = data.events.find((e) => e.id === id);
                              return (
                                e && (
                                  <button
                                    className="text-button"
                                    key={id}
                                    onClick={() =>
                                      open({
                                        entity: "event",
                                        mode: "view",
                                        item: e,
                                      })
                                    }
                                  >
                                    {dateLabel(e.event_date)} ·{" "}
                                    {e.description || e.kind} ·{" "}
                                    {fmt(e.amount_cents)} TL
                                  </button>
                                )
                              );
                            })}
                          </div>
                        )}
                        <div className="vehicle-record-actions">
                          <button
                            className="list-icon"
                            aria-label="Araç kaydı bilgileri"
                            title="Araç kaydı bilgileri"
                            onClick={() =>
                              open({
                                entity: "vehicle_record",
                                mode: "view",
                                item: record,
                              })
                            }
                          >
                            <Info size={18} />
                          </button>
                          {can(data.user, "edit") && (
                            <>
                              <button
                                className="list-icon"
                                aria-label="Araç kaydını düzenle"
                                title="Düzenle"
                                onClick={() =>
                                  open({
                                    entity: "vehicle_record",
                                    item: record,
                                  })
                                }
                              >
                                <Pencil size={18} />
                              </button>
                              <button
                                className="list-icon"
                                aria-label="Ödeme bağla"
                                title="Ödeme bağla"
                                onClick={() =>
                                  open({
                                    entity: "vehicle_record",
                                    item: record,
                                  })
                                }
                              >
                                <Link size={18} />
                              </button>
                            </>
                          )}
                          <button
                            className="list-icon"
                            aria-label="Araç kaydı geçmişi"
                            title="Geçmiş"
                            onClick={() =>
                              setHistory(
                                history === record.id ? null : record.id,
                              )
                            }
                          >
                            <History size={18} />
                          </button>
                        </div>
                        {history === record.id && (
                          <AuditHistory
                            entity="vehicle_record"
                            id={record.id}
                            data={data}
                          />
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
              {!records.length && (
                <p className="empty">Bu kapsamda araç kaydı yok.</p>
              )}
              {records.length > recordLimit && (
                <button
                  className="secondary-button notification-load-more"
                  onClick={() => setRecordLimit((n) => n + 30)}
                >
                  Daha fazla kayıt göster
                </button>
              )}
            </section>
          )}
        </div>
        <aside className="context-aside">
          <NotificationPreview
            data={data}
            source="vehicles"
            subject={vehicle?.id}
            title="Uyarılar"
            onOpen={targetAlert}
            onAll={onNotifications}
          />
        </aside>
      </ContentColumns>
    </div>
  );
}

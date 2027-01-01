// Frontend acceptance against a deterministic synthetic API. No database or credentials.
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  http = require("node:http");
const { chromium, webkit, firefox } = require("playwright");
const root = path.resolve(__dirname, "../dist/client"),
  out = path.resolve(process.env.QA_OUTPUT_DIR || ".qa/party121");
fs.mkdirSync(out, { recursive: true });
const user = {
  id: 1,
  username: "test-admin",
  short_name: "Test",
  role: "admin",
};
const party = {
  id: 1,
  name: "Poyraz Gıda",
  title: "Poyraz Gıda",
  type: "Tedarikçi",
  active: true,
  version: 1,
  phone: "",
  email: "",
  tax_no: "",
  tax_office: "",
  address: "",
  notes: "",
  pos_programs: [],
  profile: {},
};
let running = 0;
const events = Array.from({ length: 75 }, (_, i) => {
  const e = {
    id: i + 1,
    version: 1,
    party_id: 1,
    party_name: party.name,
    kind: i === 1 ? "Ödeme" : "Borç",
    operation: i === 1 ? "payment" : "purchase_invoice",
    amount_cents: i === 0 ? 91300 : i === 1 ? 40000 : 10000,
    settled_cents: i === 0 ? 20000 : 0,
    party_effect: i === 0 ? -71300 : i === 1 ? 40000 : -10000,
    event_date: new Date(Date.UTC(2026, 4, 1 + i)).toISOString().slice(0, 10),
    event_time: "16:" + String(i % 60).padStart(2, "0") + ":22",
    description:
      i === 0
        ? "Kısmi ödenen stok alışı"
        : i === 1
          ? "Tedarikçi ödemesi"
          : "Stok alışı " + (i + 1),
    tag: i % 3 === 0 ? "Otomotiv" : i % 3 === 1 ? "Gıda" : "Genel",
    creator: ["Test", "Çınar", "İpek"][i % 3],
    created_by: (i % 3) + 1,
    cancelled: i === 4 ? 1 : 0,
    scheduled: false,
    cash_effect: 0,
    card_effect: 0,
    account_id: null,
    card_id: null,
    document_no: "",
    direction: "Borç",
  };
  if (!e.cancelled) running += e.party_effect;
  e.party_balance = running;
  return e;
});
party.balance_cents = running;
const scheduled = {
  ...events[0],
  id: 76,
  event_date: "2026-11-01",
  scheduled: true,
  description: "Planlanan alış",
  party_effect: 0,
  party_balance: running,
};
const data = {
  today: "2026-10-16",
  demo: true,
  schemaVersion: 13,
  user,
  users: [
    user,
    { ...user, id: 2, username: "cinar", short_name: "Çınar" },
    { ...user, id: 3, username: "ipek", short_name: "İpek" },
  ],
  parties: [
    party,
    {
      ...party,
      id: 2,
      name: "Ada Tasarım",
      title: "",
      type: "Müşteri",
      balance_cents: 1200000,
    },
    { ...party, id: 3, name: "Dengeli hesap", title: "", balance_cents: 0 },
  ],
  events: [...events, scheduled],
  accounts: [],
  cards: [],
  claims: [],
  allocations: [],
  advances: [],
  tx: [],
  vehicles: [],
  vehicle_records: [],
  vehicle_payments: [],
  campaigns: [],
  campaign_entries: [],
};
data.accounts = [
  {
    id: 1,
    name: "Merkez Kasa",
    type: "Kasa",
    active: true,
    balance_cents: 1000000,
    version: 1,
  },
];
data.parties.push({
  ...party,
  id: 4,
  name: "Ali",
  type: "Personel",
  tax_no: "10000000146",
  profile: {
    iban: "TR330006100519786457841326",
    salary_cents: 2500000,
    work_calendar: { "2026-10-12": "morning" },
  },
});
data.cards = [
  {
    id: 1,
    name: "Test World",
    active: true,
    bank: "Yapı Kredi",
    program_code: "world",
    last_four: "1234",
    limit_cents: 10000000,
    debt: 1000,
    statement: 100,
    statement_date: "2026-11-20",
    due: "2026-12-01",
    statements: [],
    version: 1,
  },
];
data.vehicles = [
  {
    id: 1,
    plate: "34 TEST 123",
    name: "Test araç",
    active: true,
    vehicle_kind: "car",
    km: 10000,
    version: 1,
  },
];
data.vehicle_records = [
  {
    id: 1,
    vehicle_id: 1,
    type: "maintenance",
    title: "Test bakım",
    date: "2026-10-13",
    amount_cents: 10000,
    payment_events: [],
    installments: [],
    active: true,
    km: 9000,
    version: 1,
  },
];
data.events.push({
  ...events[1],
  id: 9001,
  party_id: null,
  party_name: "",
  account_id: 1,
  account_name: "Merkez Kasa",
  scheduled: true,
  event_date: "2027-01-01",
  due_date: "2027-01-01",
  amount_cents: 10000,
  party_effect: 0,
  cash_effect: 0,
  description: "QA planlı işletme ödemesi",
  plan: { role: "cash", parent_id: 1, index: 1, count: 1 },
  managed_parent_id: 1,
});
const istanbulToday = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Istanbul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const futurePeriod = new Date(istanbulToday + "T12:00:00Z");
futurePeriod.setUTCDate(futurePeriod.getUTCDate() + 7);
data.events.push({
  ...events[0],
  id: 9002,
  party_id: null,
  party_name: "",
  operation: "expense",
  kind: "Harcama",
  card_id: 1,
  card_name: "Test World",
  account_id: null,
  event_date: "2026-10-13",
  period_date: futurePeriod.toISOString().slice(0, 10),
  amount_cents: 10000,
  party_effect: 0,
  card_effect: 10000,
  cash_effect: 0,
  description: "Mobil rozet kabul kaydı",
  cancelled: false,
  scheduled: false,
});
const results = [];
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/index.php") {
    const a = url.searchParams.get("action");
    if (a === "event_save") {
      let raw = "";
      req.on("data", (chunk) => (raw += chunk));
      req.on("end", () => {
        const body = JSON.parse(raw);
        res.setHeader("Content-Type", "application/json");
        setTimeout(() => {
          if (body.description === "QA hata") {
            res.writeHead(422);
            res.end(JSON.stringify({ error: "QA kayıt hatası" }));
            return;
          }
          res.end(JSON.stringify({ id: 9999, state: data }));
        }, 150);
      });
      return;
    }
    res.setHeader("Content-Type", "application/json");
    res.end(
      JSON.stringify(
        a === "backup_status"
          ? {
              demo: true,
              automatic: { enabled: false },
              backups: [],
              retention: 5,
            }
          : a === "session"
            ? { csrf: "synthetic-csrf", user }
            : a === "state"
              ? data
              : a === "parties"
                ? { parties: data.parties }
                : a === "audit"
                  ? { logs: [] }
                  : {},
      ),
    );
    return;
  }
  const file = path.join(root, decodeURIComponent(url.pathname));
  if (!file.startsWith(root + path.sep) && file !== root + path.sep) {
    res.writeHead(403);
    res.end();
    return;
  }
  const f =
    fs.existsSync(file) && fs.statSync(file).isFile()
      ? file
      : path.join(root, "index.html");
  res.setHeader(
    "Content-Type",
    f.endsWith(".js")
      ? "application/javascript"
      : f.endsWith(".css")
        ? "text/css"
        : f.endsWith(".ttf")
          ? "font/ttf"
          : "text/html",
  );
  res.end(fs.readFileSync(f));
});
(async () => {
  await new Promise((resolve) =>
    server.listen(Number(process.env.QA_PORT) || 0, "127.0.0.1", resolve),
  );
  const base = "http://127.0.0.1:" + server.address().port;
  if (process.env.QA_SERVE) {
    console.log("Synthetic UI fixture listening at " + base);
    await new Promise(() => {});
  }
  for (const engine of (
    process.env.QA_BROWSER_ENGINES || "chromium,webkit,firefox"
  ).split(",")) {
    const browser = await { chromium, webkit, firefox }[engine].launch({
      headless: true,
      ...(engine === "chromium" && process.env.QA_BROWSER_BIN
        ? { executablePath: process.env.QA_BROWSER_BIN, args: ["--no-sandbox"] }
        : {}),
    });
    const context = await browser.newContext({
        locale: "tr-TR",
        timezoneId: "Europe/Istanbul",
        viewport: { width: 1440, height: 1000 },
      }),
      p = await context.newPage(),
      errors = [],
      checks = [];
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push(e.message));
    const ok = (name, value) => {
      assert.ok(value, name);
      checks.push(name);
      console.log("PASS", engine, name);
    };
    const shot = (name) =>
      p.screenshot({
        path: path.join(out, engine + "-" + name + ".png"),
        animations: "disabled",
      });
    const form = p.locator(".transaction-form");
    const choose = async (name, value) => {
      await p.getByRole("combobox", { name, exact: true }).click();
      await p.getByRole("option", { name: value, exact: true }).click();
    };
    const discard = async () => {
      await p
        .getByRole("button", {
          name: /^(Yeni işlemi iptal et|Düzenlemeyi iptal et)$/,
        })
        .click();
      const confirm = p.getByRole("button", {
        name: "Değişikliklerden vazgeç",
        exact: true,
      });
      if (await confirm.isVisible()) await confirm.click();
      await form.waitFor({ state: "hidden" });
    };
    try {
      for (const [id, type, op] of [
        [1, "supplier", "Alış"],
        [2, "customer", "Satış"],
        [4, "staff", "Borç Ekle"],
      ]) {
        await p.goto(base + "/#/cariler/" + id);
        await form.waitFor();
        ok(
          type + " form is open with selected default",
          (await form
            .getByRole("button", { name: op, exact: true })
            .getAttribute("aria-pressed")) === "true",
        );
        ok(
          type + " opening does not focus an input",
          await p.evaluate(
            () => !document.activeElement.matches("input,textarea"),
          ),
        );
        ok(
          type + " fixed third row is visible",
          await form.locator(".transaction-conditions").isVisible(),
        );
        ok(
          type + " no payment toggle",
          (await form.getByRole("switch").count()) === 0,
        );
        ok(
          type + " uses three main groups",
          (await form
            .locator(
              ".transaction-heading,.transaction-values,.transaction-conditions",
            )
            .count()) === 3,
        );
        ok(
          type + " form is separate from list",
          await p.evaluate(
            () =>
              Math.abs(
                document.querySelector(".ledger-view").getBoundingClientRect()
                  .top -
                  document
                    .querySelector(".ledger-composer")
                    .getBoundingClientRect().bottom -
                  16,
              ) < 2,
          ),
        );
        ok(
          type + " columns match contract",
          (await p.locator(".finance-table thead th").allTextContents()).join(
            "|",
          ) === "Tarih|İşlem|Açıklama|Etiket|Ekleyen|Tutar|Bakiye",
        );
        const height = await form.boundingBox();
        ok(
          type + " actions align to last row",
          await form.evaluate(
            (n) =>
              Math.abs(
                n
                  .querySelector(".transaction-conditions")
                  .getBoundingClientRect().bottom -
                  n
                    .querySelector(".sheet-footer .primary-button")
                    .getBoundingClientRect().bottom,
              ) < 2,
          ),
        );
        if (id === 1) {
          const source = form.getByRole("combobox", {
            name: "Ödeme / tahsilat hesabı",
            exact: true,
          });
          ok(
            "Purchase source always visible and optional",
            await source.isVisible(),
          );
          ok(
            "No payment amount until a source is chosen",
            await form.locator("input[name=settled]").isDisabled(),
          );
          await form.locator("input[name=amount]").fill("12500");
          await source.click();
          await p
            .getByRole("option", { name: "Merkez Kasa", exact: true })
            .click();
          ok(
            "Choosing source defaults full amount",
            Number(
              (await form.locator("input[name=settled]").inputValue())
                .replaceAll(".", "")
                .replace(",", "."),
            ) === 12500,
          );
          await form.locator("input[name=settled]").fill("2500");
          ok(
            "Partial purchase preview is correct",
            (await form.locator(".transaction-preview").innerText()).includes(
              "10.000,00",
            ),
          );
          await source.click();
          await p
            .getByRole("option", {
              name: "Açık hesap · ödeme yok",
              exact: true,
            })
            .click();
          ok(
            "Clearing source restores open account",
            await form.locator("input[name=settled]").isDisabled(),
          );
          await form
            .getByRole("button", { name: "Ödeme", exact: true })
            .click();
          ok(
            "Changing operation keeps form height",
            Math.abs((await form.boundingBox()).height - height.height) <= 1,
          );
          ok(
            "Direct payment requires source",
            (await form
              .getByRole("combobox", { name: "İşlem hesabı *", exact: true })
              .getAttribute("aria-required")) === "true",
          );
          await form.getByRole("button", { name: "Alış", exact: true }).click();
          await form.locator("input[name=amount]").fill("");
        }
        if (id === 1) {
          const planTrigger = form.getByRole("button", {
            name: "Taksitli işlem",
            exact: true,
          });
          await planTrigger.click();
          const enabled = p.getByRole("checkbox", {
            name: "Taksit planı kullan",
            exact: true,
          });
          await enabled.check();
          await choose("Cari taksit sayısı", "3 taksit");
          await choose("İşletme ödeme sayısı", "2 taksit");
          ok(
            "Installment overlay supports independent counts",
            (
              await p
                .getByRole("combobox", {
                  name: "Cari taksit sayısı",
                  exact: true,
                })
                .innerText()
            ).includes("3 taksit") &&
              (
                await p
                  .getByRole("combobox", {
                    name: "İşletme ödeme sayısı",
                    exact: true,
                  })
                  .innerText()
              ).includes("2 taksit"),
          );
          ok(
            "Multiple cash payments cannot be marked already paid",
            await p
              .getByRole("checkbox", { name: "Tek ödeme yapıldı", exact: true })
              .isDisabled(),
          );
          await enabled.uncheck();
          await planTrigger.click();
          ok(
            "Installment overlay closes without changing form geometry",
            !(await p.locator(".installment-plan-fields").isVisible()),
          );
        }
        const trigger = form.getByRole("button", {
          name: "İşlem tarihi",
          exact: true,
        });
        await trigger.click();
        await p.locator(".radix-popover").waitFor();
        const today = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Europe/Istanbul",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date());
        ok(
          type + " new date follows real Istanbul day",
          (await p
            .locator(".date-days [aria-current=date]")
            .getAttribute("data-day")) === today,
        );
        await trigger.click();
        await p.locator(".radix-popover").waitFor({ state: "hidden" });
        ok(
          type + " calendar toggles closed",
          (await trigger.getAttribute("aria-expanded")) === "false",
        );
        if (await p.locator("[data-ledger-id]").count())
          ok(
            type + " old October record is not Today",
            !(
              await p
                .locator("[data-ledger-id]")
                .first()
                .locator("td[data-label=Tarih]")
                .innerText()
            ).includes("Bugün"),
          );
        for (const width of [1440, 1024, 760, 390, 320]) {
          await p.setViewportSize({ width, height: 1000 });
          ok(
            type + " fits " + width,
            await p.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
          ok(
            type + " actions stay in form " + width,
            await form.locator(".sheet-footer").evaluate((n) => {
              let a = n.getBoundingClientRect(),
                b = n.closest(".ledger-composer").getBoundingClientRect();
              return a.right <= b.right + 1 && a.bottom <= b.bottom + 1;
            }),
          );
          if (width <= 760) {
            const date = form
              .locator(".transaction-meta .date-trigger")
              .first();
            ok(
              type + " icon keeps a full touch target " + width,
              await date.evaluate((n) => {
                const r = n.getBoundingClientRect();
                const face = getComputedStyle(n, "::before");
                return (
                  r.width >= 44 &&
                  r.height >= 44 &&
                  parseFloat(face.width) <= r.width - 8
                );
              }),
            );
            await date.click({ position: { x: 1, y: 22 } });
            await p.locator(".radix-popover").waitFor();
            ok(type + " icon target edge opens calendar " + width, true);
            await p.keyboard.press("Escape");
            const heading = form.locator(".transaction-heading");
            ok(
              type + " tools share the title band " + width,
              await heading.evaluate((n) => {
                const title = n.querySelector("h2").getBoundingClientRect();
                const tools = n
                  .querySelector(".transaction-meta")
                  .getBoundingClientRect();
                const choices = n
                  .querySelector(".operation-choices")
                  .getBoundingClientRect();
                return (
                  Math.abs(
                    (title.top + title.bottom) / 2 -
                      (tools.top + tools.bottom) / 2,
                  ) <= 2 && choices.top >= title.bottom
                );
              }),
            );
          }
          if (width === 1440 || width === 390) await shot(type + "-" + width);
        }
        await p.setViewportSize({ width: 1440, height: 1000 });
        await discard();
      }
      await p.goto(base + "/#/cariler/1");
      await form.waitFor();
      await form
        .getByRole("button", { name: "İşlemi kaydet", exact: true })
        .click();
      ok(
        "Missing fields use the red status surface",
        (await form.locator(".preview-notice").getAttribute("data-state")) ===
          "error" &&
          (await form.locator(".preview-notice").innerText()) ===
            "Gerekli alanlar",
      );
      await form.locator("input[name=description]").fill("QA yeni kayıt");
      await form.locator("input[name=amount]").fill("125");
      await form
        .getByRole("button", { name: "İşlemi kaydet", exact: true })
        .click();
      ok(
        "Save shows loading state",
        await form
          .getByRole("button", { name: "İşlemi kaydet", exact: true })
          .isDisabled(),
      );
      await form.locator(".preview-notice[data-state=saved]").waitFor();
      ok(
        "Only successful response shows green Saved",
        (await form.locator(".preview-notice").innerText()) === "Kaydedildi",
      );
      await p.waitForFunction(
        () =>
          document.querySelector(".transaction-form input[name=amount]")
            ?.value === "",
      );
      ok(
        "Saved form remains open and clean",
        (await form.isVisible()) &&
          (await form.locator("input[name=description]").inputValue()) === "",
      );
      ok(
        "Clean form returns to yellow Preview",
        (await form.locator(".preview-notice").innerText()) === "Önizleme" &&
          (await form.locator(".preview-notice").getAttribute("data-state")) ===
            "preview",
      );
      await form.locator("input[name=description]").fill("QA hata");
      await form.locator("input[name=amount]").fill("10");
      await form
        .getByRole("button", { name: "İşlemi kaydet", exact: true })
        .click();
      await form.getByRole("alert").waitFor();
      ok(
        "Failed save retains values",
        (await form.locator("input[name=description]").inputValue()) ===
          "QA hata" &&
          (await form.locator("input[name=amount]").inputValue()) === "10",
      );
      await discard();
      await p.goto(base + "/#/cariler/4");
      await form.waitFor();
      ok(
        "Staff has exactly two primary choices",
        (
          await form.locator(".operation-choices button").allTextContents()
        ).join("|") === "Borç Ekle|Alacak Ekle",
      );
      await form
        .getByRole("button", { name: "Alacak Ekle", exact: true })
        .click();
      ok(
        "Unpaid staff credit does not require an account",
        !(await form
          .getByRole("combobox", { name: "İşlem hesabı", exact: true })
          .getAttribute("aria-required")),
      );
      await choose("Borçlanma sebebi", "Tahsilat");
      ok(
        "Staff collection account is required",
        (await form
          .getByRole("combobox", { name: "İşlem hesabı *", exact: true })
          .getAttribute("aria-required")) === "true",
      );
      ok(
        "Preview no longer repeats current balance",
        !(await form.locator(".transaction-preview").innerText()).includes(
          "Mevcut bakiye",
        ),
      );
      ok(
        "Unsaved status has a distinct information surface",
        await form.locator(".preview-notice").isVisible(),
      );
      await discard();
      await p.goto(base + "/#/cariler/1");
      await form.waitFor();
      await p.getByRole("button", { name: "Düzenle", exact: true }).click();
      const profile = p.locator(".party-context .entry-inline");
      await profile.waitFor();
      const supplierSection = profile.getByRole("button", {
        name: /Tedarikçi bilgileri/,
      });
      if ((await supplierSection.getAttribute("data-state")) !== "open")
        await supplierSection.click();
      ok(
        "Profile uses Radix accordion",
        (await supplierSection.getAttribute("data-state")) === "open",
      );
      const monday = profile.getByRole("checkbox", {
        name: "Pazartesi",
        exact: true,
      });
      ok("Visit selection is a visible checkbox", await monday.isVisible());
      const posBox = await profile.locator(".pos-options").boundingBox(),
        daysBox = await profile.locator(".profile-fields").boundingBox();
      ok(
        "Wide supplier profile stacks POS and visit days",
        daysBox.y >= posBox.y + posBox.height,
      );
      ok(
        "Desktop visit targets remain at least 32px",
        await monday.evaluate(
          (n) => n.closest("label").getBoundingClientRect().height >= 32,
        ),
      );
      await shot("profile-desktop");
      await p.setViewportSize({ width: 390, height: 900 });
      ok(
        "Touch profile disclosure keeps full hit area",
        await supplierSection.evaluate(
          (n) => n.getBoundingClientRect().height >= 44,
        ),
      );

      ok(
        "Narrow profile has no horizontal overflow",
        await profile.evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
      );
      ok(
        "Narrow supplier groups stack naturally",
        (await profile.locator(".profile-fields").boundingBox()).y >
          (await profile.locator(".pos-options").boundingBox()).y,
      );
      await shot("profile-mobile");
      await p.setViewportSize({ width: 1440, height: 1000 });
      await profile
        .getByRole("button", { name: "Vazgeç", exact: true })
        .click();
      const profileDiscard = p.getByRole("button", {
        name: "Değişikliklerden vazgeç",
        exact: true,
      });
      ok(
        "Opening profile sections does not create a dirty draft",
        !(await profileDiscard.isVisible()),
      );
      await profile.waitFor({ state: "hidden" });
      await p.getByRole("button", { name: "Düzenle", exact: true }).click();
      await profile.waitFor();
      const posSection = profile.getByRole("button", {
        name: /Tedarikçi bilgileri/,
      });
      if ((await posSection.getAttribute("data-state")) !== "open")
        await posSection.click();
      const posInput = profile.getByRole("combobox", {
        name: "POS bankaları ve programları",
        exact: true,
      });
      await posInput.fill("Deniz POS");
      await p
        .getByRole("option", { name: "Yeni ekle: Deniz POS", exact: true })
        .click();
      ok(
        "New POS is a removable draft chip",
        await profile
          .getByRole("button", { name: "Deniz POS kaldır", exact: true })
          .isVisible(),
      );
      await profile
        .getByRole("button", { name: "Vazgeç", exact: true })
        .click();
      await p
        .getByRole("button", { name: "Değişikliklerden vazgeç", exact: true })
        .click();
      await profile.waitFor({ state: "hidden" });
      await p.locator('[data-ledger-id="75"]').click();
      await p
        .getByRole("button", { name: "İşlemi düzenle", exact: true })
        .click();
      await form.locator("input[name=reason]").waitFor();
      ok(
        "Unpaid edit does not suggest an immediate payment",
        (await form.locator("input[name=settled]").inputValue()) === "",
      );
      ok(
        "Edit has fourth reason row and one editor",
        (await p.locator(".transaction-form").count()) === 1,
      );
      ok(
        "Edit preserves operation",
        (await form.locator("input[name=operation]").inputValue()) ===
          "purchase_invoice",
      );
      await form.locator("input[name=description]").fill("Korunan düzenleme");
      await form
        .getByRole("button", { name: "Düzenlemeyi iptal et", exact: true })
        .click();
      await p.getByRole("alertdialog").waitFor();
      ok(
        "Discard starts on safe action",
        await p
          .getByRole("button", { name: "Düzenlemeye dön", exact: true })
          .evaluate((n) => n === document.activeElement),
      );
      await p
        .getByRole("button", { name: "Düzenlemeye dön", exact: true })
        .click();
      ok(
        "Draft survives safe return",
        (await form.locator("input[name=description]").inputValue()) ===
          "Korunan düzenleme",
      );
      await discard();
      const csvWait = p.waitForEvent("download");
      await p.getByRole("button", { name: "CSV indir", exact: true }).click();
      const csvDownload = await csvWait,
        csvPath = path.join(out, engine + "-statement.csv");
      await csvDownload.saveAs(csvPath);
      ok(
        "CSV keeps common columns and summary",
        fs.readFileSync(csvPath, "utf8").includes("Güncel cari bakiye"),
      );
      const pdfWait = p.waitForEvent("download");
      await p.getByRole("button", { name: "PDF indir", exact: true }).click();
      const pdfDownload = await pdfWait,
        pdfPath = path.join(out, engine + "-statement.pdf");
      await pdfDownload.saveAs(pdfPath);
      const pdf = await require("pdf-lib").PDFDocument.load(
        fs.readFileSync(pdfPath),
      );
      ok(
        "Updated PDF is readable as a multi-page document",
        pdf.getPageCount() > 1,
      );
      await p.setViewportSize({ width: 960, height: 1100 });
      await p.goto(base + "/#/cariler/1");
      await form.waitFor();
      ok(
        "Tablet keeps effect to right of form",
        await form.evaluate(
          (n) =>
            n.querySelector(".transaction-preview").getBoundingClientRect()
              .left >=
            n.querySelector(".transaction-main").getBoundingClientRect().right,
        ),
      );
      ok(
        "Tablet movement exposes author and balance",
        (await p.locator(".mobile-movement-creator").first().isVisible()) &&
          (await p.locator(".mobile-movement-money small").first().isVisible()),
      );
      await shot("tablet-layout");
      await p.setViewportSize({ width: 1440, height: 1000 });
      await p.goto(base + "/#/odemeler");
      await form.waitFor();
      ok(
        "Settlement opens on Payment",
        (await form
          .getByRole("button", { name: "Ödeme", exact: true })
          .getAttribute("aria-pressed")) === "true",
      );
      ok(
        "Settlement has one amount",
        (await form.locator("input[name=amount]").count()) === 1 &&
          (await form.locator("input[name=settled]").count()) === 0,
      );
      await form.getByRole("button", { name: "Tahsilat", exact: true }).click();
      await choose("Cari (isteğe bağlı)", "Ada Tasarım");
      ok(
        "Selecting customer preserves Collection",
        (await form.locator("input[name=operation]").inputValue()) ===
          "collection",
      );
      ok(
        "Mixed account ledger has no invented balance",
        !(
          await p.locator(".finance-table thead th").allTextContents()
        ).includes("Bakiye"),
      );
      await shot("settlement");
      await discard();
      for (const route of ["hesaplar/1", "kartlar/1"]) {
        await p.goto(base + "/#/" + route);
        await form.waitFor();
        ok(
          route + " opens default Expense",
          (await form
            .getByRole("button", { name: "Harcama", exact: true })
            .getAttribute("aria-pressed")) === "true",
        );
        const headings = await p
          .locator(".finance-table thead th")
          .allTextContents();
        ok(
          route + " shares common leading columns",
          headings.slice(0, 5).join("|") ===
            "Tarih|İşlem|Açıklama|Etiket|Ekleyen",
        );
        if (route === "kartlar/1") {
          const tabs = p.locator(".account-ledger-heading .cari-tabs");
          await tabs.scrollIntoViewIfNeeded();
          const top = (await tabs.boundingBox()).y;
          for (const name of [
            "Gelecek Dönem",
            "Ekstre",
            "Dönem içi işlemler",
          ]) {
            await tabs.getByRole("button", { name, exact: true }).click();
            await p.waitForTimeout(550);
            ok(
              "Card tab preserves visible anchor: " + name,
              Math.abs((await tabs.boundingBox()).y - top) < 3,
            );
          }
        }
        await shot(route.replace("/", "-"));
      }
      await p.goto(base + "/#/hesaplar/1");
      await form.waitFor();
      await p
        .getByRole("button", { name: "Gelecek dönem hareketleri", exact: true })
        .click();
      await p.locator('[data-ledger-id="9001"]').click();
      await p.getByRole("button", { name: "Ödendi", exact: true }).click();
      const paymentReason = p.getByRole("textbox", {
        name: "Gerekçe *",
        exact: true,
      });
      await paymentReason.pressSequentially("Gerçek ödeme", { delay: 20 });
      ok(
        "Payment reason keeps focus while typing",
        await paymentReason.evaluate((n) => document.activeElement === n),
      );
      ok(
        "Payment reason retains every typed character",
        (await paymentReason.inputValue()) === "Gerçek ödeme",
      );
      await paymentReason.press("Escape");
      await p.goto(base + "/#/kullanicilar");
      await p.locator(".user-row").first().waitFor();
      ok(
        "Users information has useful width",
        await p
          .locator(".user-row-info")
          .first()
          .evaluate((n) => n.getBoundingClientRect().width > 400),
      );
      ok(
        "Empty user editor occupies no space",
        await p
          .locator(".user-row .record-inline-host")
          .first()
          .evaluate((n) => n.getBoundingClientRect().width === 0),
      );
      await shot("users-desktop");
      await p.goto(base + "/#/kartlar/1");
      await form.waitFor();
      await p
        .getByRole("button", { name: "Gelecek Dönem", exact: true })
        .click();
      for (const width of [390, 320]) {
        await p.setViewportSize({ width, height: 900 });
        ok(
          "Mobile ledger hides desktop column header " + width,
          await p
            .locator(".finance-table thead")
            .evaluate((n) => getComputedStyle(n).display === "none"),
        );
        ok(
          "Mobile operation label stays on one line " + width,
          await p
            .locator(".mobile-movement-labels .cari-badge")
            .evaluateAll((nodes) => {
              const labels = nodes.filter(
                (n) =>
                  n.getBoundingClientRect().width &&
                  n.textContent === "Harcama",
              );
              return (
                labels.length > 0 &&
                labels.every(
                  (n) =>
                    n.getBoundingClientRect().height <=
                    parseFloat(getComputedStyle(n).lineHeight) + 6,
                )
              );
            }),
        );
      }
      await p.goto(base + "/#/ayarlar");
      await p.getByRole("button", { name: "Menüyü aç", exact: true }).click();
      await p
        .locator(".sidebar")
        .getByRole("button", { name: "Görünüm ve bilgiler", exact: true })
        .click();
      const info = p.getByRole("dialog", {
        name: "Uygulama bilgileri",
        exact: true,
      });
      await info.waitFor();
      ok(
        "Mobile information closes navigation before modal",
        (await p.locator(".app").getAttribute("data-sidebar")) !== "drawer",
      );
      ok(
        "Information overlay has no blur",
        await p
          .locator(".drawer-layer .backdrop")
          .evaluate((n) => getComputedStyle(n).backdropFilter === "none"),
      );
      await info
        .getByRole("button", { name: "Paneli kapat", exact: true })
        .click();
      await p.setViewportSize({ width: 1440, height: 1000 });
      await p.goto(base + "/#/raporlar");
      await p.getByText("Hesap ve etiket dağılımları", { exact: true }).click();
      await p.locator(".report-distributions").waitFor({ state: "visible" });
      ok(
        "Touch navigation preserves native summary activation",
        await p
          .locator(".report-breakdown")
          .first()
          .evaluate((n) => n.open),
      );
      await p.goto(base + "/#/araclar");
      await p.locator(".vehicle-card-main").first().waitFor();
      ok(
        "Vehicle inventory renders without selected vehicle",
        await p
          .getByRole("button", { name: "Araç ekle", exact: true })
          .isVisible(),
      );
      await p.goto(base + "/#/araclar/1");
      await p.locator(".vehicle-transaction-form").waitFor();
      ok(
        "Vehicle opens on Maintenance",
        (await p
          .locator(".vehicle-transaction-form")
          .getByRole("button", { name: "Bakım", exact: true })
          .getAttribute("aria-pressed")) === "true",
      );
      ok(
        "Vehicle movement order matches shared meaning",
        (await p.locator(".vehicle-record-column-head").innerText()).includes(
          "Açıklama",
        ),
      );
      await shot("vehicle");
      await p.setViewportSize({ width: 390, height: 844 });
      await shot("vehicle-mobile");
      ok(
        "Vehicle mobile fits",
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await p.goto(base + "/#/cariler/1");
      await form.waitFor();
      const desc = form.locator("input[name=description]");
      await desc.fill("Mobil klavye");
      ok(
        "Mobile input is at least 16px",
        await desc.evaluate(
          (n) => parseFloat(getComputedStyle(n).fontSize) >= 16,
        ),
      );
      await p.evaluate(() => {
        for (const [key, value] of [
          ["height", 420],
          ["offsetTop", 80],
          ["scale", 1],
        ])
          Object.defineProperty(visualViewport, key, {
            configurable: true,
            value,
          });
        visualViewport.dispatchEvent(new Event("resize"));
        visualViewport.dispatchEvent(new Event("scroll"));
      });
      await p.waitForTimeout(400);
      ok(
        "Keyboard keeps focused description visible",
        await desc.evaluate((n) => {
          const r = n.getBoundingClientRect();
          return r.top >= 96 && r.bottom <= 484;
        }),
      );
      await p.evaluate(() => {
        for (const key of ["height", "offsetTop", "scale"])
          delete visualViewport[key];
        visualViewport.dispatchEvent(new Event("resize"));
      });
      await shot("mobile-keyboard");
      await discard();
      ok("No runtime errors", errors.length === 0);
      if (engine === "chromium") {
        const touch = await browser.newContext({
          hasTouch: true,
          viewport: { width: 1440, height: 1000 },
        });
        const t = await touch.newPage();
        let reads = 0;
        t.on("request", (r) => {
          if (r.url().includes("action=state")) reads++;
        });
        await t.goto(base + "/#/cariler/1");
        await t.locator(".transaction-form").waitFor();
        const cdp = await touch.newCDPSession(t);
        const drag = async (x, y, dx, dy) => {
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [{ x, y }],
          });
          for (let n = 1; n <= 6; n++) {
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [{ x: x + (dx * n) / 6, y: y + (dy * n) / 6 }],
            });
            await t.waitForTimeout(25);
          }
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [],
          });
          await t.waitForTimeout(500);
        };
        await drag(500, 180, 180, 0);
        ok(
          "Touch back gesture navigates to list",
          t.url().endsWith("#/cariler"),
        );
        await t.goto(base + "/#/cariler/1");
        await t.locator(".transaction-form").waitFor();
        const prior = reads;
        await drag(800, 180, 0, 150);
        ok("Pull refresh reads state exactly once", reads === prior + 1);
        await t.locator("input[name=description]").fill("Taslak korunsun");
        await drag(500, 180, 180, 0);
        ok(
          "Touch back preserves dirty draft guard",
          await t
            .getByRole("button", { name: "Düzenlemeye dön", exact: true })
            .isVisible(),
        );
        await touch.close();
      }
      results.push({ engine, checks, errors, browser: browser.version() });
    } catch (e) {
      await shot("failure");
      fs.writeFileSync(
        path.join(out, engine + "-failure.txt"),
        String(e) + "\n" + (await p.locator("body").innerText()),
      );
      throw e;
    } finally {
      await browser.close();
    }
  }
  fs.writeFileSync(
    path.join(out, "checks.json"),
    JSON.stringify(results, null, 2),
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => server.close());

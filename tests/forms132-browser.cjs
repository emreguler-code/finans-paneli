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
  schemaVersion: 12,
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
const results = [];
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/index.php") {
    const a = url.searchParams.get("action");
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
        [4, "staff", "Borç ekle"],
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
                  24,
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
            Math.abs((await form.boundingBox()).height - height.height) < 3,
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
          if (width === 1440 || width === 390) await shot(type + "-" + width);
        }
        await p.setViewportSize({ width: 1440, height: 1000 });
      }
      await p.goto(base + "/#/cariler/1");
      await form.waitFor();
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
        await shot(route.replace("/", "-"));
      }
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

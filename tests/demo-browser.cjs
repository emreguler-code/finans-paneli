const { chromium } = require("playwright");
const fs = require("fs"),
  path = require("path");
const out = process.env.QA_OUTPUT_DIR,
  state = JSON.parse(fs.readFileSync(path.join(out, "demo-state.json"))),
  audit = JSON.parse(fs.readFileSync(path.join(out, "reconciliation.json")));
const checks = [],
  errors = [];
let page;
const ok = (name, value) => {
  if (!value) throw Error(name);
  checks.push(name);
  console.log("PASS " + name);
};
const fmt = (n) =>
  new Intl.NumberFormat("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n / 100);
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.QA_BROWSER_BIN || undefined,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: 1920, height: 1080 },
    locale: "tr-TR",
    timezoneId: "Europe/Istanbul",
  });
  page = await context.newPage();
  const p = page;
  p.setDefaultTimeout(10000);
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(process.env.QA_BASE_URL);
  await p.locator("input[name=username]").fill(process.env.QA_USERNAME);
  await p.locator("input[name=password]").fill(process.env.QA_PASSWORD);
  await p.getByRole("button", { name: "Giriş yap", exact: true }).click();
  await p.locator(".app").waitFor();
  const nav = async (name) => {
    await p
      .locator(".sidebar")
      .getByRole("button", { name, exact: true })
      .click();
    await p.locator("#search").waitFor();
  };
  const close = async () => {
    await p
      .getByRole("button", { name: "Paneli kapat", exact: true })
      .last()
      .click();
  };
  const shot = async (name) => {
    await p.evaluate(async () => {
      await document.fonts.ready;
      scrollTo(0, 0);
    });
    await p.screenshot({ path: path.join(out, name + ".png"), fullPage: true });
  };
  const search = p.locator("#search");
  let reloads = 0;
  p.on("request", (r) => {
    if (r.isNavigationRequest() && r.frame() === p.mainFrame()) reloads++;
  });
  await nav("Hesaplar");
  ok(
    "Search and filters share one bar without external submit",
    (await p.locator(".smart-search-box>svg").count()) === 1 &&
      (await p.locator(".search-submit").count()) === 0,
  );
  ok(
    "Search border matches table separator",
    await p.evaluate(
      () =>
        getComputedStyle(document.querySelector(".smart-search-box"))
          .borderTopColor ===
        getComputedStyle(document.querySelector(".account-list-panel"))
          .borderTopColor,
    ),
  );
  const initialCount = await p.locator(".account-grid-item").count();
  await search.fill("KM");
  await p.waitForTimeout(450);
  ok(
    "Two characters do not apply automatic search",
    (await p.locator(".account-grid-item").count()) === initialCount,
  );
  await search.fill("KMH");
  await p.waitForFunction(
    () =>
      document.querySelectorAll(".account-grid-item").length === 1 &&
      document.querySelector(".account-face h2")?.textContent ===
        "KMH Deneme Hesabı",
  );
  ok("Three characters apply automatically", true);
  await search.fill("");
  await p.waitForFunction(
    () => document.querySelectorAll(".account-grid-item").length === 4,
  );
  ok("Clearing search restores all accounts", true);
  ok(
    "All-account warning preview stays visible",
    (await p.locator(".account-alerts").isVisible()) &&
      (await p.locator(".account-alerts .alert-notice").count()) === 5,
  );
  const alerts = p.locator(".account-alerts .alert-notice");
  ok(
    "Warnings include scheduled movements from multiple accounts",
    (await alerts.count()) > 3,
  );
  await shot("accounts-warnings-desktop");
  await alerts.filter({ hasText: "Demo planlanan cash 14" }).click();
  await p.waitForFunction(
    () => document.querySelector("h1")?.textContent === "Nakit kasa",
  );
  ok(
    "Warning selects target account",
    (await p.locator("h1").innerText()) === "Nakit kasa",
  );
  ok(
    "Warning opens scheduled tab",
    (await p
      .getByRole("button", { name: "Gelecek dönem hareketleri", exact: true })
      .getAttribute("aria-pressed")) === "true",
  );
  await p
    .locator("tr.expanded")
    .filter({ hasText: "Demo planlanan cash 14" })
    .waitFor();
  ok(
    "Warning activates the exact movement",
    (await p
      .locator("tr.expanded")
      .filter({ hasText: "Demo planlanan cash 14" })
      .count()) === 1,
  );
  await p
    .locator(".summary-band")
    .getByRole("button", { name: "Hesap bilgileri", exact: true })
    .click();
  await p.locator(".record-inline-details").waitFor();
  ok(
    "Account details expand read-only in the account page",
    (await p.locator(".record-inline-details").isVisible()) &&
      (await p.getByRole("dialog").count()) === 0,
  );
  await close();
  // Account inventory and movement tools are independently usable.
  await p.locator(".page-back").click();
  await p
    .locator(".inventory-tools")
    .getByRole("button", { name: "Bakiye sıralaması", exact: true })
    .click();
  ok(
    "Account inventory sorting closes dialog",
    (await p.getByRole("dialog").count()) === 0,
  );
  const download = p.waitForEvent("download");
  await p
    .locator(".inventory-tools")
    .getByRole("button", { name: "CSV indir", exact: true })
    .click();
  ok(
    "Account inventory CSV downloads",
    (await download).suggestedFilename().endsWith(".csv"),
  );
  await p.locator(".account-open").first().click();
  await p
    .getByRole("button", { name: "Hesaplar arası aktarım", exact: true })
    .click();
  await p.locator(".ledger-composer").waitFor();
  ok(
    "Transfer opens an editable source row",
    await p.locator(".ledger-composer").isVisible(),
  );
  await p
    .getByRole("button", { name: "Yeni işlemi iptal et", exact: true })
    .click();
  const discard = p.getByRole("button", {
    name: "Değişikliklerden vazgeç",
    exact: true,
  });
  if (await discard.isVisible()) await discard.click();
  ok(
    "Account has one inline creation entry and no old bottom composer",
    (await p
      .getByRole("button", { name: "Yeni işlem ekle", exact: true })
      .isVisible()) && (await p.locator(".persistent-composer").count()) === 0,
  );
  await nav("Raporlar");
  async function range(from, to) {
    const input = p.locator(".topbar input");
    await input.fill("tarih:" + from + ".." + to);
    await input.press("Enter");
    await p.keyboard.press("Escape");
  }
  async function totals(expected, label) {
    const metrics = await p
      .locator(".report-metrics .cari-total")
      .allTextContents();
    ok(
      label + " incoming matches independent calculation",
      metrics[0].includes(fmt(expected.incoming)),
    );
    ok(
      label + " outgoing matches independent calculation",
      metrics[1].includes(fmt(expected.outgoing)),
    );
    ok(
      label + " net matches independent calculation",
      metrics[2].includes(fmt(expected.incoming - expected.outgoing)),
    );
  }
  for (const [month, row] of Object.entries(audit.months)) {
    const last = new Date(
      Date.UTC(2026, Number(month.slice(5)), 0),
    ).getUTCDate();
    await range(month + "-01", month + "-" + last);
    await totals(row, month);
  }
  await shot("reports-october-desktop");
  await p.getByRole("combobox", { name: "Grafik dönemi", exact: true }).click();
  await p.getByRole("option", { name: "Haftalık", exact: true }).click();
  ok(
    "Weekly chart renders",
    (await p.locator(".report-chart .recharts-bar-rectangle").count()) > 0,
  );
  await totals(audit.months["2026-10"], "October weekly grouping");
  await shot("reports-weekly-desktop");
  for (const week of ["2026-04-06", "2026-07-13", "2026-10-05"]) {
    const end = new Date(week + "T12:00:00Z");
    end.setUTCDate(end.getUTCDate() + 6);
    await range(week, end.toISOString().slice(0, 10));
    await totals(audit.weeks[week], week + " week");
  }
  await p.getByText("Hesap ve etiket dağılımları", { exact: true }).click();
  ok(
    "Report account and tag distributions expand",
    await p.locator(".report-distributions").isVisible(),
  );
  await p
    .getByText("Güncel cari bakiyeler ve avanslar", { exact: true })
    .click();
  ok(
    "Report receivable and advance details expand",
    await p.getByText("Açık alacak", { exact: true }).isVisible(),
  );
  const reportDownload = p.waitForEvent("download");
  await p
    .locator(".ledger-view")
    .getByRole("button", { name: "CSV indir", exact: true })
    .click();
  ok(
    "Report CSV downloads",
    (await reportDownload).suggestedFilename().endsWith(".csv"),
  );
  await nav("Cari hesaplar");
  await p.locator("#party-search").fill("Poy");
  await p.waitForFunction(
    () => document.querySelectorAll(".party-row").length === 1,
  );
  ok(
    "Party search applies automatically with API data",
    await p
      .locator(".party-row")
      .innerText()
      .then((t) => t.includes("Poyraz")),
  );
  await p.locator(".party-row").click();
  ok(
    "Compact invoice badge preserves full tooltip",
    (await p.locator('.cari-badge[title="Alış"]').first().innerText()) ===
      "Alış",
  );
  await shot("party-history-desktop");
  await nav("Kredi kartları");
  for (const c of state.cards) {
    if (await p.locator(".page-back").count())
      await p.locator(".page-back").click();
    await search.fill(c.name);
    await search.press("Enter");
    await p.waitForFunction(
      (name) =>
        document.querySelectorAll(".account-grid-item").length === 1 &&
        document.querySelector(".account-open")?.getAttribute("aria-label") ===
          name + " hareketleri",
      c.name,
    );
    await p.locator(".account-open").click();
    for (const tab of ["Ekstre", "Dönem içi işlemler", "Gelecek Dönem"]) {
      await p.getByRole("button", { name: tab, exact: true }).click();
      ok(
        c.name + " " + tab + " tab selects",
        (await p
          .getByRole("button", { name: tab, exact: true })
          .getAttribute("aria-pressed")) === "true",
      );
      if (tab === "Ekstre") {
        ok(
          c.name + " statement total matches API",
          (await p.locator(".statement-totals").innerText()).includes(
            fmt(c.statement_total_cents),
          ),
        );
        if (c.statements.at(-1).carry_cents) {
          await p
            .locator('.ledger-view td[data-label="Açıklama"]')
            .filter({ hasText: "Önceki ekstre devri" })
            .waitFor();
          ok(c.name + " statement carry is visible as a ledger row", true);
        }
        const displayedAmounts = await p
          .locator('.ledger-view td[data-label="Tutar"]')
          .allTextContents();
        const displayedNet = displayedAmounts.reduce(
          (sum, text) =>
            sum +
            Math.round(
              Number(
                text
                  .split("TL")[0]
                  .trim()
                  .replaceAll(".", "")
                  .replace(",", ".")
                  .replace("−", "-"),
              ) * 100,
            ),
          0,
        );
        ok(
          c.name + " statement ledger equals total less repayments",
          displayedNet ===
            -(
              Number(c.statements.at(-1).total_cents) -
              c.statements.at(-1).paid_cents
            ),
        );
        const options = await p
          .locator(".statement-controls select.choice-validation option")
          .count();
        ok(c.name + " historical statements available", options >= 7);
        await shot("statement-" + c.id);
        await p
          .locator(".statement-controls select.choice-validation")
          .selectOption(String(c.statements[0].id));
        ok(
          c.name + " historical statement opens",
          (await p.locator(".statement-totals").innerText()).includes(
            fmt(Number(c.statements[0].total_cents)),
          ),
        );
        await p
          .getByRole("button", { name: "Ekstreyi düzelt", exact: true })
          .click();
        ok(
          c.name + " statement correction opens",
          await p.locator('[data-record-inline="true"]').isVisible(),
        );
        await p
          .locator('[data-record-inline="true"]')
          .getByRole("button", { name: "Vazgeç", exact: true })
          .click();
        await p
          .getByRole("button", { name: "Yeni ekstre gir", exact: true })
          .click();
        ok(
          c.name + " new statement opens",
          await p.locator('[data-record-inline="true"]').isVisible(),
        );
        await p
          .locator('[data-record-inline="true"]')
          .getByRole("button", { name: "Vazgeç", exact: true })
          .click();
      }
    }
  }
  await shot("card-statements-desktop");
  await nav("Genel bakış");
  // Demo facts stay historical; the live clock must no longer freeze to the seed day.
  await p
    .getByRole("button", { name: "Nakit akışı dönemi", exact: true })
    .click();
  const calendar = p.locator(".radix-popover");
  await calendar
    .getByRole("combobox", { name: "Yıl", exact: true })
    .selectOption("2026");
  await calendar
    .getByRole("combobox", { name: "Ay", exact: true })
    .selectOption("9");
  await calendar.locator('[data-day="2026-10-01"]').first().click();
  await calendar.locator('[data-day="2026-10-13"]').first().click();
  await calendar.getByRole("button", { name: "Uygula", exact: true }).click();
  await p.locator(".table-wrap tbody tr").first().waitFor();
  const recent = state.events
    .filter(
      (e) =>
        !e.cancelled &&
        !e.scheduled &&
        e.event_date <= "2026-10-13" &&
        e.event_date >= "2026-10-01",
    )
    .sort(
      (a, b) =>
        (b.event_date + b.event_time).localeCompare(
          a.event_date + a.event_time,
        ) || b.id - a.id,
    )
    .slice(0, 5);
  const recentRows = p.locator(".table-wrap tbody tr");
  ok(
    "Overview shows five latest real transactions",
    (await recentRows.count()) === 5,
  );
  for (let i = 0; i < 5; i++)
    ok(
      "Overview recent transaction " + i + " matches dated ledger",
      (await recentRows.nth(i).innerText()).includes(recent[i].description),
    );
  await recentRows.first().click();
  await p.locator('[data-ledger-id="' + recent[0].id + '"].expanded').waitFor();
  ok(
    "Overview recent row selects the exact source without a popup",
    (await p.getByRole("dialog").count()) === 0,
  );
  await nav("Genel bakış");
  await shot("overview-rich-desktop");
  for (const width of [1440, 1100, 768, 390, 320]) {
    await p.setViewportSize({ width, height: 900 });
    if (width === 1440) {
      await nav("Hesaplar");
      const account = state.accounts.find((a) =>
        state.events.some(
          (e) => e.account_id === a.id && !e.cancelled && !e.scheduled,
        ),
      );
      await p
        .getByRole("button", {
          name: account.name + " hareketleri",
          exact: true,
        })
        .click();
    }
    if (width > 760)
      ok(
        "Ledger description stays readable " + width,
        await p
          .locator(".ledger-view")
          .first()
          .evaluate((el) => {
            const desktop = el.querySelector('td[data-label="Açıklama"]'),
              compact = el.querySelector(".mobile-txn-description");
            return (
              desktop.getBoundingClientRect().width >= 180 ||
              (compact &&
                compact.getBoundingClientRect().width >= 180 &&
                parseFloat(getComputedStyle(compact).fontSize) >= 14)
            );
          }),
      );
    ok(
      "Accounts no horizontal overflow " + width,
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width <= 1100) {
      ok(
        "Scoped warnings remain accessible " + width,
        (await p.locator(".account-alerts").count()) === 1 &&
          (await p.locator(".account-alerts .alert-notice").count()) <= 5,
      );
    }
    await shot("accounts-" + width);
  }
  ok("Automatic searches do not reload document", reloads === 0);
  ok("No React runtime errors", errors.length === 0);
  await browser.close();
  fs.writeFileSync(
    path.join(out, "browser-checks.json"),
    JSON.stringify({ passed: checks.length, checks, errors }, null, 2),
  );
})().catch(async (e) => {
  console.error(e);
  fs.writeFileSync(path.join(out, "failure.txt"), String(e));
  if (page) {
    await page
      .screenshot({ path: path.join(out, "failure.png"), fullPage: true })
      .catch(() => {});
    fs.writeFileSync(
      path.join(out, "failure-body.txt"),
      await page
        .locator("body")
        .innerText()
        .catch(() => ""),
    );
  }
  process.exit(1);
});

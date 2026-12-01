// Real built files with a synthetic empty cache entry; no hosting or credentials.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { chromium, webkit, firefox } = require("playwright");
const root = path.resolve(process.env.QA_STARTUP_ROOT || "dist/client");
const out = path.resolve(
  process.env.QA_STARTUP_OUTPUT || ".qa/party121/startup-cache",
);
const version = require("../package.json").version;
fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const refs = [
  ...html.matchAll(
    /(?:src|href)="(\.\/assets\/[^\"]+\.(?:js|css)(?:\?[^\"]*)?)"/g,
  ),
].map((m) => m[1]);
assert.ok(
  refs.length >= 3,
  "Module, CSS and fallback startup references exist",
);
for (const ref of refs) {
  const url = new URL(ref, "http://localhost/finans/");
  assert.equal(url.searchParams.get("v"), version);
  assert.ok(
    fs.statSync(path.join(root, url.pathname.replace("/finans/", ""))).size > 0,
  );
}
const results = [];
(async () => {
  const engines = (
    process.env.QA_BROWSER_ENGINES || "chromium,webkit,firefox"
  ).split(",");
  for (const engine of engines) {
    let api = 0;
    const requests = [];
    const server = http.createServer((req, res) => {
      const url = new URL(req.url, "http://localhost");
      requests.push(url.pathname + url.search);
      if (url.pathname === "/finans/api/index.php") {
        api++;
        res.setHeader("Content-Type", "application/json");
        res.end(
          JSON.stringify({
            user: null,
            setupRequired: false,
            csrf: "synthetic",
          }),
        );
        return;
      }
      const rel = url.pathname.replace(/^\/finans\//, "") || "index.html";
      if (url.pathname === "/finans/" || url.pathname === "/finans") {
        res.setHeader("Content-Type", "text/html");
        // Control: same HTML, but module/CSS use the known-empty old URL; boot stays valid.
        res.end(
          url.searchParams.has("legacy")
            ? html.replace(
                /(\.\/assets\/(?!boot\.js)[^"?]+\.(?:js|css))\?v=[^"]+/g,
                "$1",
              )
            : html,
        );
        return;
      }
      if (!rel.startsWith("assets/") || rel.includes("..")) {
        res.writeHead(404).end();
        return;
      }
      const file = path.join(root, rel);
      if (!fs.existsSync(file)) {
        res.writeHead(404).end();
        return;
      }
      res.setHeader(
        "Content-Type",
        rel.endsWith(".js")
          ? "application/javascript"
          : rel.endsWith(".css")
            ? "text/css"
            : "application/octet-stream",
      );
      // Preserve the faulty unversioned response for the entire test.
      res.end(
        (rel.endsWith(".js") || rel.endsWith(".css")) &&
          url.searchParams.get("v") !== version
          ? ""
          : fs.readFileSync(file),
      );
    });
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    let browser;
    try {
      browser = await { chromium, webkit, firefox }[engine].launch({
        headless: true,
        ...(engine === "chromium" && process.env.QA_BROWSER_BIN
          ? {
              executablePath: process.env.QA_BROWSER_BIN,
              args: ["--no-sandbox"],
            }
          : {}),
      });
      const page = await browser.newPage({
        viewport: { width: 1440, height: 1000 },
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const base = "http://127.0.0.1:" + server.address().port + "/finans/";
      await page.goto(base + "?legacy=1");
      await page
        .getByText("Uygulama yüklenemedi.", { exact: false })
        .waitFor({ timeout: 20000 });
      assert.equal(api, 0, "Empty old module never reaches API");
      await page.goto(base);
      await page
        .getByRole("button", { name: "Giriş yap", exact: true })
        .waitFor();
      assert.ok(api > 0, "Versioned module starts the session API");
      assert.equal(await page.locator("#boot-status").count(), 0);
      assert.ok(
        await page.evaluate(() =>
          [...document.styleSheets].some(
            (s) =>
              s.href &&
              new URL(s.href).searchParams.get("v") &&
              s.cssRules.length > 0,
          ),
        ),
        "Versioned stylesheet has loaded rules",
      );
      assert.deepEqual(errors, []);
      await page.screenshot({ path: path.join(out, engine + "-desktop.png") });
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(
        await page
          .getByRole("button", { name: "Giriş yap", exact: true })
          .isVisible(),
      );
      await page.screenshot({ path: path.join(out, engine + "-mobile.png") });
      const result = {
        engine,
        version,
        emptyUnversionedReproduced: true,
        versionedLogin: true,
        stylesheetLoaded: true,
        apiRequests: api,
        errors,
        requests,
      };
      results.push(result);
      console.log("PASS startup cache", engine, version);
    } finally {
      await browser?.close();
      await new Promise((r) => server.close(r));
    }
  }
  fs.writeFileSync(
    path.join(out, "checks.json"),
    JSON.stringify(results, null, 2) + "\n",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});

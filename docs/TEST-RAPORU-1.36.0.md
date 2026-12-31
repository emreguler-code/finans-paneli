# 1.36.0 doğrulama kaydı

## Başarılı yerel kontroller

- `npm.cmd ci`: kilitli bağımlılıklar kuruldu; denetim 0 vulnerabilities bildirdi.
- `npm.cmd test`: ESLint/Stylelint, Prettier (338 dosya), build, 101/101 birim testi ve 4/4 site testi geçti.
- `npm.cmd run audit:security`: 0 vulnerabilities. `npm audit fix` ile `minimatch` 11.0.31, `@isaacs/nonrecursive-glob-match` 1.1.14 ve `brace-expansion` 5.1.6 kilitlendi.
- Paketleme: tam ZIP 42 dosya, hosting ZIP 36 dosya; iki arşiv ZIP testi ve SHA-256 eşleşmesinden geçti. `ZipInfo.create_system = 3` ile platform metadata sabiti; Python 3.11 çıktısı CI checksumlarıyla eşleşti.
- `tests/settings-browser.cjs`: manuel yedek satırında şema beklentisi 13 olarak güncellendi.

## CI ve yayın durumu

- Başarılı yayın çalışması `52985775172`: Windows layout, PHP/API/migrasyon, browser/mobile/demo, paket kurulum, arşiv ve repository hosting package kontrolleri geçti.
- GitHub Release `v1.36.0`: https://github.com/emreguler-code/finans-paneli/releases/tag/v1.36.0
- Tag/commit: `v1.36.0` = `9c3675f604b0c6a54fd17834676b412c1cb86916`; dört Release varlığı ve SHA-256 digest’leri doğrulandı.
- Tam ZIP: `ecbd9f142e3c524bb5578b012cbf4cb916554516c5efe2c587aed970df2fbcf0`; hosting ZIP: `dc24433b39041217a271712ec625801b1cf7fd094bd371c272a17a47ddb17fdb`.

Gerçek veritabanı, config, oturum veya canlı hosting değişikliği yapılmadı.

# 1.36.0 doğrulama kaydı

## Başarılı yerel kontroller

- `npm.cmd ci`: kilitli bağımlılıklar kuruldu; denetim 0 vulnerabilities bildirdi.
- `npm.cmd test`: ESLint/Stylelint, Prettier (338 dosya), build, 101/101 birim testi ve 4/4 site testi geçti.
- `npm.cmd run audit:security`: 0 vulnerabilities. `npm audit fix` ile `minimatch` 11.0.31, `@isaacs/nonrecursive-glob-match` 1.1.14 ve `brace-expansion` 5.1.6 kilitlendi.
- Paketleme: tam ZIP 42 dosya, hosting ZIP 36 dosya; iki arşiv ZIP testi ve SHA-256 eşleşmesinden geçti. `ZipInfo.create_system = 3` ile platform metadata sabiti; Python 3.11 çıktısı CI checksumlarıyla eşleşti.
- `tests/settings-browser.cjs`: manuel yedek satırında şema beklentisi 13 olarak güncellendi.

## CI durumu

- İlk yayın çalışması `52979604989`: Windows layout ve `npm test` geçti; `package` job’i güvenlik denetimi adımında başarısız oldu.
- İkinci çalışma `52981958664`: API/migrasyon, browser/mobile/demo, paket kurulum ve arşiv testi geçti; commit edilmiş hosting ZIP ile CI ürettiği ZIP eşleşmedi.
- Güvenlik lock düzeltmesi ve deterministik ZIP metadata düzeltmesi tamamlandı; yeni yayın çalışması tag güncellemesiyle tetiklenecek.
- PHP/MariaDB, browser/mobile/demo ve paket integration testleri CI kapsamındadır.

Gerçek veritabanı, config, oturum veya canlı hosting değişikliği yapılmadı.

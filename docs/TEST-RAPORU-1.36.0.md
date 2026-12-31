# 1.36.0 doğrulama kaydı

## Başarılı yerel kontroller

- `npm.cmd ci`: kilitli bağımlılıklar kuruldu; denetim 0 vulnerabilities bildirdi.
- `npm.cmd test`: ESLint/Stylelint, Prettier (338 dosya), build, 101/101 birim testi ve 4/4 site testi geçti.
- `npm.cmd run audit:security`: 0 vulnerabilities. `npm audit fix` ile `minimatch` 11.0.31, `@isaacs/nonrecursive-glob-match` 1.1.14 ve `brace-expansion` 5.1.6 kilitlendi.
- Paketleme: tam ZIP 42 dosya, hosting ZIP 36 dosya; iki arşiv ZIP testi ve SHA-256 eşleşmesinden geçti.
- `tests/settings-browser.cjs`: manuel yedek satırında şema beklentisi 13 olarak güncellendi.

## CI durumu

- İlk yayın çalışması `52979604989`: Windows layout ve `npm test` geçti; `package` job’i güvenlik denetimi adımında başarısız oldu.
- Lock dosyasındaki güvenlik düzeltmesi ve yerel testler tamamlandı; yayın çalışması tag güncellemesiyle yeniden tetiklenecek.
- PHP/MariaDB, browser/mobile/demo ve paket integration testleri CI kapsamındadır.

Gerçek veritabanı, config, oturum veya canlı hosting değişikliği yapılmadı.

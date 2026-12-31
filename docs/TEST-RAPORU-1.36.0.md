# 1.36.0 doğrulama kaydı

## Başarılı yerel kontroller

- `npm.cmd ci`: kilitli bağımlılıklar kuruldu.
- `npm.cmd run build`: Vite ve Sites paketi başarıyla üretildi.
- `npm.cmd run test:unit`: 101/101 kontrol geçti.
- `npm.cmd run test:sites`: 4/4 kontrol geçti.
- `npm.cmd run lint`: ESLint/Stylelint geçti.
- Prettier PHP parserı: değiştirilen beş PHP dosyası sözdizimi/biçim kontrolünden geçti.
- `tests/settings-browser.cjs`: manuel yedek satırında şema beklentisi 13 olarak güncellendi.

## Bekleyen doğrulama

- `npm.cmd run format:check`: Git bulunmadığı için dosya keşfi çalışmadı; Git sağlandığında yeniden çalıştırılmalı.
- PHP/MariaDB integration testleri uygun CI ortamında `tests/finance-integration.py` ile çalıştırılmalı; yeni pagination kontrolleri de dahil.
- GitHub Release ve paket checksumları ancak GitHub kimliği sağlandıktan sonra üretilebilir. Bu ortamda `GH_TOKEN`, `GITHUB_TOKEN` ve `GITHUB_PAT` bulunmamaktadır; Git/GitHub CLI da yoktur.

Gerçek veritabanı, config, oturum veya canlı hosting değişikliği yapılmadı.

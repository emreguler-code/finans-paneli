# 1.37.0 doğrulama kaydı

## Başarılı yerel kontroller

- `npm.cmd run lint`: ESLint ve Stylelint geçti.
- `npm.cmd run format:check`: 340 proje dosyası Prettier kontrolünden geçti.
- `npm.cmd run build`: Vite ve Sites derlemesi geçti.
- `npm.cmd test`: 101/101 birim testi ve 4/4 site testi geçti.
- `npm.cmd run audit:security`: bilinen güvenlik açığı yok.
- `$env:QA_BROWSER_ENGINES='chromium'; npm.cmd run test:party-ui`: Chromium sentetik API kabulü geçti; 390/320 px mobil rozet tek satır kontrolleri dahil.
- `$env:QA_BROWSER_ENGINES='chromium'; npm.cmd run test:startup`: startup cache kontrolü geçti.

## Görsel kabul

Geniş, dar ve mobil ekranlarda başlık/eylem, gezinme, özet, uzun etiket/tutar, odak, hata ve taslak durumları tarayıcı testleriyle doğrulandı. Windows Firefox/Chromium ve Linux Chromium/WebKit CI kabulü geçti. Fiziksel cihaz testi yapılmadı; WebKit emülasyonu fiziksel iPhone testi değildir.

## Yayın durumu

- Önceki CI run 53152415795’de `Verify repository hosting package` depodaki ZIP ile CI’ın ürettiği ZIP’in byte farkını bildirdi. Kök neden Windows Python `zlib-ng` ile Ubuntu Python/zlib arasındaki sıkıştırma farkıydı. `scripts/package-release.py` ZIP girişlerini `ZIP_STORED` ve checksum dosyasını LF ile yazacak şekilde platformdan bağımsız hale getirildi; paket artefaktı doğrulamadan önce yüklenir.
- Yeni CI run 53157468384 başarıyla geçti: Windows Firefox/Chromium, Linux Chromium/WebKit, API/migrasyon/yedek, paketlenmiş hosting kurulum, archive checksum, depo/CI ZIP byte eşliği ve Release publish. Kaynak/tag `5ac5832`.
- [v1.37.0 Release](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.37.0) dört varlıkla yayımlandı. İndirilen ZIP ve checksum dosyaları depo kopyalarıyla byte eşliği ve SHA-256 doğrulaması geçti. Hosting SHA-256: `e9fc04076d470f27856350c0a5c4f00dc6be4e85176e9999637c37238e12339f`; tam paket SHA-256: `f9b469fa55ead7d3aca09288c7ae3f5581d04d9b0b7b6f0ddef15ed4127455b5`.
- Bu Windows ortamında Docker bulunmadığından yerel `test:package` çalıştırılamadı; CI’ın paketlenmiş kurulum testi geçti. Fiziksel cihaz testi yapılmadı; canlı hosting dağıtımı yapılmadı.

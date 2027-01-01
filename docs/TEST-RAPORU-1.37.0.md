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

Geniş, dar ve mobil ekranlarda başlık/eylem, gezinme, özet, uzun etiket/tutar, odak, hata ve taslak durumları tarayıcı testleriyle doğrulanacak. Chromium yerel kabulü geçti; Firefox/WebKit ve fiziksel cihaz kabulü CI ile tamamlanacak. Fiziksel cihaz testi yapılmadı; WebKit emülasyonu fiziksel iPhone testi değildir.

## Yayın durumu

İlk CI run 53149212822 paket job’unda `Mobile operation label stays on one line 390` hatası verdi. Rozet bulunmamasının nedeni, sentetik kaydın `period_date` değerinin gerçek İstanbul günüyle eşit olması ve bu yüzden Gelecek Dönem listesinde yer almamasıydı; görünür İşlem ekle eylemiyle ilgili değildi. Test kaydının dönem tarihi gerçek İstanbul gününden yedi gün sonrasına taşındı ve ortak mobil rozet CSS’i `white-space: nowrap` ile tek satır kuralına getirildi. Windows/Linux CI, paket/ZIP ve GitHub Release doğrulaması yeniden tamamlanacak.

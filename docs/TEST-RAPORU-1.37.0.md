# 1.37.0 doğrulama kaydı

## Başarılı yerel kontroller

- `npm.cmd run lint`: ESLint ve Stylelint geçti.
- `npm.cmd run format:check`: 340 proje dosyası Prettier kontrolünden geçti.
- `npm.cmd run build`: Vite ve Sites derlemesi geçti.
- `npm.cmd test`: 101/101 birim testi ve 4/4 site testi geçti.
- `npm.cmd run audit:security`: bilinen güvenlik açığı yok.

## Görsel kabul

Geniş, dar ve mobil ekranlarda başlık/eylem, gezinme, özet, uzun etiket/tutar, odak, hata ve taslak durumları tarayıcı testleriyle doğrulanacak. Fiziksel cihaz testi yapılmadı; WebKit emülasyonu fiziksel iPhone testi değildir.

## Yayın durumu

Windows/Linux CI, paket/ZIP ve GitHub Release doğrulaması henüz tamamlanmadı.

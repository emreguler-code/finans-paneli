# Finans 1.37.0

1 Ocak 2027 · Görsel kullanılabilirlik · Şema 13 korunur.

## Kapsam

- `src/styles/layout-tokens.css`: tam sidebar 200 px; içerik alanı daha geniş.
- `src/styles/app-shell.css` ve `src/styles/density.css`: ortak kabuk boşlukları, seçili menü vurgusu, başlık ve özet yoğunluğu; mobil işlem rozetinde tek satır kuralı.
- `src/App.jsx`: Genel bakış başlığında görünür **İşlem ekle** eylemi; özet için erişilebilir etiket.
- `tests/forms134-browser.cjs`: sentetik gelecek dönem tarihi gerçek İstanbul gününe göre üretilir.
- `docs/TASARIM-SOZLESMESI.md`: 1.37 görsel kullanılabilirlik sözleşmesi.
- `package.json` / `package-lock.json`: sürüm 1.37.0.

## Korunan davranış

Rota, mevcut işlevler, finansal anlamlar, izinler, API sözleşmesi, veri güvenliği ve taslak koruması değişmedi. Sayfaya özel `releaseNNN.css` yaması eklenmedi. Gerçek config, veri, oturum, şifre veya yedek paketlenmedi; canlı hosting dağıtımı yapılmadı.

## Yayın durumu

Yerel lint, format, build, 101 birim testi, 4 site testi ve güvenlik denetimi geçti. CI run 53157468384 Windows Firefox/Chromium ve Linux Chromium/WebKit kabulü, API/migrasyon/yedek, paketlenmiş hosting kurulum, ZIP checksum ve depodaki hosting ZIP byte eşliği ile GitHub Release publish adımları geçti. Kaynak/tag `5ac5832`; [v1.37.0 Release](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.37.0) yayımlandı. Dört Release varlığı indirildi; depo ile byte eşliği ve checksum doğrulandı. Fiziksel cihaz testi yapılmadı; canlı hosting dağıtımı yapılmadı.

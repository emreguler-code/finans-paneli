# 1.35.0 doğrulama ve yayın kaydı

4 Aralık 2026. Durum: Windows/Linux kabulü ve yayın tamamlandı. Yayımlanan dört varlık indirilerek checksum ve yerel/depo paketiyle byte eşliği doğrulandı.

## Yerel doğrulama

- Node 26.13.1/npm 12.2.2: lint, tüm proje formatı, Vite derlemesi, 101 birim ve 4 worker testi geçti.
- Güvenlik denetimi geçti.
- Chromium finansal form kabulü: 159 kontrol geçti. Yeni kontroller: 32 px civarı görünen ikonun 44 px gerçek hedefi ve kenar tıklaması; mobil başlık/tarih bandı; 320/390 hareket rozetleri; mobil bilgi paneli menü/kapatma/blur; 44 px disclosure hedefi. Kayıt/başarı/hata, taslak, klavye, kart sekme kaydırması ve finansal ayrımların mevcut kontrolleri korundu.
- Genel Chromium tarayıcı kabulü ve sentetik demo/rapor mutabakatı geçti. İlk demo mutabakatı 715 kontrol / 624 kayıt; finansal paket kurulum koşusunda 240 API kontrolü geçti.
- Impeccable 32 görünüm taramasında düşük kontrast 42 sonuçtan 0'a indi; Inter, optik son satır ve benzeri genel stil önerileri hata sayılmadı. Bu veri tam erişilebilirlik sertifikası değildir.
- Dokunma hedefleri ve uyarı tutarı için bağımsız kod incelemesinde bulunan iki nokta düzeltildi: diğer dokunmatik kompakt kontroller 44 px kalır; yalnız bilinen sondaki tutar işaretiyle taşınır, açıklama içindeki rakamlar ve cümleler korunur. Uyarı gösterimi için yeni regresyon birim testi vardır.

Yerel ortamda Chromium mevcut. Varsayılan çok motorlu başlangıç/paket denemeleri eksik WebKit binary'si nedeniyle tamamlanamadı; Chromium'a sınırlı tekrar başlangıç ve paket kurulumu geçti; Windows/Linux çok motorlu CI sonuçları aşağıda kaydedilmiştir; uzak kabulde gerekli motorlar kurularak bütün kontroller geçti. Yerel Python 3.12.14; CI proje sabiti Python 3.15.2 kullanır. Fiziksel iPad/telefon testi yapılmadı.

## Görsel kanıt

Kanıtlar docs/evidence/1.35.0 altında; mobil hareket, araç, form, son işlemler, geniş aylık dağılım ve yerel kontrol JSON'ları. Geniş/dar/mobilde okunurluk, hizalar ve açık/kapalı durumlar incelendi; emülasyon fiziksel cihaz testi sayılmaz.

## Windows/Linux kabulü

[CI çalışması](https://github.com/emreguler-code/finans-paneli/actions/runs/47323411155) başarılı. Kaynak/tag: `2af9c3654dc40647b083d572893c9f3e0ec0f26a`, `v1.35.0`.

- Windows Firefox 156 ve Chromium 159 form kontrolü; iki motorda başlangıç/boş önbellek kabulü geçti.
- Linux Chromium 159, WebKit 156, Firefox 156 form kontrolü; üç motorda başlangıç/boş önbellek kabulü geçti.
- Linux lint/format/derleme, 101 birim/4 worker, güvenlik ve PHP sözdizimi geçti.
- API 240, migrasyon 34, yedekleme, genel tarayıcı, mobil çok motorlu kabul, demo mutabakatı (715 kontrol/624 kayıt), paket kurulumu ve arşiv/depo eşliği geçti.
- Ham motor listeleri ve yayın adımları `docs/evidence/1.35.0` altında saklanır. Windows/Linux otomasyonu fiziksel iPad/telefon doğrulaması değildir.

## Paket ve yayın

Şema 13. Hosting ZIP releases/1.35.0 altında ve kendi SHA-256 dosyasıyla hazır. Gerçek config/oturum/veri/yedek içermez. CI üretilen hosting paketini depodakiyle byte eşliğiyle doğruladı. [GitHub Release](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.35.0) yayımlandı; tam ZIP, hosting ZIP ve iki checksum dosyası tekrar indirilerek yerel paketlerle birebir karşılaştırıldı.

Hosting ZIP: 1.582.468 byte; SHA-256 `39e2ebabb04dfc45e44f83c5ae336db2f1ec4ceb700c3e864ff9bff6eba1264e`. Makinece okunur yayın kaydı `docs/evidence/1.35.0/publication.json`. Hosting yüklemesi kullanıcıdadır.

Aynı sentetik veriyle geometri: Son 5 işlem telefon kartı 518→440 px, dolu aylık özet tablette 659,2→476,2 px. Bu ölçüler tek başına kalite kanıtı sayılmadı; görüntülerde metin/tutar/grafik açıklamaları ayrıca incelendi.

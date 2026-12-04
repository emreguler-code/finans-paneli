# 1.35.0 doğrulama ve yayın kaydı

4 Aralık 2026. Durum: yerel kabul tamamlanıyor; Windows/Linux yayın iş akışı henüz tamamlanmış değil. Yayımlanmış sürüm diye sunulmaz.

## Yerel doğrulama

- Node 26.13.1/npm 12.2.2: lint, tüm proje formatı, Vite derlemesi, 101 birim ve 4 worker testi geçti.
- Güvenlik denetimi geçti.
- Chromium finansal form kabulü: 159 kontrol geçti. Yeni kontroller: 32 px civarı görünen ikonun 44 px gerçek hedefi ve kenar tıklaması; mobil başlık/tarih bandı; 320/390 hareket rozetleri; mobil bilgi paneli menü/kapatma/blur; 44 px disclosure hedefi. Kayıt/başarı/hata, taslak, klavye, kart sekme kaydırması ve finansal ayrımların mevcut kontrolleri korundu.
- Genel Chromium tarayıcı kabulü ve sentetik demo/rapor mutabakatı geçti. İlk demo mutabakatı 715 kontrol / 624 kayıt; finansal paket kurulum koşusunda 240 API kontrolü geçti.
- Impeccable 32 görünüm taramasında düşük kontrast 42 sonuçtan 0'a indi; Inter, optik son satır ve benzeri genel stil önerileri hata sayılmadı. Bu veri tam erişilebilirlik sertifikası değildir.
- Dokunma hedefleri ve uyarı tutarı için bağımsız kod incelemesinde bulunan iki nokta düzeltildi: diğer dokunmatik kompakt kontroller 44 px kalır; yalnız bilinen sondaki tutar işaretiyle taşınır, açıklama içindeki rakamlar ve cümleler korunur. Uyarı gösterimi için yeni regresyon birim testi vardır.

Yerel ortamda Chromium mevcut. Varsayılan çok motorlu başlangıç/paket denemeleri eksik WebKit binary'si nedeniyle tamamlanamadı; Chromium'a sınırlı tekrar ve Windows/Linux çok motorlu CI sonuçları ayrı kaydedilir. Yerel Python 3.12.14; CI proje sabiti Python 3.15.2 kullanır. Fiziksel iPad/telefon testi yapılmadı.

## Görsel kanıt

Kanıtlar docs/evidence/1.35.0 altında; mobil hareket, araç, form, son işlemler, geniş aylık dağılım ve yerel kontrol JSON'ları. Geniş/dar/mobilde okunurluk, hizalar ve açık/kapalı durumlar incelendi; emülasyon fiziksel cihaz testi sayılmaz.

## Paket ve yayın

Şema 13. Hosting ZIP releases/1.35.0 altında ve kendi SHA-256 dosyasıyla hazır. Gerçek config/oturum/veri/yedek içermez. CI kaynak ve depo paketini byte eşliğiyle doğrulayacak. GitHub Release, kaynak/tag/CI bağlantısı ve indirilen varlıkların doğrulaması tamamlandıktan sonra buraya kaydedilecek. Hosting yüklemesi kullanıcıdadır.

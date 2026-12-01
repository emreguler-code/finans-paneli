# 1.33.0 doğrulama kaydı

Yayın hazırlığı: son yayımlanmış sürüm 1.32.1. 1.33.0 için kaynak, hosting ZIP ve GitHub Windows/Linux kabulü tamamlandığında yayın kaydı bu belgeye eklenecektir.

Yerel izole finansal API 234 kontrol, migrasyon 34 kontrol ve yedekleme 80 kontrol geçti. Yeni kontroller ödenmeyen personel hakedişi, zorunlu tahsilat hesabı, avans çıkışı, bağımsız taksit sayıları, tam kuruş toplamları, ileri tarihli cari etkisi, gerçek ödeme onayı, yinelenen istek, kontrollü alt kayıt ve seri iptal/geri açma davranışlarını doğrular. Kart taksitleri toplam borcu bir kez artırır. Şema 11/12 yedekleri eski kolon şekilleriyle kabul edilir; güncel şema 13 korunur.

Görsel kabul tests/forms133-browser.cjs içindedir; önceki forms132 testi tarihçe olarak tutulur. Başlangıç önbellek regresyonu korunur. Yeni kaydın yüklenmesi/açık kalması, hata taslağı, personelin iki seçeneği, ayrı önizleme yüzeyi ve kompakt profilin geniş/dar yerleşimi kontrol edilir. Ekran görüntüleri sentetik veri içerir; gerçek kullanıcı kaydı kullanılmaz.

Fiziksel iPad/telefon testi yapılmadı. Otomasyon, iOS'un gerçekten hangi klavyeyi göstereceğinin veya Safari'nin cihaz üzerindeki native hareketlerinin kanıtı değildir. Hosting kurulumu yapılmadı.

Yerel npm test: lint, tüm desteklenen dosyalarda biçim kontrolü, üretim derlemesi, 99 birim ve 4 worker kontrolü başarılı; güvenlik denetimi temiz. Chromium ortak form kabulü 117 kontrol geçti; dokunmatik CDP denemesi geri/tek yenileme/taslak korumasını doğruladı. Kartın üç sekmesinde görünür çubuk konumu korundu. Geniş tarayıcı ve kapsamlı demo mutabakatı geçti. Fiziksel cihaz testi yapılmadı. Yerelde Firefox çalıştırıcısı profil dizinini açamadı, WebKit sistem kitaplıkları eksikti; bu motorların kabulü ayrı GitHub Linux/Windows ortamlarında zorunlu yayın kapısıdır.

Gerçek hosting ZIP kurulumu, 34 migrasyon ve 234 API kabulüyle geçti; önceki 1.25 paketinin üstüne güncelleme, config ve yönetici koruması, sürümlü başlangıç kaynakları ve demo yenileme mükerrerlik kontrolleri başarılı. Paket gerçek veri/yedek içermez.

Ödeme onayı gerekçesi karakter karakter yazılarak odak ve metin korunması kontrol edildi; açılır pencere kapanış callback değişimi odağı yeniden başlatmaz.

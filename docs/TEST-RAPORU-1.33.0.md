# 1.33.0 doğrulama kaydı

Yayımlandı: [Release v1.33.0](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.33.0). [Windows/Linux CI 46659512741](https://github.com/emreguler-code/finans-paneli/actions/runs/46659512741) başarılı. Kaynak/tag 632460cfa7dd3c1375e50dd8d2904d9a1a10dc11. Dört yayın varlığı indirilerek yerel paket ve depodaki hosting ZIP ile byte/checksum eşliği doğrulandı.

Yerel izole finansal API 234 kontrol, migrasyon 34 kontrol ve yedekleme 80 kontrol geçti. Yeni kontroller ödenmeyen personel hakedişi, zorunlu tahsilat hesabı, avans çıkışı, bağımsız taksit sayıları, tam kuruş toplamları, ileri tarihli cari etkisi, gerçek ödeme onayı, yinelenen istek, kontrollü alt kayıt ve seri iptal/geri açma davranışlarını doğrular. Kart taksitleri toplam borcu bir kez artırır. Şema 11/12 yedekleri eski kolon şekilleriyle kabul edilir; güncel şema 13 korunur.

Görsel kabul tests/forms133-browser.cjs içindedir; önceki forms132 testi tarihçe olarak tutulur. Başlangıç önbellek regresyonu korunur. Yeni kaydın yüklenmesi/açık kalması, hata taslağı, personelin iki seçeneği, ayrı önizleme yüzeyi ve kompakt profilin geniş/dar yerleşimi kontrol edilir. Ekran görüntüleri sentetik veri içerir; gerçek kullanıcı kaydı kullanılmaz.

Fiziksel iPad/telefon testi yapılmadı. Otomasyon, iOS'un gerçekten hangi klavyeyi göstereceğinin veya Safari'nin cihaz üzerindeki native hareketlerinin kanıtı değildir. Hosting kurulumu yapılmadı.

Yerel npm test: lint, tüm desteklenen dosyalarda biçim kontrolü, üretim derlemesi, 99 birim ve 4 worker kontrolü başarılı; güvenlik denetimi temiz. Chromium ortak form kabulü 117 kontrol geçti; dokunmatik CDP denemesi geri/tek yenileme/taslak korumasını doğruladı. Kartın üç sekmesinde görünür çubuk konumu korundu. Geniş tarayıcı ve kapsamlı demo mutabakatı geçti. Fiziksel cihaz testi yapılmadı. Yerelde Firefox çalıştırıcısı profil dizinini açamadı, WebKit sistem kitaplıkları eksikti; bu motorların kabulü ayrı GitHub Linux/Windows ortamlarında zorunlu yayın kapısıdır.

Gerçek hosting ZIP kurulumu, 34 migrasyon ve 234 API kabulüyle geçti; önceki 1.25 paketinin üstüne güncelleme, config ve yönetici koruması, sürümlü başlangıç kaynakları ve demo yenileme mükerrerlik kontrolleri başarılı. Paket gerçek veri/yedek içermez.

Ödeme onayı gerekçesi karakter karakter yazılarak odak ve metin korunması kontrol edildi; açılır pencere kapanış callback değişimi odağı yeniden başlatmaz.

Nihai CI: Windows Firefox 114/Chromium 117 ve Linux Chromium 117/WebKit 114/Firefox 114 arayüz kontrolü geçti. 99 birim, 4 worker, 234 API, 34 migrasyon ve 80 yedek kontrolü başarılı. Geniş ekran, üç motorlu mobil, demo/rapor mutabakatı ve ZIP kurulum kapıları geçti. Boş eski önbellek regresyonu beş ortamda, gerçek ZIP üzerinde ayrıca Linux'un üç motorunda geçti. İndirilen dört varlık, depodaki hosting ZIP, source/tag ve CI eşliği [publication.json](evidence/1.33.0/publication.json) içinde kayıtlıdır. Hosting yüklemesi ve fiziksel cihaz testi yapılmadı.

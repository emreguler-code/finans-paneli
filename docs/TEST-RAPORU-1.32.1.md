# 1.32.1 doğrulama kaydı

Yayımlandı: Windows/Linux CI 46621838978 başarılı; kaynak/tag e689a72ec8c8ac1feab118354419db2695c91a97. Dört varlık indirilip yerel paket ve depodaki hosting ZIP ile byte/checksum eşliği doğrulandı.

Yeni tests/startup-cache-browser.cjs, gerçek derlenmiş kaynakları /finans/ altında sentetik oturum API'siyle sunar. Sorgusuz JS/CSS 200 ve boş gövde olarak bırakılır; kontrol sayfası başlangıç hatasını üretir ve API'ye gitmez. Aynı sunucuda sürümlü kaynaklar giriş ekranını açar, CSS kuralları yüklenir, masaüstü/mobil eylemler görünür, çalışma hatası oluşmaz. Kaynak URL'leri sürümü içerir ve disk dosyaları doludur.

Paket güncelleme testi URL sorgusunu fiziksel dosya yolundan ayırarak kontrol eder ve tüm başlangıç JS/CSS referanslarında sürümün bulunduğunu doğrular. Paket kurulumu ayrıca yeni tarayıcı testini ZIP'ten çıkarılmış gerçek dosyalarda çalıştırır. Mevcut 90 kontrol ve finansal/kurulum yayın kapıları korunur.

Hosting incelemesi veya kurulumu yapılmaz. Fiziksel cihaz testi yapılmadı.

Yerel sonuçlar: npm test (ESLint/Stylelint, tüm desteklenen dosyalarda Prettier, üretim derlemesi, 98 birim ve 4 worker) başarılı; güvenlik denetimi temiz. Chromium başlangıç önbellek kabulü hem dist/client hem gerçek ZIP (.qa/2f9a0ccf41cd/web) üzerinde geçti. ZIP kurulumu 34 migrasyon, 207 API kontrolü ve mevcut yönetici/config koruma kabulüyle tamamlandı.

Nihai CI: Windows Firefox/Chromium ve Linux Chromium/WebKit/Firefox ortak form kabulü 90'ar kontrol geçti. Yeni başlangıç önbellek kabulü bu beş ortamda, ayrıca ZIP içeriğinde Linux'un üç motorunda geçti. 207 API, 34 migrasyon, yedekleme, geniş tarayıcı/mobil, demo ve paket kurulum kabulü başarılı. Kaynak/CI/tag/checksum kaydı evidence/1.32.1/publication.json içindedir. Hosting kurulumu yapılmadı.

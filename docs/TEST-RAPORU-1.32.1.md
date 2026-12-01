# 1.32.1 doğrulama kaydı

Yayın adayı. Yayın ancak Windows/Linux kabulü ve indirilen varlık eşliği sonrasında tamamlanmış sayılır.

Yeni tests/startup-cache-browser.cjs, gerçek derlenmiş kaynakları /finans/ altında sentetik oturum API'siyle sunar. Sorgusuz JS/CSS 200 ve boş gövde olarak bırakılır; kontrol sayfası başlangıç hatasını üretir ve API'ye gitmez. Aynı sunucuda sürümlü kaynaklar giriş ekranını açar, CSS kuralları yüklenir, masaüstü/mobil eylemler görünür, çalışma hatası oluşmaz. Kaynak URL'leri sürümü içerir ve disk dosyaları doludur.

Paket güncelleme testi URL sorgusunu fiziksel dosya yolundan ayırarak kontrol eder ve tüm başlangıç JS/CSS referanslarında sürümün bulunduğunu doğrular. Paket kurulumu ayrıca yeni tarayıcı testini ZIP'ten çıkarılmış gerçek dosyalarda çalıştırır. Mevcut 90 kontrol ve finansal/kurulum yayın kapıları korunur.

Hosting incelemesi veya kurulumu yapılmaz. Fiziksel cihaz testi yapılmadı.

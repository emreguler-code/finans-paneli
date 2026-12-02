# Finans 1.34.0

2 Aralık 2026. Kullanıcının birikmiş notları ve kaynak temelli kompakt tasarım formülünü uygulama/yayın talimatıyla hazırlanır. Aktif kararlar TASARIM-SOZLESMESI.md içinde 1.34 olarak güncellendi; araştırma ve bilimsel/standart kaynak ayrımı KOMPAKT-TASARIM-ANALIZI-2026-12-02.md içindedir.

Ortak 4 px ölçü tabanı, 4/8/16 px ilişki boşlukları ve 12/16 px panel dolgusu kullanılır. Masaüstü seçenek/ikon 32, ana eylem 36, giriş 40 px; dokunmatik hedef en az 44 px. Başlık/etiket/değer çevresindeki biriken boşluklar, menü ve boş durum dolguları sadeleşti. Rakamlar veya yazılar genel zoom ile küçültülmedi. Uzun içerik doğal büyür; bu ölçülerin bilimsel olarak tek optimum olduğu iddia edilmez.

Yeni işlem ve düzenlemede kontrol/etiket yükseklikleri eşitlendi. Normal seçenekler arasında kutu/listenin konumu sabit kalır; değişen koşullar 180 ms solmayla gösterilir. Ayrıntı oku kaynak grubunun alt ortasındadır. Tablet genişliğinde etki/eylem sağda, gerçek dar telefonda alttadır. Dar hareket listesi tarih/saat, işlem-etiket/açıklama, ekleyen ve tutar/bakiye gruplarını gösterir; telefon doğal sarılır. Gerçek bakiye olmayan kart/karma bağlama bakiye eklenmez.

Tek durum yüzeyi: sarı Önizleme, gerçek istek sırasında Kaydediliyor…, eksik zorunlu alan için kırmızı Gerekli alanlar ve diğer hata için gerçek açıklama. Başarılı API yanıtından sonra yeşil Kaydedildi kısa gösterilir; 450 ms geri bildirim ve 160 ms geçiş sonrası form yeni requestId ile temiz, açık ve yeni girişe hazır kalır. Kayıt/geri bildirim sırasında ikinci gönderim engellenir; hata taslağı korur. Kaydetme başarısı yalnız animasyonla taklit edilmez. Reduced-motion ve timer temizliği desteklenir. Düzenleme başarıda mevcut kapanma davranışını korur.

POS Cihazı checkbox listesi yerine çoklu etiket combobox'ıdır. Önceki cari seçimleri önerilir; yeni ad Yeni ekle ile taslağa alınır ve cari kaydıyla saklanır. Bilinen banka/program kodları, logolar ve kampanya eşlemeleri korunur; özel adlar custom: önekli metadata olarak saklanır, banka hesabı/kart/program oluşturmaz. Türkçe harf/boşluk farklılıklarıyla yinelenme önlenir. POS üstte, ziyaret günleri altındadır. Kullanıcı satırlarında boş düzenleme hostu alan kaplamaz, bilgi grubu esner ve düzenleme düğmesi sağda kalır.

Şema 13 korunur; 1.33 kurulumunda ek veritabanı geçişi gerekmez. Eski kurulumlar update.php ile şema 13'e geçer. Config, gerçek veri ve özel yedek paketlenmez. Hosting kurulumu kullanıcı tarafından yapılır. Fiziksel cihaz testi yapılmadı; otomasyon fiziksel iPad/telefon testi olarak sunulmaz.

Yayın durumu ve kabul kanıtı TEST-RAPORU-1.34.0.md içinde izlenir.

Yayın tamamlandı: [GitHub Release](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.34.0), [CI](https://github.com/emreguler-code/finans-paneli/actions/runs/46861683042). Hosting ZIP depoda ve Release varlıklarında aynı dosyadır; dört varlık indirilerek doğrulandı.

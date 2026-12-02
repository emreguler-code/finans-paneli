# 1.34.0 tasarım ve yoğunluk kabulü

Referanslar kullanıcının gerçek ekran görüntüleri, tablet çizimleri ve 2 Aralık 2026 kaynak temelli ortak ölçü analizidir. Görüşmede onaylanan kompakt yön mevcut Sade Netlik kimliği ve Inter/Lucide ile uygulandı. Bu çalışma piksel eşliği veya bilimsel olarak optimum kullanım hızı iddiası değildir.

Ortak tokenlar, bileşen rolleri ve density.css katmanı kart/başlık/menü/form yoğunluğunu yönetir; sürüme özel CSS dosyası yoktur. Masaüstü 32/36/40 px rol ölçüleri ve dokunmatikte 44 px hedef birlikte kontrol edilir. Satış/ödeme geçişindeki native giriş ve düğme tabanlı seçim yüksekliği farkı giderildi. Aynı bağlamda 1 CSS px tolerans, eylem alt hattı ve liste konumu kabulü vardır. Opacity geçişleri geometriyi değiştirmez, reduced-motion desteklenir.

Durum alanı sarı Önizleme, hata kırmızı ve başarı yeşildir. API onayı sonrası Kaydedildi görülür, ardından temiz form açık kalır. Eksik zorunlu alanlar işaretlenir; hatalı istek taslağı korur. POS taslak etiketi, iptal koruması ve üstte POS/altta günler düzeni test edilir. Kullanıcı satırının boş hostu gizlidir; bilgi genişliği ve sağ eylem kontrol edilir. Tablet formunda etki sağda; dar hareket listesinde kişi ve gerçek satır bakiyesi görünürdür.

1.33.0 kaynak/tag 632460c ve 1.34 yerel üretim derlemesi ayrı yerel sunucularda aynı fixture, viewport ve giriş türüyle karşılaştırıldı. Masaüstü 1440 px, dokunmatik tablet 960 px ve telefon 390 px için önce/sonra ekranları ile geometriler evidence/1.34.0/comparison.json içinde saklanır. Dekoratif 1 px panel kenarları iç 4 px ölçü ızgarasının dışında sayılır.

Fiziksel iPad/telefon testi yapılmadı. Simüle touch, visualViewport ve Chromium CDP fiziksel cihazın birebir kanıtı değildir. Kaynak/CI/yayın kanıtı TEST-RAPORU-1.34.0.md ve evidence/1.34.0/publication.json içinde tamamlanır. Canlı hosting incelenmedi veya yüklenmedi.

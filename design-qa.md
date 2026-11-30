# Design QA — 1.31.0

## Hedef ve karşılaştırma

Seçili takvim: /workspace/generated_images/exec-dd6f4438-2111-4291-ae5d-ae6e5f30da10.png (1522 × 1033). Standart Dialog stil referansı: exec-02397897-88eb-48b5-bb25-c8ddea490b96.png (1312 × 1199). Kompakt AlertDialog: exec-0403b44d-3575-4c6a-bccf-d7bba21bee8f.png (1312 × 1199). Kullanıcının ilk takvim seçimi ve üç dialog örneğine verdiği geçici onay uygulanır; yeni bir ihracat akışı eklenmez.

Derlenmiş uygulama Chromium ekranları docs/evidence/1.31.0 içindedir. Masaüstü 1440 × 1000, mobil 390 × 844 CSS px, deviceScaleFactor 1. Sentetik veri kullanılır. Tam ekranlar radix-calendar.png, radix-dialog-desktop.png, mobile-discard-alert.png ve mobile-keyboard-sequence.png olarak incelendi. Gerçek video kareleri commit edilmedi.

Birlikte açılan odak karşılaştırmaları calendar-comparison.jpg, alert-comparison.jpg, dialog-comparison.jpg. Kaynak görseldeki ilgili bileşen kırpıldı; ilk iki kaynak en fazla 520 × 650 boyutuna oransal küçültüldü, uygulama bileşeni CSS piksel ölçeğinde gösterildi. Bunlar piksel eşitliği iddiası taşımaz: kaynak konsept daha büyük ölçekte ve farklı örnek ay/veriyle hazırlanmıştır. Dialog karşılaştırması aynı görev değildir; yalnız ortak yüzey/başlık/eylem düzeni değerlendirilir. Uygulama kendi güvenlik metinlerini korur. Mobil onayda düğmeler dar ekranda üst üste gelir.

## Bulgu ve düzeltme geçmişi

- P2: ilk derlemede takvim zaman alanı dikey çok yer kapladığından Uygula düğmesi ekran sınırında kısmen gizleniyordu. Saat etiketi ve giriş aynı satıra alındı, yardım altına taşındı ve alt eylemler sticky yapıldı. Son radix-calendar.png içinde Bugün/Uygula görünür.
- P2: ilk onayda uyarı ikonunun renk tokenı tanımsızdı; status-warning kullanıldı, veri kaybı düğmesinin çerçevesi status-negative oldu. Son mobile-discard-alert.png bu durumu gösterir.
- İşlevsel kabul: takvim toggle/Escape/odak dönüşü; normal Dialog temiz kapatma ve kirli taslağı koruma; AlertDialog güvenli başlangıç odağı ve geri dönüş. Mobil visualViewport resize+pan dizisinde hem açıklama hem tutar alanı görünür sınır içinde kalır, kabuk boyu ve değerler korunur. Konsol çalışma hatası yok.

## Zorunlu yüzeyler

- Font: mevcut yerel Inter, 16 px bölüm başlığı; mobil giriş en az 16 px. Kaynak konseptteki büyütülmüş yazılar ürünün mevcut ölçeğine uyarlanır.
- Geometri: 44 px eylemler, 8/12/14 px mevcut köşeler, tek başlık ve sade iki sütunlu saat satırı. Ekran sınırına çarpan popover kayabilir; sayfayı genişletmez.
- Renk: sözleşme beyaz/porselen/turkuaz; modal karartma var, blur yok. Uyarı ve veri kaybı semantiği ayrı.
- Görseller: bu bileşenler raster varlık gerektirmez; mevcut Lucide ikonları kullanıldı. Finans logosu/marka varlıkları değiştirilmedi.
- İçerik: kısa Türkçe başlıklar, veri kaybı açıklaması, anlamlı düğme etiketleri. Takvimde ay/yıl doğrudan seçimi ve sistem saati açıklaması korundu.

Ek WebKit kabulünde de 105 kontrol geçti; webkit-mobile-keyboard-sequence.png ve webkit-mobile-discard-alert.png çalışan ikinci motorun görüntüleridir.

Fiziksel cihaz klavye testi yapılmadı; browser/visualViewport simülasyonu bunun yerine sayılmaz. CI motor/Windows kabulü ayrı yayın kapısıdır. Görsel karşılaştırmada açık P0/P1/P2 kalmadı. Mobil kaynak tasarım bulunmadığından dar görünüm sözleşme ve işlevsel kabul üzerinden değerlendirildi.

final result: passed

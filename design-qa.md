# Design QA — 1.32.1

Bu sürüm yalnız başlangıç kaynak URL'lerine sürüm sorgusu ekler; 1.32 işlem arayüzü korunur. Görsel/akış kararı değişmedi. Önceki ortak form kanıtları docs/evidence/1.32.0 içindedir.

Gerçek üretim derlemesi /finans/ altında, sorgusuz JS/CSS adresleri bilerek 200/boş bırakılarak test edildi. Kontrol eski davranışta hata ekranına ulaştı, sürümlü sayfa gerçek giriş ekranına ulaştı ve CSS yüklendi. Chromium masaüstü 1440 × 1000 ve mobil 390 × 844 görüntüleri docs/evidence/1.32.1 içindedir; sentetik oturum, kullanıcı verisi yok.

Mobil giriş alanları, Giriş yap düğmesi ve yerel tipografi okunabilir; yatay taşma veya eksik stil görülmedi. Yerel yeni başlangıç kabulü geçti. Nihai Windows/Linux ve ZIP kabulü yayın kapısıdır; publication.json son durumu kaydeder. Fiziksel cihaz testi yapılmadı.

final result: passed — Windows/Linux kabulü ve paket içinden üç motor başlangıç testi geçti; indirilen varlık eşliği doğrulandı.

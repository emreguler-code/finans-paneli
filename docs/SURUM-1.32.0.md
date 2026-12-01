# Finans 1.32.0

1 Aralık 2026 — Gerçek tarih ve ortak işlem düzeni.

Demo kurulumunun 13 Ekim tarihini uygulamanın bugünü olarak kullanması kaldırıldı. Demo modu/veriler korunur; API Türkiye gününü kullanır. Başlık, yeni işlem, göreli tarihler ve takvim sınırları gerçek günle çalışır. Eski kayıtların tarihleri değiştirilmez.

Cari/hesap/kart detaylarında ve Tahsilat ve Ödeme'de yeni işlem formu başlangıçta açık; araçta İşlemler görünümünde açıktır. Varsayılan işlem türe uygundur: Alış, Satış, Borç ekle, Harcama, Ödeme, Bakım. Düzenleme mevcut türü korur. Üç açık ana grup, gerekçeli dört grup ve son satıra hizalı sağ alt eylemler ortak geometriyi kullanır. Ödeme anahtarı kaldırılır; kaynak seçilmezse alış/satış açık hesap, seçilirse tam/kısmi/fazla ödeme mevcut kurallarla işlenir. Ayrıntılar minimal okla açılır. Mobilde okunabilir yeniden akış ve 16 px girişler korunur.

Tahsilat ve Ödeme merkezinde tek tutar ve zorunlu kaynak kullanılır; cari seçimi işlemi satış/alışa çeviremez. Banka/kasa giriş/çıkış/net özeti, kart borcundan ve iç transferden ayrılır.

Hareket listeleri Tarih / İşlem / Açıklama / Etiket / Ekleyen / Tutar / Bakiye sırasını paylaşır. Tek hesap bakiyesi tam kronolojiden, filtre/sıralamadan bağımsız üretilir. Kart/karma/araç bağlamında sahte bakiye eklenmez. Araç modelinde olmayan etiket/ekleyen üretilmez. Hesap/kart tarih sırası yeniden eskiye, kart gelecek dönem yaklaşandan ileriye; envanterler ad/plaka A–Z. Kullanıcı tercihleri korunur. CSV/PDF sütunları ve hesap rapor bakiyesi aynı veri anlamlarını izler.

Araç işlemlerinin düzenlemesi üst forma taşındı; ödeme bağlantıları ve tahmini tutar ayrımı korunur. Araç listesi, detay, kayıt türü, bakım/poliçe alanları ve aktiflik yönetimi erişilebilir kalır.

Şema 12 ve finansal işlem kodları değişmedi. Banka/kart/araç hareketleri ikinci kez yaratılmaz. Hosting bağlantısı, kurulum ve canlı veri müdahalesi yapılmaz. Fiziksel telefon testi yapılmadı.

Yayın doğrulandı: [GitHub Release v1.32.0](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.32.0). Windows/Linux kabulü başarılı; dört indirilen varlık ve depodaki hosting ZIP eşliği doğrulandı. Kaynak/CI/checksum kaydı evidence/1.32.0/publication.json içindedir.

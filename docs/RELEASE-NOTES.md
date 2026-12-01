Finans 1.33.0 — Kompakt formlar ve bağımsız taksit planları.

- shadcn/ui + Tailwind ortak kontrolleri; kompakt cari profilinde POS ve ziyaret günleri, tutarlı alan ve eylem hizaları.
- Yeni kayıt yüklenme göstergesiyle kaydedilir; başarıda form temizlenerek açık kalır, hatada taslak korunur. Etki özetinde yalnız cari etki ve sonuç bakiye; önizleme bilgisi ayrı yüzeydedir.
- Personelde Borç Ekle / Alacak Ekle. Avans borç altında; ödenmeyen maaş, prim ve şirket adına harcama için zorunlu kasa hareketi yok. Tahsilatta hesap zorunludur.
- Cari taksitleri ve işletme ödeme planı birbirinden bağımsızdır. İleri tarihli cari tutarları günü geldiğinde bakiyeye katılır; cron gerekmez. Kasa/banka planı gerçek ödeme onayıyla işler, kart taksitleri ayrı ekstre dönemlerine dağılır.
- Mobil para girişine sayısal klavye ipucu, klavye kapanış payı temizliği, korumalı dokunmatik geri/yenileme hareketleri. Sekmelerde hizayı koruyan kısa geçiş efekti.
- Hesap listesi ve kart hareketleri sadeleştirildi; önceki başlangıç önbellek düzeltmesi korundu.

Hostinge hazır paket finans-paneli-1.33.0-hosting.zip dosyasıdır. Mevcut api/config.php ve özel veri/yedek dosyalarını koruyarak ZIP içeriğinin tamamını yükleyin. Ardından yöneticiyle update.php üzerinden **şema 13** güncellemesini uygulayın. Demo yenileme seçeneğini kullanmayın. İlk açılışta /finans/?v=1.33.0 kullanılabilir.

Fiziksel iPad/telefon testi yapılmadı; gerçek cihaz klavyesi ve Safari hareket davranışı ayrıca kontrol edilmelidir. Hosting kurulumu kullanıcı tarafından yapılır.

# Finans 1.33.0

1 Aralık 2026. Kullanıcının birikmiş notlarla birlikte uygulama ve GitHub yayını talimatı kapsamındadır. Avansın Borç Ekle altında olması ve ödenmişse kaynaktan çıkması ayrıca açıkça onaylanmıştır.

Seçilen son shadcn/ui + Tailwind görsel yönü mevcut Sade Netlik kimliğiyle ortak bileşenlere uyarlandı. Button/Input/Alert/Checkbox/Accordion kaynakları resmi shadcn registry yaklaşımından projeye ait JSX olarak uyarlanır; Radix altyapısı ve gerçek Tailwind derleyicisi kullanılır. Lisans pakettedir. Cari profilinde temel alanlar, POS/ziyaret günleri ve isteğe bağlı gruplar kompakt hale geldi; ortak işlem formlarının gereksiz asgari yüksekliği kaldırıldı. Güncel kurallar yalnız TASARIM-SOZLESMESI.md içindedir.

Yeni finansal ve araç kaydı kaydedilirken yüklenme durumu gösterilir; başarıda temiz form açık kalır, hata taslağı kaybetmez. Düzenleme başarıda kapanır. Etki alanında cari etki ve sonuç bakiye vardır; mevcut bakiye tekrarlanmaz ve kaydedilmemiş önizleme ayrı bilgi yüzeyindedir.

Personel Borç Ekle/Alacak Ekle kullanır. Avans borçtur. Alacak sebepleri Maaş, Prim, Tahsilat, Şirket adına harcama, Diğer; Tahsilat için banka/kasa zorunlu, diğerlerinde ödeme yapılmadı seçilebilir. Personelin kendi cebinden şirket harcaması alacak oluşturur; kasa hareketi uydurulmaz. Kaynak alanı sebebi yerinden kaydırmaz.

Şema 13, fin_events.plan_json alanıyla bağımsız cari/işletme planını saklar. Cari taksitleri baştan kaydedilir, Türkiye gününe göre günü gelen tutar okuma sırasında bakiyeye katılır. Ek cron gerekmez. İşletmenin kasa/banka planı vadesi geldi diye ödenmiş olmaz; kullanıcı gerçek tarih ve gerekçeyle onaylar. Kart borcu taksit toplamı kadar bir kez oluşur; ekstre dönemleri ayrıdır. Kuruş toplamı, ay sonu, seri düzenleme, kontrollü alt kayıtlar, iptal/geri açma ve idempotency korunur. Gerçekleşmiş ödeme bulunan seri sessizce yeniden yazılamaz.

Mobil para alanları decimal inputMode kullanır; klavye kapanınca geçici viewport boşluğu temizlenir. @use-gesture/react ile korumalı dokunmatik geri ve tepede aşağı çekerek yenileme eklenir. Formlar, tablolar, native kenar ve çoklu dokunma kapsam dışında kalır; taslak koruması sürer. Sekmeler kısa opacity efektiyle görünür çubuk konumunu korur; reduced-motion desteklenir. Hesap envanteri dikey dolgusu ve kartın tekrar eden etiketleri azaltılır.

Paket ve yayın durumu [test raporunda](TEST-RAPORU-1.33.0.md) izlenir. Dosyaları yükledikten sonra yönetici update.php üzerinden şema 13'e geçmelidir. Config/veri/yedek paketlenmez. Canlı hosting incelemesi veya yüklemesi yapılmaz. Fiziksel cihaz testi yapılmadı.

Yayın tamamlandı: [GitHub Release](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.33.0), [CI](https://github.com/emreguler-code/finans-paneli/actions/runs/46659512741). Dört varlık indirilip doğrulandı; hosting ZIP depoda ve Release içinde aynıdır.

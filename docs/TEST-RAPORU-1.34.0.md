# 1.34.0 doğrulama kaydı

Yayımlandı: [Release v1.34.0](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.34.0), [Windows/Linux CI 46861683042](https://github.com/emreguler-code/finans-paneli/actions/runs/46861683042). Kaynak/tag 69629ccc8d0fc10cb69b589bf663d653340a5dd4. İndirilen dört varlık yerel paket ve depodaki hosting ZIP ile byte/checksum eşliği açısından doğrulandı.

Yerel npm test: lint/Prettier/üretim derlemesi, 100 birim ve 4 worker kontrolü geçti. İzole API 240, migrasyon 34 ve yedekleme 80 kontrolü geçti. Yeni POS testleri özel ad, Türkçe normalizasyon, bilinen kodla eşleme, yinelenme, sınır doğrulama ve finansal etkisizliği doğrular. Kapsamlı demo/rapor mutabakatı ve geniş tarayıcı kabulü başarılı. Yedek kontrolünde özel POS ve taksit verileri aynı finansal snapshot içinde doğrulanır.

Güncel tests/forms134-browser.cjs, 1.33 testini tarihçe olarak koruyup 1.34 davranışlarını sınar: normal işlem seçimi için en fazla 1 CSS px yükseklik farkı; tek sarı/kırmızı/yeşil durum yüzeyi; başarı sonrası temiz açık form; hata taslağı; POS taslak/iptal; dikey profil grupları; tablet sağ etki alanı ve görünür kişi/bakiye; kullanıcı listesinde bilgi genişliği ve boş host. Yerel Chromium ilk güncel kabulünde 125 kontrol geçti.

Aynı üretim sürümü 1.33.0 ve yeni derleme ayrı yerel sunucularda aynı sentetik fixture, viewport ve giriş türüyle karşılaştırılır. Önce/sonra sayıları ve ekran görüntüleri evidence/1.34.0 altında saklanır. Görsel boşluk kazancı, daha hızlı kullanımın deneysel kanıtı değildir.

Fiziksel iPad/telefon testi ve canlı hosting kurulumu yapılmadı. Nihai GitHub üç motorlu Linux ve iki motorlu Windows sonuçları, indirilen dört varlığın checksum/byte eşliği ve kaynak/tag kaydı yayın tamamlandığında eklenecek.

Son yerel karşılaştırma (CSS px): 1440 px masaüstünde üst kart 136→102, form 238→222, hareket listesi başlangıcı 511→429. 960 px dokunmatik tablette form 460,17→330, liste başlangıcı 733,17→537; etki alanı sağda kaldı. 390 px telefonda form 646,98→599, liste başlangıcı 899,58→842. Dokunmatik düğme ve giriş hedefleri her iki sürümde 44 px. Bunlar sentetik örnek ölçümleridir; bütün sayfalara aynı kazanç yüzdesi genellenmez.

Nihai kabul: Windows Firefox 122/Chromium 125 ve Linux Chromium 125/WebKit 122/Firefox 122 arayüz kontrolü geçti. 100 birim, 4 worker, 240 API, 34 migrasyon, 80 yedek, geniş ekran/mobil, demo/rapor ve ZIP kurulum kapıları başarılı. Başlangıç önbellek regresyonu beş ortamda, ayrıca çıkarılan gerçek ZIP üzerinde Linux'un üç motorunda geçti. Kaynak/CI/tag ve dört varlığın checksum/byte kaydı [publication.json](evidence/1.34.0/publication.json) içindedir. Canlı hosting yüklemesi veya fiziksel cihaz testi yapılmadı.

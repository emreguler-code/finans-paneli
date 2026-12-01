# 1.32.0 doğrulama kaydı

1 Aralık 2026. Yayın adayıdır; nihai kaynak/tag, CI ve indirilen varlık eşliği evidence/1.32.0/publication.json içinde kaydedilmeden yayın başarı beyanı sayılmaz.

Güncel kabul tests/forms132-browser.cjs içinde: varsayılan açık/seçili form, sahte kirli taslak/otomatik klavye olmaması, üç grup/dördüncü gerekçe, kaynak/tam/kısmi ödeme, gerçek Türkiye tarihi, eski kayıtların Bugün olmaması, ortak sütunlar, tek düzenleyici, cari seçerken tahsilatın korunması, hesap/kart/araç varsayılanları, mobil genişlik/odak ve güvenli taslak dönüşü. Önceki tarihsel test dosyası güncel kabul diye sunulmaz.

Geniş gerçek API tarayıcı kabulü yeni varsayılan açıklığa ve araç işlem düğmelerine uyarlandı; kayıt/iptal/gerekçe, ters finansal etki, banka/kart ayrımı ve mükerrer kayıt kontrolleri korunur. Demo tarayıcı testi artık geçmiş örneklerin dönemini açıkça seçer; gerçek saati dondurmaz. Rapor birim testi bakiye sütununu sabit sayısal indeks yerine adıyla doğrular.

Birim kabulüne tam kronolojiden hesap bakiyesi, iptal/plan dışlama ve giriş dizisini değiştirmeme eklendi. API kabulüne demo modu açıkken gerçek Türkiye günü kontrolü eklendi. Şema, migrasyon ve yedek güvenlik testleri yayın kapısıdır. Güvenlik denetimi ve tam proje Prettier/lint/derleme kontrol edilir.

Fiziksel iOS/Android klavyesi denenmedi. Chromium/WebKit otomasyonu ve visualViewport olay simülasyonu fiziksel cihaz kabulü değildir. Ekranlar sentetiktir; kullanıcının gerçek kayıt içeren video/görselleri depoya eklenmez.

Yerel sonuçlar: 98 birim, 4 worker, 207 API kontrolü; önceki aynı aday çalışmasında 34 migrasyon ve 77 yedek kontrolü geçti. Geniş gerçek API tarayıcı kabulü başarılı; demo 715 mutabakat ve 105 tarayıcı kontrolü geçti. Son Chromium form kabulü 89 kontrol geçti. WebKit önceki adayda 84 kontrol geçti; son ek kontroller ve Windows kabulü CI tarafından yeniden çalıştırılır.

Güvenlik: cross-spawn 7.0.6 için yeni kritik GHSA-ghv9-86vm-4v8m duyurusu yayını engelledi; yalnız dolaylı geliştirme bağımlılığı 7.1.2’ye güncellendi. Son denetim bilinen açıklık bildirmedi.

Son tam yerel npm test geçti: ESLint, Stylelint, tüm desteklenen dosyalarda Prettier, üretim derlemesi, 98 birim ve 4 worker kontrolü. Hosting ZIP kurulumu ve eski sürüm üzerine güncelleme kabulü geçti (.qa/7ef878564951).

# 1.31.0 doğrulama kaydı

30 Kasım 2026. Yayın tamamlandı: [v1.31.0](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.31.0). [Nihai CI](https://github.com/emreguler-code/finans-paneli/actions/runs/46428394405) başarılı. Kaynak ve tag: b00bb935e762f48d5c3522c4461d363f89a53abd. İndirilen dört Release varlığı yerel paketlerle, hosting ZIP'i depodaki kopyayla birebir eşleşti; checksum ve ZIP bütünlüğü doğrulandı. Kanıt: evidence/1.31.0/publication.json.

- Tam proje Prettier, ESLint/Stylelint, üretim derlemesi ve birim/worker testleri.
- Güncel kabul: tests/forms131-browser.cjs; önceki finansal form, PDF/CSV, metrik, profil ve takvim kontrollerine Radix takvim toggle/Escape/odak, mobil font, viewport resize+pan ve Dialog/AlertDialog taslak kontrolleri eklendi.
- Viewport birimleri: klavye örtülmesi/pan, pinch zoom ayrımı ve yalnız gereken odak mesafesi.
- Geniş tarayıcı, mobil, API, migrasyon, yedek ve paket kurulum kabulü yayın CI kapılarıdır. Windows Firefox/Chromium ve Linux motorları tamamlanmadan yayın başarıyla sonuçlandı sayılmaz.
- Güvenlik denetiminde bilinen açık bulunmadı.

Fiziksel iPhone/Android klavyesi denenmedi. VisualViewport olay simülasyonu gerçek işletim sistemi klavyesi değildir. Kullanıcı videosundan gerçek kayıt içeren kareler depoya eklenmedi; kanıt ekranları sentetik veridir.

İlk CI adayı 6d2e82e: Windows kabulü geçti; Linux takvim Escape kontrolü kapanış sonrası odak dönüşü tamamlanmadan ölçüm yaptığı için başarısız oldu. Takvimin açıldığını/kaybolduğunu ve tetikleyici odağını olay sonucuna göre bekleyen kabul düzeltildi; bekleme süre aşımı gerçek odak hatasını yine başarısız kılar. Finansal/arayüz kaynak veya ZIP değiştirilmedi. Nihai yayın yalnız yeni CI sonucuyla doğrulanır.

## Nihai kabul

- 95 birim ve 4 worker testi; tam proje format/lint/derleme başarılı.
- 206 API, 34 migrasyon, 77 yedek kontrolü; 715 kapsamlı demo mutabakatı ve paket kurulum/güncelleme kabulü başarılı.
- Windows: Firefox ve Chromium, motor başına 105 güncel form kontrolü.
- Linux: Chromium/WebKit/Firefox, motor başına 105 güncel form kontrolü; geniş tarayıcı ve mobil paketleri başarılı. Motor çıktıları evidence/1.31.0/windows-checks.json ve linux-checks.json içinde.
- Yerel Chromium ve WebKit: motor başına 105 kontrol, çalışma zamanı hatası yok. Fiziksel cihaz testi yapılmadı.
- Hosting ZIP SHA-256: a2aa186f8d2d5af518ea82c099dd65627fe544ef9c7d2d82e2caaeac01cbeaa3. Yayınlanan tam paket ve hosting paketi, checksum dosyalarıyla birlikte indirildi ve doğrulandı.

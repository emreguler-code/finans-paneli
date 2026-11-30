# 1.31.0 doğrulama kaydı

30 Kasım 2026. Bu kayıt yayın öncesi hazırlanmıştır; nihai CI, kaynak/tag ve indirilen paket eşliği evidence/1.31.0/publication.json içinde kaydedilir.

- Tam proje Prettier, ESLint/Stylelint, üretim derlemesi ve birim/worker testleri.
- Güncel kabul: tests/forms131-browser.cjs; önceki finansal form, PDF/CSV, metrik, profil ve takvim kontrollerine Radix takvim toggle/Escape/odak, mobil font, viewport resize+pan ve Dialog/AlertDialog taslak kontrolleri eklendi.
- Viewport birimleri: klavye örtülmesi/pan, pinch zoom ayrımı ve yalnız gereken odak mesafesi.
- Geniş tarayıcı, mobil, API, migrasyon, yedek ve paket kurulum kabulü yayın CI kapılarıdır. Windows Firefox/Chromium ve Linux motorları tamamlanmadan yayın başarıyla sonuçlandı sayılmaz.
- Güvenlik denetiminde bilinen açık bulunmadı.

Fiziksel iPhone/Android klavyesi denenmedi. VisualViewport olay simülasyonu gerçek işletim sistemi klavyesi değildir. Kullanıcı videosundan gerçek kayıt içeren kareler depoya eklenmedi; kanıt ekranları sentetik veridir.

İlk CI adayı 6d2e82e: Windows kabulü geçti; Linux takvim Escape kontrolü kapanış sonrası odak dönüşü tamamlanmadan ölçüm yaptığı için başarısız oldu. Takvimin açıldığını/kaybolduğunu ve tetikleyici odağını olay sonucuna göre bekleyen kabul düzeltildi; bekleme süre aşımı gerçek odak hatasını yine başarısız kılar. Finansal/arayüz kaynak veya ZIP değiştirilmedi. Nihai yayın yalnız yeni CI sonucuyla doğrulanır.

# Finans 1.31.0

30 Kasım 2026 — Açılır pencereler ve mobil giriş kararlılığı.

- Seçilen kompakt takvim Radix Popover kullanır: tek başlık, ay/yıl seçimi, aynı pencerede saat, Bugün/Uygula. Aralık, min/max, klavye ve dokunulmamış saatin kayıt anında belirlenmesi korunur.
- Ortak Sheet, merkezlenmiş Radix Dialog yüzeyine taşındı. Taslak terk etme Radix AlertDialog ile güvenli odağı, geri dönmeyi ve kaydedilmemiş veriyi korur. Export örneği görsel stil referansıdır; doğrudan PDF/CSV indirmeye gereksiz ek adım eklenmedi.
- Mobil girişlerde en az 16 px yazı; klavye açılınca kabuğu visualViewport yüksekliğine küçültme kaldırıldı. Pan/resize sıralaması taslağı ve sayfa genişliğini korur; yalnız görünür sınır dışındaki odağa asgari kaydırma uygulanır. Kullanıcı yakınlaştırması engellenmez.
- Mobil sıralama seçenekleri tek satırda kayar. Açıklama olmayan hareketlerde işlem adı ikinci kez basılmaz.

Finansal hesaplama, API, şema 12, izinler ve otomasyonlar değiştirilmedi. Hosting/cron kullanıcıya aittir. Fiziksel telefonda gerçek klavye testi yapılmadı; tarayıcı motoru ve visualViewport olay simülasyonu fiziksel cihaz testi olarak sunulmaz.

Güncel sözleşme: TASARIM-SOZLESMESI.md. Kabul ve yayın kanıtı: TEST-RAPORU-1.31.0.md ve evidence/1.31.0/publication.json.

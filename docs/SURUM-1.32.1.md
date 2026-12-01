# Finans 1.32.1

1 Aralık 2026 — Başlangıç dosyaları için sürümlü önbellek anahtarı.

Kullanıcının ortamında sorgusuz 1.32 ana JavaScript URL'si 200/boş gövde dönerken sorgulu URL dolu içerik verdi. Bu sürüm derleme sonrası index.html içindeki başlangıç JS, CSS ve boot.js referanslarına ?v=1.32.1 ekler. Dosya yolları ve göreli /finans/ kurulumu korunur; sonraki sürümlerde sürüm otomatik package.json üzerinden alınır. Sunucu/CDN'nin boş yanıta neden olan iç kuralının düzeltildiği iddia edilmez.

Kabul testi eski sorgusuz JS/CSS adreslerini bilerek boş bırakır. Kontrol sayfası hata ekranını üretmeli ve API'ye ulaşmamalı; sürümlü sayfa giriş ekranına ve dolu CSS kurallarına ulaşmalıdır. Test hem üretim derlemesinde hem çıkarılan hosting ZIP üzerinde çalışır.

Finansal hesaplama, şema, kayıtlar ve 1.32 arayüzü değişmez. Gerçek config/veri/yedek paketlenmez; hosting kurulumu kullanıcı tarafından yapılır. Fiziksel cihaz testi yapılmadı.

Yayın tamamlandı: [Release](https://github.com/emreguler-code/finans-paneli/releases/tag/v1.32.1), [CI](https://github.com/emreguler-code/finans-paneli/actions/runs/46621838978). İlk açılışta eski HTML önbelleğini de ayırmak için /finans/?v=1.32.1 adresi kullanılabilir. Yayın varlıkları indirilip doğrulandı.

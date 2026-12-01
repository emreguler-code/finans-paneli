# 1.33.0 tasarım kontrolü

Referans, görüşmede son seçilen shadcn/ui + Tailwind taslağı ve kullanıcının sonradan kesinleştirdiği kompakt form/personel/etki kurallarıdır. Taslağın mevcut ürüne uyarlanmasıdır; piksel eşliği iddiası yoktur. Inter, Sade Netlik paleti, ortak 44 px kontroller ve yuvarlatılmış bağımsız kartlar korundu.

Çalışan üretim derlemesinde müşteri/tedarikçi/personel girişleri, düzenleme, hesap/kart ve araçlar sentetik veriyle kontrol edildi. Gereksiz gövde minimumları kaldırıldı; kaynak satırı ile açıklama satırı ortak ritimde. Tarih araçları başlığın sağında; minimal ayrıntı oku sabit konumda. Eylemler en alt satırda. Önizleme ayrı bilgi yüzeyinde, sonuç bakiye ve cari etki görünür. POS ile ziyaret günleri geniş profilde yan yana, telefonda doğal olarak alt alta; checkbox hedefleri ve metinler korunur.

320/390 px ve masaüstü kabulünde okunabilirlik, taşma, uzun değerler, odak, mobil font, hata taslağı, kayıt yüklenmesi ve açık kalan form kontrol edilir. Profil bölümünü açmak sahte kirli taslak oluşturmaz; kapalı gruptaki doğrulama gerektiğinde grubu açar. Kart sekmelerinde yeni DOM oluşsa da görünür çubuk konumu korunur. Native details tıklaması dokunmatik gezinme yüzünden engellenmez.

Güncel ekran görüntüleri ve kabul kayıtları [evidence/1.33.0](evidence/1.33.0/) altında; tarihsel sürüm kanıtları kendi klasörlerinde kalır. Fiziksel iPad/telefon testi yapılmadı; sanal viewport klavye testi cihaz testi yerine sunulmaz. Finansal doğrulama [test raporunda](TEST-RAPORU-1.33.0.md) ayrı tutulur.

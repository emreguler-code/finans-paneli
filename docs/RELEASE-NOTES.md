Finans 1.36.0 — Finans domain modülü ve sayfalandırılmış hareket API'si.

- Finans etkilerinin hesaplanması artık ortak `domain.php` modülünde tek kaynaktan yapılır.
- Yeni `events` API'si limit/offset, hesap, cari, tür, tarih ve arama filtreleriyle hareketleri sayfalar halinde döndürür.
- Eski `state` sözleşmesi ve şema 13 finansal modeli korunur.
- Hosting dokümantasyonu şema 13 ile tutarlı hale getirildi.
- `package-release.py`, Git olmayan ortamda da kaynak dosyalarını paketleyebilir.

Hostinge hazır dosya yayın aşamasındadır. Yayın için GitHub kimliği gerekir; bu ortamda GitHub Release henüz oluşturulmadı. Gerçek config, oturum, veri veya yedek paketlenmez.

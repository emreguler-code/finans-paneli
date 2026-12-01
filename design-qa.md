# Design QA — 1.32.0

Güncel kaynak docs/TASARIM-SOZLESMESI.md. Sentetik veriyle derlenmiş uygulama incelendi; ekranlar docs/evidence/1.32.0 içindedir. Önceki sürümün takvim/dialog kararları korunur.

1440 px genişlikte başlık/işlem ve sağdaki tarih araçları aynı gruptadır. Açıklama, etiket ve tutar ikinci; hesap ve ödeme üçüncü gruptadır. Asgari iç yükseklik 244 px, düzenlemede gerekçeyle 312 px olur. Ödeme senaryoları arasında gereksiz boy değişimini önlemek için üçüncü grup korunur. Dar ekranda okunabilirlik için alanlar yeniden akar; sabit üç görsel satır zorlanmaz.

İlk ölçümde boş önizleme fazla yüksekti. Doğal içerik yüksekliği ödeme senaryolarında 204–242 px ölçülerek ortak asgari 244 px seçildi; önizleme paragraf/satır aralıkları daraltıldı. Son Chromium görüntüsünde son giriş ve eylem düğmeleri alt kenarı hizalıdır. Form ile hareket kartı arasında ortak 24 px boşluk vardır. Üstte gerçek 1 Aralık 2026, geçmiş hareketlerde kendi tarihleri görünür.

390/320 px kabulünde yatay sayfa taşması, kritik eylem kaybı ve 16 px altı giriş yazısı yoktur. Takvim, taslak koruma, düzenleme gerekçesi, ödeme tam/kısmi durumu ve CSV/PDF indirme kontrol edilir. Araçta bulunmayan etiket/ekleyen/bakiye üretilmez; işlem türü ve açıklama ayrı sütunlardır.

Yerel güncel Chromium kabulü 90 kontrol geçti. Motorlar ve Windows kabulü yayın CI kapısıdır; nihai sonuç publication.json içinde kaydedilir. Fiziksel iOS/Android klavye testi yapılmadı; visualViewport simülasyonu fiziksel cihaz testi sayılmaz. Kullanıcı ekran/video verileri depoya alınmaz.

final result: passed — Windows Firefox/Chromium ve Linux Chromium/WebKit/Firefox 90’ar kontrol; tüm yayın kapıları başarılı.

PDF son görsel kabulü pdf-landscape.png: sekiz sütun A4 yatay, tarihler tek satır, sayılar sağa hizalı, ayırıcılar metnin altında. 76 kayıt dört sayfaya taşar; tüm kayıtları tek sayfaya küçültme uygulanmaz.

# Impeccable ile tasarım incelemesi

4 Aralık 2026. **İnceleme raporu; uygulama/yayın veya yeni tasarım sözleşmesi değildir.** Önceki [site geneli analizini](SITE-GENELI-TASARIM-INCELEMESI-2026-12-03.md) tamamlar. Ürün kodu değiştirilmedi.

## Yöntem ve sonuç

Impeccable CLI **4.13.2 / engine 0.1.36** ile `detect src/ --json` ve çalışan, oturum açılmış yerel Chromium sayfasında `detect --cdp … --json` kullanıldı. Kaynak: 1.34.0/a5caba3; veri: izole sentetik demo. 16 yüzey/durum, 1440×1000 masaüstü ve 390×1000 dokunma emülasyonunda toplam **32 tarama**. [Ham çıktılar, ekran görüntüleri ve envanter](evidence/impeccable-2026-12-04/README.md) saklandı. Canlı hosting incelenmedi.

Impeccable oturumu açılmamış olduğundan hesap/Pro/taste özellikleri kullanılmadı. Hesapsız çalışan detect ve geçici ayrı dizine kurulan Operate/layout rehberleri kullanıldı; projeye skill, hook veya Impeccable config kurulmadı. Bağımsız görsel ve mekanik değerlendirmeler ayrı yürütülüp sentezlendi. Bu, resmi `/critique` puanı veya eksiksiz beş boyutlu teknik `/audit` kabulü değildir.

**Ana karar:** Bu ürün Impeccable'ın **Operate** bağlamına giriyor: kullanıcı finansal görev tamamlar. Tanıdık arayüz, doğru bilgi hiyerarşisi ve tutarlı yoğunluk; dekoratif farklılaşmadan önce gelir. Yeni bir font veya yeni görsel kimlik gerekmiyor. Mevcut kimliğin içinde kontrast, mobil kayıt yapısı ve grup aralıkları düzeltilmeli.

## Sayılar nasıl okunmalı?

| Tarama                      | Sonuç | Yorum                                                              |
| --------------------------- | ----: | ------------------------------------------------------------------ |
| Kaynak                      |     9 | 6 kenar vurgusu, 3 Inter kullanımı. Genel stil uyarıları.          |
| Çalışan ekran               |    89 | Aynı bileşenlerin farklı sayfa/genişliklerde tekrarları dahil.     |
| Düşük kontrast              |    42 | 9 warning, 33 advisory. Ortak renk çiftleri çok kez tekrar ediyor. |
| Yaygın font                 |    32 | Aynı Inter tercihinin her ekran taramasında tekrarı.               |
| Son satırda tek kısa sözcük |    10 | Advisory; otomatik hata veya erişilebilirlik ihlali değildir.      |
| Başlık düzeyi atlama        |     2 | Aynı kullanıcı düzenleme durumunun iki genişlikteki karşılığı.     |
| İç içe kart                 |     2 | Aynı kullanıcı düzenleme alanının iki genişlikteki karşılığı.      |
| Sıkışık küçük sayaç dolgusu |     1 | Takvim sayaç rozeti; bağlamda değerlendirme gerekli.               |

Dolayısıyla **89 ayrı tasarım problemi veya 98 bağımsız hata yoktur**. Tarama çıkış kodu2, Impeccable'ın bulgu gördüğünü belirtir; uygulamanın çalışmadığı anlamına gelmez. 32 kontrolün tamamı 2 döndü; bunun tek başına nedeni bile her taramada tekrarlanan font uyarısı olabilir. Görsel skor veya başarı yüzdesi bu sayılardan türetilmedi.

## 1. Öncelik: ortak renklerde küçük metin kontrastı

![Ödeme Planı — telefon](evidence/impeccable-2026-12-04/04-plan-390.png)

Impeccable'ın bulduğu açık renk çiftleri sRGB bağıl parlaklık formülüyle ayrıca hesaplandı:

| Metin / zemin       |     Oran | Örnek bağlam                            |
| ------------------- | -------: | --------------------------------------- |
| `#087F8C / #E4F2F4` | 4,1372:1 | Ödeme Planı seçili görünüm              |
| `#087F8C / #E7F2F3` | 4,1568:1 | İşlem seçimi, filtre ve bazı rozetler   |
| `#087F8C / #DFEFF1` | 4,0125:1 | Seçili menü durumu                      |
| `#B54343 / #F5E1E1` | 4,3495:1 | Menüde ödeme planı sayacı               |
| `#147D59 / #E4F3EB` | 4,4599:1 | Olumlu işlem rozeti                     |
| `#087F8C / #F5F7F8` | 4,4166:1 | Bazı metin bağlantıları/sekme durumları |
| `#83929C / #FAFBFC` | 3,0914:1 | Ay dışı günlerin doğrudan renk çifti    |

Normal küçük metinde 4,5:1 referansının altındalar. 4,4599 değeri **4,5'e yuvarlanarak yeterli kabul edilemez**. Advisory etiketi standardın istisnası değil, aracın önceliklendirmesidir. Gerçek uyumluluk değerlendirmesinde boyut/ağırlık, etkinlik ve görünür zemin ayrıca dikkate alınmalıdır.

Ay dışı takvim günleri özellikle önemli: [PaymentPlan.jsx](../src/PaymentPlan.jsx) bunları tıklanabilir, `disabled` olmayan düğmeler olarak oluşturuyor; [lists.css](../src/styles/lists.css) `.outside` için opacity 0.5 uyguluyor. Bunlar gerçekten devre dışı kontrol istisnasına sokulamaz. Impeccable bazı günlerde yaklaşık 1,7:1 piksel kontrastı raporladı; yukarıdaki bağımsız hesap yalnız açık renk çiftlerini doğrular, bu piksel değerinin bağımsız ölçümü değildir.

**Öneri:** turkuaz/yeşil/kırmızı kimliği değiştirmeden küçük metin için daha koyu semantik ön plan varyantları; normal, hover, seçili ve odak durumlarını birlikte kontrol. Ay dışı tarih ikincil görünebilir ama etkin bir denetim olduğu anlaşılmalı. Genel opacity ile metin/ikonun tamamını soldurmak yerine ayrıştırılmış durum tokenları değerlendirilmeli. Büyük tutar rengi ile küçük rozet yazısı aynı kontrast gereksinimine sahip olmayabilir.

## 2. Öncelik: mobil hareket listesinde satır yapısı

![Kart hareketleri — telefon](evidence/impeccable-2026-12-04/14-card-ledger-390.png)

Bu bulgu **otomatik detect sonucu değil**, yeni görüntü ve ölçümle doğrulanan yerleşim bulgusudur. Altı sütunluk masaüstü başlığı, içerik alt alta başka düzene geçtikten sonra da gösteriliyor. “Harcama” kelimesi “Harcam / a” olarak kırılıyor. Görünür rozet telefonda yaklaşık65×42 px, masaüstünde82×24 px; `overflow-wrap:anywhere` ile daralma kelimeyi bozuyor. Bazı responsive eşleri gizlidir; ölçümde w/h=0 olanlar görünür sayılmadı.

**Öneri:** mobil satırın tarih, işlem/etiket/açıklama ve tutar grupları kendi başlığıyla eşleşmeli; rozet kendi kısa içeriğine uygun genişlik almalı. Tutarı daraltmadan açıklamaya sarmalanma alanı verilmeli. Satır içindeki boşluklar yeniden düzenlenmeli; yalnız padding azaltmak yeterli değil. Tutar/gerçek bakiye/ekstre dönemi anlamları korunmalı. Bu, genel mobil hedefleri küçültme talimatı değildir.

## 3. Kullanıcı düzenleme: semantik sıra ve ikinci çerçeve

![Kullanıcı düzenleme — masaüstü](evidence/impeccable-2026-12-04/16-user-edit-1440.png)

Impeccable hem iç içe kartı hem `h1 Kullanıcılar → h3 Değişiklik geçmişi` sıçramasını buldu. Kaynakta [AuditHistory.jsx](../src/AuditHistory.jsx) başlığı h3 olarak sabitliyor. [UsersPage.jsx](../src/UsersPage.jsx) içindeki RecordHost, dolu olduğunda ayrı çerçeve/padding alıyor. Görsel değerlendirme bu ikinci yüzeyin boşluk/ağırlık eklediğini doğruluyor.

**Öneri:** formun mantıksal başlığı ve geçmiş alt bölümünün düzeyi bağlama göre kurulmalı; semantik etiket değişimi metni görsel olarak büyütmek zorunda değil. Gerekçe/rol açıklaması ilgili alanına yakın kalmalı. Metadata'nın satır içinde düzenlenmesi korunarak ikinci çerçeve/dolgu azaltılabilir. İç içe kartın varlığı veya tek başına heading atlaması otomatik olarak belirli bir WCAG ihlali ilan edilmemeli; gerçek hiyerarşi değerlendirilmelidir.

## 4. Boşluk ve uyarlama: önceki yönü destekleyen bağımsız değerlendirme

Impeccable layout rehberinin okuma sırası, yakınlık, ritim, içerik yapısı ve yoğunluk soruları üzerinden yapılan bağımsız görsel değerlendirme şu noktaları destekledi:

- **Ödeme Planı:** yedi günlük mobil ızgarada kayıt türü “Ö” gibi çok kısa işarete dönüşüyor; tarih yönelimi var ama işlemin okunması zayıflıyor. Seçili günle bağlantılı kısa gündem/ayrıntı daha anlamlı olabilir. Yeni bir varsayılan görünüm henüz kararlaştırılmadı.
- **Araç detayı:** türler iki satır, tarih aracı ayrıca sağda bir bant oluşturuyor. Daha ilk alana gelmeden fazla alan tüketiliyor. Tarih, kendi işlem başlığı/araç grubunda toparlanmalı. Metadata ile gerçek kilometre metriği aynı ağırlıkta olmamalı.
- **Raporlar:** boş grafik burada kısa; olumlu örnek. Ancak özet/grafik/açılır bölümlerin araları üst üste gelerek etkin olmayan bölümlere fazla alan ayırıyor. Bölümler arası mesafeyi tek kapsayıcı yönetmeli.
- **Kullanıcı formu:** telefon alanları okunur ve eylemler yakalamada erişilebilir; bu güçlü taraf korunmalı. İç çerçeve ve etkinlik–eylem arasındaki boşluk ikincil iyileştirme.

Ortak kabuk, hizalar, tanıdık denetimler ve sınırlı renk kullanımı korunmaya değer. Çözüm her kartı ayrı görsel deneyime dönüştürmek veya bütün satırları aynı yüksekliğe zorlamak değil. Önceki raporun etiket–değer yakınlığı, grup ayrımı ve ikon/yüzey/hedef ayrımı yönüyle uyumlu.

## 5. Otomatik önerilerin hangilerini uygulamamalıyız?

**Inter yaygın diye değiştirmek:** tasarım sözleşmesinde açıkça Inter seçilmiş. Impeccable'ın Operate rehberi de ürün arayüzlerinde tek, tanıdık sans ailesini geçerli sayıyor. Uyarı farklılaşma tercihi; bu finans uygulamasında okunurluk veya hiyerarşi hatası kanıtı değil.

**Seçili satır vurgusunu kaldırmak:** kaynak taramasındaki 6 side-tab uyarısı mevcut seçili satır/ekleme vurgusunu işaretliyor. Kesintisiz sol vurgu sözleşmede bilinçli karar. Kaynakta benzer selector'ların bulunması, hepsinin aynı anda ekranda çizildiğini kanıtlamaz. Vurgu kaldırılmayacak; çoğalan veya çakışan stil kuralları ileride ayrı incelenebilir.

**Her kısa son satırı metin hatası saymak:**10 straggler sonucu mobil açıklamalardaki “yerde”, “yetkileri”, “alınmaz” gibi sözcüklere ilişkin. Bunlar düşük öncelikli optik öneri. Çözüm anlamı eksiltmek veya tüm genişliklerde zorunlu satır sonu koymak değil; metin ölçüsü, başlık eylemi ve yeniden akış beraber değerlendirilmeli.

**Küçük takvim sayacını büyük düğmeye çevirmek:** plan-count için cramped-padding uyarısı, 0 px dikey/3 px yatay dolgudan geliyor. Sayaç bağımsız eylem değil; hedef gün düğmesidir. Genel 8–16 px panel dolgusu rozete uygulanmamalı. Kırpılma/okunurluk gerçek görüntüde ayrıca doğrulanmadan büyütülmeyecek.

## Taranan yüzeyler

Aşağıdaki sayıların tamamı ham sonuç adedidir; önem puanı değildir. Her taramada Inter uyarısı bulunur. Tam otomatik taramaya ek insan görsel kontrolünün kapsamı kanıt README'sinde belirtilmiştir.

| Sıra | Yüzey/durum                | Masaüstü | Telefon |
| ---- | -------------------------- | -------: | ------: |
| 1    | Genel bakış                |        2 |       1 |
| 2    | Cari hesaplar              |        3 |       2 |
| 3    | Tahsilat & Ödeme           |        4 |       3 |
| 4    | Ödeme Planı                |        6 |       6 |
| 5    | Hesaplar                   |        2 |       2 |
| 6    | Kredi kartları             |        2 |       1 |
| 7    | Kampanyalar                |        2 |       2 |
| 8    | Araçlarım                  |        2 |       1 |
| 9    | Raporlar                   |        4 |       3 |
| 10   | Kullanıcılar               |        2 |       2 |
| 11   | Ayarlar                    |        3 |       4 |
| 12   | Bildirimler                |        2 |       2 |
| 13   | Arama                      |        2 |       2 |
| 14   | Kart dönem içi hareketleri |        4 |       3 |
| 15   | Araç detayı / giriş        |        4 |       3 |
| 16   | Kullanıcı düzenleme        |        4 |       4 |

## Uygulama öncesi sıra

1. Küçük metin kontrastı ve ay dışı etkin günlerin okunurluğu.
2. Mobil hareket satırı/başlık/rozet yerleşimi; takvimde seçili günün anlaşılır ayrıntısı.
3. Kullanıcı formunda semantik başlık ve katman sadeleştirmesi.
4. Araç formunun araç grubu, metrik/metadata ayrımı ve rapor bölümlerinin aralığı.
5. Optik satır sonları ve küçük sayaç dolgusu gibi düşük öncelikli noktalar.

Kimlik korunacak; ortak değerler anlamlı rol tokenlarına ayrılacak. Her aday aynı veri/genişlikte karşılaştırılmalı. Fiziksel cihaz/Safari, klavye/odak, ekran okuyucu, metin aralığı artırma, yüzde 200 zoom, uzun/hatalı taslak, dolu rapor ve tüm sekme kaydırma senaryoları bu taramanın kabulü değildir. 32 otomatik ekranın tamamında kapsamlı insan UX kabulü yapılmış sayılmaz. Performans puanı, erişilebilirlik sertifikası veya kullanıcı araştırmasına dayalı başarı oranı üretilmedi.

**Sorular atlandı:** bu çalışma salt okunur inceleme; kullanıcı önceliği zaten site genelinde tutarlı yoğunluk ve sadelik olarak belirlenmiş durumda. Ürün kodu/sürüm değişikliği ve yayın yapılmadı.

Uygulama tarihçesi: Bu rapordaki kabul edilen kapsam 4 Aralık 2026 açık uygulama/yayın talimatıyla 1.35.0 içinde uygulandı. Güncel uygulama kuralları TASARIM-SOZLESMESI.md, test/yayın durumu TEST-RAPORU-1.35.0.md içindedir; yukarıdaki analiz bulguları inceleme tarihinin kaydıdır.

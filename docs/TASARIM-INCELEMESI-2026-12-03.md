# 1.34 düzeni: içerik, boşluk ve kontrol analizi

3 Aralık 2026. **İnceleme ve öneri; uygulama talimatı veya yeni aktif tasarım sözleşmesi değildir.** Kullanıcının geri bildirimi sonraki sürüm notlarına kaydedildi. Ürün kodu, sürüm ve TASARIM-SOZLESMESI.md değiştirilmedi.

## Kapsam genişletmesi

Kullanıcının ek talebi üzerine [site geneli incelemesi](SITE-GENELI-TASARIM-INCELEMESI-2026-12-03.md) tamamlandı. Diğer ana sayfalar, kart/araç detayları, kullanıcı düzenleme, arama, bildirimler ve bilgi paneli 43 yeni görüntüyle bu ek raporda ele alındı. Aşağıdaki ilk bölüm incelemesinin kapsam ve ölçüleri kendi yakalama turuna aittir.

## Sonuç

Önceki uygulamada küçülen ölçüler, bileşenlerin bilgi mimarisi yeterince değerlendirilmeden genelleştirildi. Daha kısa sayfa, daha iyi tasarımın kanıtı kabul edilemez. Bazı yerlerde başlık ve içerik yaklaştırılırken başka yerlerde eski boşluklar kaldı. Dokunma hedefi ile görünür ikon düğmesi aynı ölçüye bağlandı; dolayısıyla mobilde kompakt olması beklenen araçlar büyüdü. Sorunu bir kez daha bütün padding değerlerini azaltarak çözmek doğru olmaz.

Yeni yaklaşımın sırası: **görev → bilgi önceliği → gruplama ve hizalama → metin/kontrol rolleri → boşluk → gerçek ekran kabulü**. Ortak olan ilişki kurallarıdır; her kartın geometrisi aynı olmak zorunda değildir.

## İncelemenin kapsamı ve kanıtı

1.34.0, kaynak a5caba3, yeni yerel derleme ve izole sentetik demo kullanıldı. Canlı hosting incelenmedi. Chromium'da 1920×1000 fare, 960×1000 dokunma emülasyonu ve 390×1000 dokunma emülasyonu ile yeni görüntüler çekildi ve görsel olarak incelendi. Ekranlardaki para ve isimler örnek veridir. Aylık özetin boş Aralık ve dolu Ekim durumları ayrı incelendi; uygulama tarihi değiştirilmedi. Kanıtlar [ölçümler ve 18 bileşen görüntüsü](evidence/design-audit-2026-12-03/README.md) içindedir.

Bu çalışma dört sorunlu bileşen ve işlem formu üzerinden genel sistemin örneklem incelemesidir. Tüm ekranların, tüm veri durumlarının veya erişilebilirliğin eksiksiz denetimi değildir. Fiziksel iPad/telefon, Safari, ekran okuyucu ve kullanıcı görev süresi bu incelemede test edilmedi. Önceki sürümün eski ekran görüntüleri bu incelemenin kanıtı olarak kullanılmadı.

## 1. Son 5 işlem — bilgi sırası anlaşılır, dikey ritim zayıf

![Son 5 işlem — telefon](evidence/design-audit-2026-12-03/03-recent-390.png)

[Masaüstü](evidence/design-audit-2026-12-03/03-recent-1920.png) · [Tablet](evidence/design-audit-2026-12-03/03-recent-960.png)

**Gözlem:** Açıklama, cari/işlem türü, tarih/saat üç ayrı satırda. Tutar sağa hizalı; işaret ve renk birlikte anlam taşıyor. Bu iyi bir temel. Ancak başlık sonrasında 16 px boşluk ve ilk satırın 12 px üst dolgusu birikiyor. Kısa kayıt satırı yaklaşık 89 px; kart üç genişlikte de 518 px. Tabletin ek genişliği satır düzenine yansımıyor. Küçük metadata satırları arasında da ayrı boşluklar var.

**Öneri:** Birinci satır açıklama ve tutar; ikinci satır karşı taraf ve tarih/saat. İşlem türü kısa rozet veya ikincil metadata olabilir; hiçbir bilgi sessizce kaldırılmamalı. Dar genişlikte ikinci satır doğal sarılabilmeli. Başlık–ilk içerik ilişkisi, header margin ve satır padding toplamı yerine tek sorumludan yönetilmeli. Tutar, açıklamadan önce kırpılmamalı; uzun açıklamada satır büyümeli. İki metin satırına sığan kayıt için ilk prototip adayı yaklaşık 60–72 px olabilir; sabit yükseklik hedefi değildir.

**Erişilebilirlik:** Tüm satır zaten eylem hedefi; küçük bir ok için ayrıca büyük kutu eklemeye ihtiyaç yok. Renk tek işaret olmamalı, mevcut +/− korunmalı. Uzun tutar ve açıklamanın çakışmadığı ayrıca sınanmalı.

## 2. Aylık özet — içerik doğru ayrışıyor, yerleşim genişliğe uyarlanmıyor

![Aylık özet — tablet](evidence/design-audit-2026-12-03/05-monthly-filled-960.png)

[Masaüstü dolu](evidence/design-audit-2026-12-03/05-monthly-filled-1920.png) · [Telefon dolu](evidence/design-audit-2026-12-03/05-monthly-filled-390.png) · [Telefon boş](evidence/design-audit-2026-12-03/04-monthly-empty-390.png)

**Gözlem:** Başlık ve dönem aynı satırda; brüt, iade, net ve ödeme ayrılıyor. Fakat 208×208 grafik her genişlikte ortada, açıklama listesi altında. Tablet kartı yaklaşık 825 px genişliğe çıktığında bile grafik ve açıklama aynı uzun dikey akışı koruyor. Dolu kart 1920 viewport'ta yaklaşık 670 px, tablette 659 px, telefonda 678 px. Boş kart telefonda yaklaşık 333 px; sıfır metrikler, boş durum açıklaması ve alttaki ödeme/açıklama bloğu yine yer kaplıyor. Bunlar yalnız dış padding sorunu değil.

**Öneri:** Başlık+dönem → temel metrikler → dağılım → dönem ödeme bilgisi. Geniş bileşende grafik solda, açıklamalar sağda; dar bileşende alt alta. Kırılma kararı cihaz adından değil bu içeriklerin sığdığı bileşen genişliğinden verilmeli. Aynı bilgiyi yineleyen halka/başlık varsa sadeleştirme görsel öneri olarak değerlendirilmeli; finansal anlam kaybedilmemeli. Sırf küçük görünsün diye grafik yazıları küçültülmemeli.

Boş durum dolu grafiğin yerine eşit yükseklikte boş alan tutmamalı. Kısa bir boş durum ve anlamlı dönem ödemeleri yeterli olabilir; net çalışma hacmi sıfırken geçmiş borca ödeme bulunabileceğinden ödeme bloğu koşulsuz gizlenmemeli. Sıfırların hangilerinin gerekli olduğu ayrıca içerik kararıdır.

**Erişilebilirlik:** Grafik tek bilgi kanalı olmamalı; metin/tutar açıklaması korunmalı. Ay seçimi görünür odak taşımalı. Grafik yeniden düzenlenirken dar ekranda tutar/yüzdelerin sıkışmaması kontrol edilmeli.

## 3. Uyarılar — önem görünür, kritik tutar metadata içinde kayboluyor

![Uyarılar — telefon](evidence/design-audit-2026-12-03/02-alerts-390.png)

[Masaüstü](evidence/design-audit-2026-12-03/02-alerts-1920.png) · [Tablet](evidence/design-audit-2026-12-03/02-alerts-960.png)

**Gözlem:** İkon, renk ve başlık birlikte uyarı veriyor; her satır ilgili kayda gidiyor. Ancak başlık alanı bu örnekte 40 px ve altında ayrıca 16 px boşluk var. Uyarı satırlarında 12 px iç dolgu, aralarında 10 px boşluk bulunuyor. Telefon kartı beş kayıtla 609 px; hesap, açıklama, tarih ve tutar aynı küçük metadata metninde. Ödeme tutarını taramak zorlaşıyor. Buradaki sorun uyarı renginin varlığı değil, her bilginin aynı ikincil satıra yığılması.

**Öneri:** İlk satır önem ikonu + kısa durum + tutar; ikinci satır hesap ve vade/tarih. Uzun açıklama gerektiğinde doğal devam satırı veya açılan ayrıntı olabilir. Uyarı adedi başlıkla aynı hatta; başlık bloğu kendi başına fazla yükseklik ayırmamalı. Aynı önem düzeyindeki kayıtlar liste olarak gruplanabilir; her kaydı ayrı dolgun kutuya çevirmek şart değil. Fakat toplama/gruplama alttaki kayıtları gizlememeli. Tümünü göster ayrı, kısa bir alt eylem olmalı.

**Erişilebilirlik:** Daha kompakt görünüm uğruna uyarı metni küçültülmemeli. Önem yalnız renkten anlaşılmamalı; ikon/metin korunmalı. Tutarın ana satıra taşınması görsel öneridir, finansal işaret veya anlam değişikliği değildir.

## 4. Hesaplar — karşılaştırma için uygun temel, fazla sergileme alanı

![Hesaplar — masaüstü](evidence/design-audit-2026-12-03/01-accounts-1920.png)

[Tablet](evidence/design-audit-2026-12-03/01-accounts-960.png) · [Telefon](evidence/design-audit-2026-12-03/01-accounts-390.png)

**Gözlem:** Masaüstünde kimlik, bakiye/limit ve hesap türü sütunları hizalı; KMH'nin limit/kullanılan/kullanılabilir anlamları korunuyor. Ancak normal hesap satırı yaklaşık 122 px; etkin üst/alt dolgu 20'şer px. Kimlik, dev bakiye ve ayrı hesap türü sütunu çok sayıda kısa etiketi tekrar ediyor. Telefonda sade hesaplar yaklaşık 116 px, KMH yaklaşık 153 px. KMH'nin daha yüksek olması tek başına hata değildir; daha çok bilgi taşır.

**Öneri:** Hesap adı ana kimlik, banka ve tür ikincil satır/rozet; bakiye sağda karşılaştırılabilir hizada. Tekrarlanan Hesap türü/Hesap bakiyesi başlıkları, anlam kaybı olmuyorsa ortak sütun başlığı veya bağlamsal etikete dönüşebilir. Masaüstünde her hesabı büyük metrik kartı gibi sunmak yerine daha sıkı kayıt satırı uygun. Mobilde isim ve tutar sığarsa aynı grup; uzun isim/büyük tutarda doğal yeniden akış. Hesap sahibi bilgisi gerektiğinde ikincil kalmalı; gizlemek ayrıca karardır.

KMH için limit çubuğu ve iki tutar korunmalı; banka/kasa satırıyla aynı yüksekliğe zorlanmamalı. Her türün temel metin ve tutar hattı tutarlı olmalı. İlk aday normal masaüstü satırları yaklaşık 80–96 px olabilir; gerçek veriyle yeniden ölçülmeden hedef diye kilitlenmemeli.

**Erişilebilirlik:** Tüm satır dokunulabilir olduğundan ayrı büyük açma ikonu zorunlu değil. KMH durumunu yalnız çubuk rengi anlatmamalı; mevcut sayısal açıklamalar korunmalı. Uzun hesap ismi ve büyük bakiye ayrıca test edilmeli.

## 5. İşlem formu ve ikonlar — mobil davranış yanlış ölçüye bağlanmış

[Tablet formu](evidence/design-audit-2026-12-03/06-form-960.png) · [Telefon formu](evidence/design-audit-2026-12-03/06-form-390.png) · [Masaüstü formu](evidence/design-audit-2026-12-03/06-form-1920.png)

**Gözlem:** İşlem seçenekleri masaüstünde 32, dokunma emülasyonunda 44 px yüksek. Bunun nedeni `tokens.css` içindeki `(pointer: coarse), (any-pointer: coarse), (max-width:760px)` kuralının seçenek, eylem, giriş ve kompakt kontrolü aynı anda 44 px yapması. Dokunmatik özelliği olan hibrit bilgisayar da bu kurala girebilir. İkonun çizimi büyümese bile etrafındaki çerçeve büyüdüğü için görünür ritim değişiyor. Telefonda tarih/vade/taksit grubu ayrı bir satıra geçiyor; boşluk sorunu yalnız dikey padding değil, araç grubunun yerleşimi de.

**Öneri:** Üç ayrı ölçü tanımlanmalı: ikon çizimi, görünür kontrol, etkileşim hedefi. Yardımcı ikon 16–20 px çizimle, 28–32 px görünür yüzeyde kalabilir; dokunma hedefi ortak 44 px alan içinde düzenlenebilir. Bu görünmez alan komşu kontrolün hedefiyle örtüşmemeli; araç satırının gerçekten yeterli alanı bulunmalı. Her düğmeye otomatik taşan pseudo-element koymak çözüm değildir. Hedef ayrımı mümkün değilse daha büyük görünür kontrol kullanılabilir; karar bileşene aittir.

Aynı eylem grubundaki kontroller eşit yükseklikte olmalı; küçük yardımcı araç ile ana Kaydet düğmesinin tüm sitede eşit görünmesi gerekmez. iOS giriş yazıları 16 px altına indirilmemeli. Form geçişinde yalnız değişen koşul grubu kısa opacity geçişi yapmalı; kartın yüksekliği animasyonla oynatılmamalı. Sabitlik, olağan seçenekler için ortak satır yapısıyla sağlanmalı; hata/açılan detay/uzun metin büyüyebilmelidir. Tüm kartlara aynı min-height verilmemeli.

## Ortak boşluk ve metin önerisi

Aşağıdaki değerler **prototip başlangıç ölçüleridir**, bilimsel optimum veya uygulanmış karar değildir. Önce ilişki seçilir, sonra token atanır. Telefon diye bütün ölçüler aynı katsayıyla büyütülmez/küçültülmez.

| İlişki                           | İlk aday | Kural                                                                 |
| -------------------------------- | -------- | --------------------------------------------------------------------- |
| Sayfa başlığı → kısa açıklama    | 4 px     | Tek kimlik grubu; açıklama bağımsız bölüm gibi ayrılmaz.              |
| Sayfa kimliği → ilk içerik       | 12–16 px | Büyük bir giriş bandı zorunlu değildir.                               |
| Kart kenarı → içerik             | 12–16 px | Kart türü/yoğunluğuna göre ortak varyant; her çocuk ek padding almaz. |
| Bölüm başlığı → ilk içerik       | 8–12 px  | Başlık margin + içerik padding ile iki kez uygulanmaz.                |
| Önceki grup → yeni alt başlık    | 12–16 px | Yeni grup ayırt edilir; kendisinden sonraki içerikle yakın kalır.     |
| Alt başlık → kendi içeriği       | 6–8 px   | Üst taraftaki grup ayrımından küçük olmalı.                           |
| Etiket → giriş/değer             | 4 px     | Yakın anlam ilişkisi.                                                 |
| Kontrol → yardımcı açıklama/hata | 4–6 px   | Hangi alana ait olduğu açık kalmalı.                                  |
| Aynı formun ardışık satırları    | 8–12 px  | Etiket+kontrol tek satır grubu sayılır.                               |
| Bağımsız bilgi grupları          | 16 px    | Ayırıcı gerekiyorsa onun iki yanı ayrıca gelişigüzel büyütülmez.      |
| Eylemler arası                   | 8 px     | Bir grubun bütünlüğü korunur.                                         |
| İçerik → eylem grubu             | 12–16 px | Sağ kolonlu formda aynı alt hat; gereksiz büyük boş footer yok.       |
| Bağımsız sayfa bölümleri         | 16–24 px | Hiyerarşi ihtiyacı varsa 24; her karta otomatik değil.                |

Bu ölçekten bileşenlere **tek bir değer** atanmalı; geliştirme sırasında aynı role keyfi 6/7/10/13 px eklenmemeli. Dar varyantın dış dolgusu azalabilir; metinlerin grup ilişkisi korunur.

Metin hiyerarşisi adayları: sayfa başlığı 24–28/32 px, bölüm başlığı 16/22 px, alt başlık 14/20 px, içerik 14/20–22 px, yardımcı metin 12–13/18 px; mobil giriş 16/24 px. İlk sayı font, ikincisi satır kutusu yüksekliğidir. Sayısal finansal tabloda tutarlar karşılaştırılabilir olmalı; her tutar 27–30 px büyük metrik görünümünde olmamalı. Büyük değer yalnız gerçek sayfa özeti için kullanılmalı. Bunlar yeni bir tipografi değişikliği talimatı değildir; mevcut Inter üzerinden prototipte karşılaştırılacak adaylardır.

### Ortak hesaplama kuralı

```text
G(etiket, değer) < G(aynı grubun öğeleri) < G(bağımsız gruplar)
H(dikey grup) = gerçek metin/kontrol satırları + seçilmiş ilişki boşlukları
H(yan yana sıra) = en yüksek sütun; sütun yüksekliklerinin toplamı değil
H(kart) = üst dolgu + içerik grupları + aralıklar + alt dolgu + kenarlar
Görünür ikon ≠ görünür düğme ≠ etkileşim hedefi
```

Fontun satır kutusu ile harfin görünen mürekkep sınırı aynı değildir; CSS'te 8 px boşluk gözle daha büyük algılanabilir. Bu yüzden yalnız DOM yüksekliği değil, ekran görüntüsündeki optik ilişki de incelenmeli. İki ayrı seviyenin aynı boşlukla ayrılması, küçük piksel değerlerinde bile hiyerarşiyi bozar. Ana ilke sayıyı küçültmek değil, grubu tanınır kılmaktır.

## Kaynaklar neyi destekliyor?

[Fitts (1954)](https://doi.org/10.1037/h0055392) hedef seçimini mesafe ve genişlikle ilişkilendirir; bütün mobil düğmeleri görünür 44 px yapmayı kanıtlamaz. [Wagemans ve diğerleri (2012), Gestalt derlemesi](https://pmc.ncbi.nlm.nih.gov/articles/PMC3482144/) yakınlık ve benzerlikle algısal gruplamayı destekler; kartların tek padding değerine sahip olması sonucunu vermez.

[WCAG 2.2 hedef minimumu, 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) AA seviyesinde 24 CSS px ve belirli istisna/aralık şartlarını tanımlar. [2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) AAA seviyesinde 44 CSS px hedefi ele alır. Bu projede rahat dokunma için 44 px hedef seçilebilir; bu bir ürün tercihi olarak açıkça adlandırılmalı, tüm görünür çerçevelerin zorunlu boyutu diye yorumlanmamalı.

[Metin aralıkları, 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html) kullanıcının metin aralıklarını artırmasına dayanıklılık ister; her kısa arayüz etiketinin varsayılan satır yüksekliği 1,5 olmak zorunda değildir. [IBM Carbon spacing](https://carbondesignsystem.com/elements/spacing/overview/) ortak ölçü sistemi için pratik bir tasarım sistemi örneğidir; deneysel optimum kanıtı değildir. Kaynakların ayrıntılı önceki incelemesi [2 Aralık araştırmasında](KOMPAKT-TASARIM-ANALIZI-2026-12-02.md) bulunur. Bu raporda yeni kullanıcı deneyi yapılmadı.

## Öncelik ve uygulamadan önceki kabul

1. Önce mobil ikon/hedef ayrımı ve kontrol rolleri; sonra başlık–alt başlık–içerik ilişkisini temsil eden tek örnek kart/form.
2. Son 5 işlem, aylık özet, uyarılar ve hesaplar **ayrı yerleşimler** olarak örneklenmeli. Aynı CSS küçültme yamasına dahil edilmemeli.
3. Aynı veri ve ekranla mevcut/prototip karşılaştırılmalı. Kullanıcı tasarım yönünü gördükten sonra site geneline ortak bileşenler üzerinden taşınmalı. Bu rapor kodlama/yayın yetkisi değildir.

Kabul yalnız daha kısa sayfa veya taşmama olmayacak. Kontroller: hesap/tutar/tarihi hızla bulabilme; kritik uyarıyı fark edebilme; aynı rolde tutarlı hizalar; uzun isim/tutar/çok satır/hata/boş durum; dokunma hedeflerinin çakışmaması; klavye/odak; yüzde 200 yakınlaştırma ve metin aralığı artırma; reduced-motion; işlem seçenekleri geçişinde olağan form/listenin zıplamaması. Grafik/uyarılar okunurluk için büyüyebilir. Fiziksel Safari/telefon testi uygulama kabulünde ayrıca gerekli; emülasyon bunun yerine geçmez.

Kod tarafında aynı özelliği farklı dosyalardan yöneten kurallar sadeleştirilmeli; geometriyi bileşen, ortak rol ölçülerini token yönetmeli. Sonradan yeni bir global override dosyası eklemek, bu analizin ortaya çıkardığı temel sorunu tekrarlar.

Uygulama tarihçesi: Bu rapordaki kabul edilen kapsam 4 Aralık 2026 açık uygulama/yayın talimatıyla 1.35.0 içinde uygulandı. Güncel uygulama kuralları TASARIM-SOZLESMESI.md, test/yayın durumu TEST-RAPORU-1.35.0.md içindedir; yukarıdaki analiz bulguları inceleme tarihinin kaydıdır.

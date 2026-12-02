# Kompakt tasarım: kaynak analizi ve ölçü formülü

2 Aralık 2026. Kullanıcı önce bilimsel/standart temelli analiz ve site geneline uygulanabilir formül istedi. Kullanıcının 2 Aralık 2026 uygulama/yayın talimatıyla 1.34 kapsamında kabul edildi. Bu belge araştırma ve karar gerekçesidir; aktif uygulama kuralı TASARIM-SOZLESMESI.md içindedir. Tek aktif sözleşme TASARIM-SOZLESMESI.md olmaya devam eder. Öneri uygulamaya alınırken onun ilgili ölçüleri aynı değişiklikte güncellenecek; paralel iki aktif sistem bırakılmayacak.

## 1. Dayanak ve sınır

Bilimsel çalışmalar gruplama ve hedef seçme davranışını açıklar; her web kartı için evrensel ideal padding veya tüm kullanıcılar için en iyi piksel formülü vermez. Aşağıdaki sayılar bu bulgular ve erişilebilirlik sınırlarıyla uyumlu, ürün için önerilen mühendislik kurallarıdır. Kullanıcı testleriyle henüz optimum oldukları gösterilmedi.

Kaynaklar 2 Aralık 2026 tarihinde kontrol edildi:

| Kaynak                                                                                                                                                                                              | Tür ve desteklediği sonuç                                                                                                                                      | Bu çalışmada kullanımı                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Fitts, 1954, The information capacity of the human motor system…](https://doi.org/10.1037/h0055392), Journal of Experimental Psychology 47(6), 381–391                                             | Deneysel motor kontrol çalışması; hareket mesafesi ve hedef genişliği hedef seçme performansını etkiler. Bibliyografik bilgiler Crossref üzerinden doğrulandı. | Kompaktlık için tıklama hedefini sınırsız küçültmemek; mesafeyi ve hedefi birlikte ele almak. Belirli bir web düğmesinin optimum 32/36/44 px olduğunu kanıtlamaz. |
| [Wagemans ve diğerleri, 2012, A century of Gestalt psychology in visual perception: I](https://pmc.ncbi.nlm.nih.gov/articles/PMC3482144/), DOI [10.1037/a0029333](https://doi.org/10.1037/a0029333) | Hakemli bilimsel derleme; yakınlık ve benzerlikle algısal gruplama. Tam metnin ilgili yakınlık bölümü incelendi.                                               | Bir etiket ile değeri birbirine, iki bağımsız bölümden daha yakın tutulmalı. 4/8/16 oranını makale zorunlu kılmaz; bu oran ürün kararıdır.                        |
| [WCAG 2.2 — 2.5.8 Target Size Minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)                                                                                        | AA ölçütü, istisnalarla birlikte en az 24 × 24 CSS px veya ilgili aralık koşulu.                                                                               | Genel tıklama hedefi için alt güvenlik sınırı. 24 px her yerde ideal/rahat anlamına gelmez.                                                                       |
| [WCAG 2.2 — 2.5.5 Target Size Enhanced](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html)                                                                                      | AAA ölçütü, istisnalarla birlikte 44 × 44 CSS px.                                                                                                              | Dokunmatik arayüz için 44 px hedefi ürün tercihi olarak korumak. Bunun bütün masaüstü düğmeler için AA zorunluluğu olduğu söylenmez.                              |
| [WCAG 2.2 — 1.4.12 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)                                                                                                     | Kullanıcı satır aralığını 1,5; paragraf sonunu 2; harf aralığını 0,12; kelime aralığını 0,16 katına değiştirdiğinde içerik/işlev kaybı olmamalı.               | Kompakt tasarımı sabit yükseklikle metin kırparak elde etmemek. Bu ölçüt varsayılan bütün satır aralıklarının 1,5 olması gerektiğini söylemez.                    |
| [IBM Carbon — Spacing](https://carbondesignsystem.com/elements/spacing/overview/)                                                                                                                   | Uygulamalı kurumsal tasarım sistemi; 2/4/8 katları ve adlandırılmış ortak aralık tokenları. Hakemli bir deney değildir.                                        | Piksel değerlerini her bileşende yeniden seçmek yerine sınırlı ortak ölçek ve roller kullanmak.                                                                   |

## 2. Mevcut üründeki sorun

Kanıt kapsamı kullanıcının paylaştığı ekran görüntüleri ve mevcut token/CSS kaynaklarıdır. Canlı hosting ziyaret edilmedi; bu çalışma sitenin bütün akışlarında tamamlanmış bir kullanılabilirlik veya erişilebilirlik denetimi değildir.

1. İşlem seçenekleri ve eylemler: Görsellerde kontroller çevresindeki dikey alan fazla. Ortak kontrol tokenı 44 px; mouse ile kullanılan masaüstü de dokunmatik ölçüyü alıyor. Hedef ve görünür kutu ayrımı gerekli.
2. Cari üst kartı ve tek metrik: Az sayıda metin satırı büyük yüzey içinde kalıyor. Ortak panel dolgusu 24 px, bölüm aralığı 24 px. Bunlar kaynak kod değerleridir; ekran görüntüsündeki her kartın ölçülmüş computed padding'i olduğu iddia edilmez.
3. Aylık Özet: Başlık, alt başlık ve içerik arasında biriken boşluklar okunur gruplamadan fazla dikey uzama oluşturuyor. İç içe margin, padding ve gap aynı sınırda toplanmamalı.
4. Kullanıcılar: Önceki incelemede boş düzenleme hostuyla son-çocuk CSS kuralı çakışması bulundu. Bu, yoğunluk tercihinden ayrı bir yerleşim hatasıdır; genel küçültmeyle örtülmemeli.
5. İşlem değiştirme: Kullanıcı birkaç piksel sıçrama bildiriyor. Aynı viewport içinde ölçüm yapılmadan kesin neden veya giderildiği iddia edilmez. Aynı mantıksal satırlarda ortak yükseklik/boşluk gerekir.

## 3. Ana formül

Bütün değerler CSS pikselidir; cihaz ekran görüntüsünün fiziksel pikseliyle karıştırılmaz.

```text
b = 4                                  temel ölçü birimi
Q(x) = b × ceil(x / b)                  yukarı doğru 4 px ızgarasına oturtma
L(f, r) = Q(f × r)                      metin satır kutusu yüksekliği
G(k) = b × 2^k, k ∈ {0, 1, 2}          4 / 8 / 16 px ilişki boşluğu
Hkontrol = Q(max(T, L + 2p + 2B, I + 2p + 2B))
```

- f: yazı boyu. r: metin rolünün satır yüksekliği oranı.
- T: kullanım biçimine göre hedefin minimum yüksekliği; genişlik de ilgili hedef sınırını sağlamalı.
- p: asgari iç dikey dolgu; B: tek kenar kalınlığı; I: varsa ikon yüksekliği. İkon yoksa o terim çıkarılır.
- Q ile oluşan artan alan ortalanır; yazıya fazladan ayrıca üst/alt margin eklenmez. 4 px ızgarası dış kutu/token düzenidir; fontun optik hizası ve 1 px border için ayrı istisnalar olabilir.
- Bu proje formülü bilimsel bir yasa veya evrensel optimum olarak adlandırılmaz.

### Metin rolleri

| Rol                                           | f / r        | Hesaplanan L |
| --------------------------------------------- | ------------ | ------------ |
| Sayfa/cari adı                                | 27 px / 1,15 | 32 px        |
| Mobil sayfa başlığı                           | 24 px / 1,25 | 32 px        |
| Bölüm başlığı                                 | 16 px / 1,25 | 20 px        |
| Alt başlık, kısa arayüz metni, masaüstü giriş | 14 px / 1,4  | 20 px        |
| Alan etiketi/yardımcı kısa metin              | 12 px / 1,33 | 16 px        |
| Çok satırlı açıklama/uzun hata                | 14 px / 1,5  | 24 px        |
| Mobil giriş                                   | 16 px / 1,4  | 24 px        |
| Büyük finansal değer                          | 30 px / 1,2  | 36 px        |

Bunlar mevcut yazı hiyerarşisini temel alan önerilerdir; okunurluk yalnız formülle doğrulanamaz. Başlıklar sırf alan kazanmak için küçültülmez. Uzun metin doğal sarılır; n satır için metin yüksekliği n × L olur, kutunun toplam yüksekliği gerektiğinde artar. Kullanıcı metin aralığını büyüttüğünde bu değerler kilit değildir.

### Boşluğun rolü

| İlişki                    | G     | Örnek                                            |
| ------------------------- | ----- | ------------------------------------------------ |
| Çok yakın anlam ilişkisi  | 4 px  | Etiket–kontrol, metrik etiketi–değer, ad–rozet   |
| Aynı grup içi             | 8 px  | Başlık–içerik, yan yana düğmeler, form satırları |
| Bağımsız grup/kart sınırı | 16 px | İki bölüm, işlem kartı–hareket listesi           |

İlişkili öğeler için G(0), aynı grubun devamında G(1), ayrı grupta G(2) seçilir. Yazı büyük diye otomatik olarak daha büyük çevre boşluğu verilmez; büyük yazı kendi L değeriyle yer kaplar. Başlık ve komşu içerik arasındaki boşluğu yalnız parent gap veya tek bir spacing rolü yönetir; iki taraflı margin ve parent gap üst üste toplanmaz.

## 4. Kontrol ve menü ölçüleri

B = 1 px varsayımıyla:

| Görev                                                   | T     | p            | Sonuç                                  |
| ------------------------------------------------------- | ----- | ------------ | -------------------------------------- |
| Masaüstü işlem seçeneği, kompakt ikon, kısa menü satırı | 32 px | 4 px         | L=20, I≤20 ise 32 px                   |
| Masaüstü Kaydet/Vazgeç gibi ana eylem grubu             | 36 px | 4 px         | 36 px; aynı gruptaki düğmeler eşit     |
| Masaüstü metin/seçim girişi                             | 40 px | 8 px         | 40 px                                  |
| Dokunmatik kontrol                                      | 44 px | Rolle uyumlu | En az 44 px; mobil L=24, p=8 ile 44 px |

Masaüstü yalnız ekran genişliğiyle tanımlanmaz: iPad geniş olsa da dokunmatiktir; karma girişli cihazlarda dokunma güvenliği korunur. İkon çizimi 16–20 px olabilir, fakat tıklanabilir hedef bu çizim kadar küçük yapılmaz. Küçük görünen ikonun hedefini büyütmek komşu hedeflerle görünmez çakışma yaratmamalı. Çok satırlı menü öğesi doğal olarak büyür. Açılır menü yüzeyinde rol gereği gereken kenar/güvenli alan da hesaba katılır.

## 5. Kutu, başlık ve bölüm hesabı

Standart kompakt yüzey için Pv = 3b = 12 px dikey, Ph = 4b = 16 px yatay iç dolgu önerilir. İç içe kartlar her katmanda yeniden Pv eklemez; yalnız gerçek ayrı yüzey kendi dolgusunu taşır.

```text
Htek_sütun = Q(2Pv + 2B + Σ Hi + Σ Gi)
Hyan_yana  = Q(2Pv + 2B + max(Hsol, Hsağ))
Hbaşlık_grubu = Σ(nj × Lj) + Σ Gi
Halan_grubu = Letiket + G(0) + Hkontrol
```

- Hi doğal içerik/grup yüksekliğidir; sabit dev bir min-height değildir.
- Sütunların iç boşlukları kendi Hi hesabındadır; aynı boşluk tekrar dışarı eklenmez.
- Başlık, metin, ikon, grafik ve tablo kendi rollerini kullanır. Grafik yüksekliği bu metin formülüyle rastgele küçültülmez; grafik etrafındaki fazla dolgu sadeleşir.
- Ekran daralınca iki sütun tek sütuna dönüşüyorsa toplam formül kullanılır. İki sütun sığmıyorken küçücük alanlara zorlanmaz; tablet için sağ etki sütunu okunur genişlik bütçesiyle kontrol edilir.

Örnek 1 — Toplam alacak: Etiket L=16 + aralık 4 + değer L=36 = 56 px içerik. Pv=12 ve B=1 ile Q(56+24+2)=84 px kutu. Aynı varsayımsal içerik Pv=24 ile 108 px olur; fark 24 px'dir. Bu hesap mevcut ekranın ölçülmüş yüksekliği veya bütün metrik kartları için zorunlu 84 px değildir.

Örnek 2 — Cari üst bilgi: Tek satır ad L=32 + aralık 4 + rozet kutusu 20 = 56 px grup. Geri düğmesiyle yan yana grubun yüksekliği max(56, hedef yüksekliği) olur; normal koşullarda aynı 84 px dış kart hesabı çıkar. Ad iki satıra sarılırsa formül doğal olarak büyür; metin kesilmez. Karşı taraftaki bakiye grubu daha yüksekse max hesabını o belirler.

Örnek 3 — Form alanı: Etiket L=16 + aralık 4 + giriş 40 = 60 px. Aynı form satırındaki bütün alanlar aynı etiket satırı sayısını ve kontrol ölçüsünü kullanır. Bir etikette iki satır gerekiyorsa o satırın diğer alanları da buna göre hizalanır.

Örnek 4 — Aylık Özet: Başlık L=20 ile takip eden alt başlık L=20 arasında 8 px kullanılır. Bu yalnız 48 px'lik başlık grubudur; grafik, metrikler ve açıklamalar ayrı içerik olarak toplam hesaba eklenir. Bütün özet kartı 48 px'e sabitlenmez.

## 6. Sabitlik ve istisna politikası

- Satış/Tahsilat gibi aynı bağlamdaki normal seçenekler için ortak başlık, değerler, kaynak/koşul ve etki/eylem satırları tanımlanır. Satır yüksekliği o bağlamda desteklenen normal varyantların ihtiyacına göre ortak belirlenir. Bir kontrolün gerekmemesi tüm kartın birkaç piksel daralmasına neden olmamalı; olmayan işlev için sahte kontrol gösterilmez.
- Kaydet/Vazgeç son içerik satırının alt hattını izler. Önizleme/hata/başarı yüzeyi kısa durumlar arasında aynı rol ölçüsünü korur. Gerekli uzun hata ve açıklama doğal büyüyebilir.
- İşlem türü değişirken yalnız değişen alanlarda 150–180 ms opacity; height, padding veya gap animasyonu yoktur. Reduced-motion desteklenir. Normal durum geçişinde kart altı ve liste üstü aynı viewport içinde en fazla 1 CSS px sapabilir.
- İstisna ancak içerik, erişilebilirlik veya dokunma gereğiyle ve adlandırılmış rolle kabul edilir. Grafik ve uzun hata gibi içerikleri sırf formüle uydurmak için kesmek, overflow:hidden ile saklamak veya sayfa zoom'unu küçültmek kabul edilmez.

## 7. Uygulama ve kabul planı

1. Aynı veri/viewport/zoom ile cari üst kartı, metrik, aylık özet, yeni/düzenlenen işlem, kullanıcı listesi ve menülerde mevcut computed ölçüleri kaydet. Kullanıcının görsellerini hedeflenen sorunlar için referans al; farklı çözünürlüklü resimleri piksel farkı kanıtı olarak karşılaştırma.
2. Önce boş host/CSS çakışması gibi yapısal hataları gider. Ardından tokens.css ve layout-tokens.css ile ortak shadcn/Tailwind bileşenlerindeki ölçüleri tek rol sistemine bağla. Sabit h-11 ve CSS min-height kuralları tokenlarla çelişmemeli.
3. Sözleşmenin mevcut tüm kontroller 44 px, panel 24 px, bölüm 24 px gibi ilgili hükümlerini bu kabul edilen rollerle değiştir; farklı sayfalarda eski yoğunluk kalmamalı. POS üstte/ziyaret günleri altta, tablet form ve liste yerleşimi notlarını birlikte uygula.
4. Aynı koşullarda önce/sonra ölç: kutu yüksekliği, kaydırma mesafesi ve ilk ekranda görünen anlamlı kayıtlar. Yüzdeyle genel bir küçültme hedefi dayatma; içerik başına formül ve rol tutarlılığını kontrol et.
5. 320/390 px telefon, tablet dikey/yatay, 1280/1440 px masaüstü; touch/mouse, uzun Türkçe etiket, büyük para, hata/başarı, klavye, %200 zoom ve WCAG metin-aralığı override durumlarını kontrol et. Finansal veri tablosunun gerekçeli yerel kaydırması, sayfa geneli taşma ile karıştırılmamalı.
6. Aynı görevleri temsil eden küçük kullanıcı karşılaştırmasında kayıt tamamlama, hata/tıklama kaçırma ve okuma güçlüğünü izle. Bu yapılmadan yeni yoğunluğun bilimsel olarak optimum veya kullanıcılar için daha hızlı olduğu iddia edilmez. Fiziksel cihaz kontrolü ayrıca raporlanır.

Sonuç: öneri daha az dikey boşluğu tipografi, semantik yakınlık ve kullanım hedefine bağlar. Bilimsel dayanak ilkeleri açıklar; formül tutarlı uygulama sağlar; gerçek ekran ve kullanıcı doğrulaması sayısal seçimin uygunluğunu sınar.

## 8. Uygulama ayrıntısı — dekoratif kenar

1.34 uygulamasında iç geometri 4 px ızgarasına oturur; panelin 1 px dekoratif kenarı bu ızgaranın dışında hesaplanır: dış H = Q(2Pv + içerik + aralıklar) + 2B. Bu nedenle yukarıdaki ilk öneride dış kenarı da yuvarlayan 84 px metrik örneği, aynı varsayımlarla uygulamada 82 px dış ölçüye karşılık gelir. Kontrolün border-box boyutu ise hedef boyutuna dahildir. Bu optik kenar ayrıntısı aktif sözleşmede açıkça kaydedildi; metin, hedef boyutu veya biriken boşluk için gizli istisna değildir.

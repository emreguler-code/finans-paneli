# İşlem ekranlarını ortak düzene taşıma — analiz ve uygulama kaydı

30 Kasım 2026. Kullanıcının kaynak incelemesi ve öneri isteği üzerine hazırlanmıştır. Kodlama/yayın talimatı değildir; TASARIM-SOZLESMESI.md henüz değiştirilmez. Cari ekranı için 1.31.0 sonrasında not edilen üç/dört satır kararları da henüz uygulanmamıştır. Bu plan onları hedef kabul eder. Canlı hosting ve çalışan yeni ekran görsel denetimi yapılmadı; bulgular yerel kaynak incelemesine dayanır.

## Mevcut durum

- AccountPage.jsx hem banka/kasa hem kredi kartı ekranını yönetiyor. Hareket sıralaması useScopedState ile date-asc başlıyor; hesap/kart envanteri name-asc. Hareketler ortak Ledger kullanıyor. Satır ekleme/düzenleme yüzeyi mevcut ama Ledger creating=false ile başlıyor, dolayısıyla yeni işlem kendiliğinden açık değil.
- Cari formları EventForm üzerinden PartyEntryForm'a ayrılıyor. Cari dışı EventForm kendi alan/bölüm yapısını taşıyor; yeni üç satırlı düzen yalnız cari CSS'i kopyalanarak burada sağlanamaz. EventForm context.inline durumunda işlem seçimini boş başlatabiliyor.
- Hesap/kart hareketlerinde sıralama anahtarı period_date || event_date; görünür hareket tarihi event_date. Dönem tarihi ile işlem tarihi farklıysa kullanıcı görünen tarihler sıralı değilmiş hissine kapılabilir.
- VehiclesPage.jsx hareketleri zaten date-desc, aynı gün id ile sıralıyor. Tablo Tarih / Kayıt-Tür / Tutar-Ödeme / eylem yapısında. “Kayıt tarihi sırasıyla” metni record.date alanının anlamını açık anlatmıyor; poliçede bu alan başlangıç tarihi olabiliyor.
- Araç kayıtları TrackingDialog ve RecordHost kullanıyor. Düzenleme host'u hareketin içinde de bulunuyor; bu yüzden ortak üst form hedefi araçta ayrıca uygulanmalı. Araç türlerine özgü poliçe, bakım kilometresi, geçerlilik ve tahmini tutar alanları var.

## 1. Ortak işlem formu

Yeni kayıt yetkili ve aktif bir hesap/kart/araç detayının hareket görünümünde varsayılan açık. Tüm kayıtların listelendiği envanter ekranına bağlamsız açık hareket formu eklenmez. Aynı anda tek düzenleyici; düzenlemede hedef liste satırı salt okunur seçili kalır.

Yeterli genişlikte üç sabit ana satır:

1. Başlık, işlem türleri; sağda bağlama uygun tarih/vade/taksit araçları. Desteklenmeyen tarih/taksit özellikleri sırf üç ikon olsun diye eklenmez.
2. Açıklama/işlem adı, etiket veya anlamlı kısa alan, ana tutar. Ortak etiket ve 44 px kontrol hattı.
3. İşleme uygun kaynak/hedef, anlık ödeme veya diğer zorunlu bağlantılar. Minimal aşağı ok diğer ayrıntıları açar.

Düzenlemede dördüncü satır değişiklik gerekçesi. Vazgeç ve Kaydet/Güncelle sağ etki bölümünün altında, son satır hattında. Opsiyonel ayrıntılar açıldığında eylemler alt hattı takip eder. Etki metni iç ayırıcı çizgiler üretmez. İlk açılış otomatik klavye/odak ve sahte kirli taslak oluşturmaz. Dar ekranlarda üç mantıksal grup okunabilir biçimde alt alta akar; fiziksel üç satıra sığdırmak için alan/harf küçültülmez.

Hesap/kart/araç kimlik bilgisi ekleme/düzenleme ayrı görevdir: aynı alan sistemi, hizalama ve düğmeler kullanılır; sahte işlem tutarı/finansal etki veya gerekçe gerekmeyen kayda zorunlu dördüncü satır eklenmez.

## 2. Hesaplar

Öneri: hareket varsayılanı işlem tarihi/saat yeniden eskiye; aynı anda id azalan. Envanter ad A–Z kalır. Kullanıcının bilinçli seçtiği sıralama korunur; önceki otomatik date-asc tercihi ile açık kullanıcı tercihi mevcut saklamada ayırt edilemiyorsa geçiş stratejisi uygulama öncesinde belirlenir. Bütün yerel tercihleri silmek çözüm değildir.

Hareket sütun önerisi: Tarih / İşlem / Açıklama / Etiket / Karşı taraf-hesap / Tutar / Bakiye. Ekleyen bilgisi seçili satır ayrıntısında; denetim verisi kaybolmaz. Hesabın kendi adı her satırda tekrarlanmaz. Hesap bakiyesi gerçek kronolojik hareketlerden hesaplanır; görünüm sıralaması değişince yeniden toplanmaz. Virman yalnız ilgili hesap yönündeki etkiyle gösterilir.

Yeni işlem önerisi Harcama; hesap zaten seçili. Karşı hesap yalnız Virman'da; cari bağlantısı ilgili işlemde. Tahsilat, Harcama ve Virman arasında geçiş aynı ana form yüksekliğini korur. Varsayılan Harcama bu planın önerisidir, kullanıcının önceki cari varsayılanı onayı sayılmaz.

## 3. Kredi kartları

Öneri: envanter kart adı A–Z. Ekstre ve Dönem içi hareketleri görünen işlem tarihi/saat yeniden eskiye. Kartın dönem tarihi dönem üyeliği/filtre için korunur; işlem tarihi farklıysa seçili satırda ayrıca gösterilir. Gelecek Dönem listesinde sıradaki yükümlülüğü görmek için dönem/taksit tarihi eskiden yeniye önerilir; açık “Dönem tarihi” etiketiyle cari listeden bilinçli ayrılır. Genel yeniden-eskiye kararı bu istisnayı henüz onaylamış sayılmaz.

Sütun önerisi: Tarih / İşlem / Açıklama / Etiket / Taksit-dönem / Tutar / Kart borcuna etki. Doğru tarihsel kart borcu üretilmiyorsa Bakiye sütunu uydurulmaz. Güncel kart borcu üst özette kalır. İşaretin kart borcunu artırıp azaltma anlamı açık olur; kasa alacak/borç renkleri körlemesine taşınmaz.

Yeni işlem varsayılanı Harcama önerilir; mevcut kart kilitli. Kart ödemesi seçilince kaynak hesap görünür; harcama için ikinci kez nakit çıkışı oluşturulmaz. Taksit ve dönem seçenekleri mevcut API kurallarıyla sınırlıdır. Ekstre kesimi ayrı görevdir; otomatik açık harcama formunun yerine geçmez.

## 4. Araçlarım

Öneri: envanter plaka A–Z (ayrı tercih); seçili araç İşlemler görünümünde hareketler işlem/başlangıç tarihi yeniden eskiye. Aynı gün mevcut id bağlayıcısı korunur; kaydı oluşturma tarihiyle işlem tarihi karıştırılmaz. Özet takibi veya yaklaşan bakım kartlarında vade/yaklaşan kilometre önceliği korunur.

Sütun önerisi: Tarih / İşlem türü / Açıklama-servis / Kilometre veya geçerlilik / Tutar / Ödenen-kalan / eylemler. Ekleyen bilgisi varsa ayrıntıda; olmayan veri üretilmez. Araç gideri cari bakiye değildir.

Yeni kayıt varsayılanı Bakım önerilir; mevcut araç seçili. İlk satır kayıt türleri/tarih araçları; ikinci satır işlem adı/servis/tutar; üçüncü satır türe göre km veya geçerlilik ile ödeme bağlantısı. Poliçe, vergi, muayene ve bakım zorunlulukları asla yalnız ok altında gizlenmez. Sığmayan zorunlu alanlar üç mantıksal grubun responsive akışında gösterilir; katı yükseklik veri girişinden üstün tutulmaz.

Tahmini tutar ödeme veya kesin borç sayılmaz. Mevcut ödeme hareketi bağlanır; aynı gider ikinci kez yaratılmaz. Düzenlemede bağlar ve önceki ödemeler korunur. Üstte tek düzenleme kartına taşınırken hareketin içindeki eski RecordHost düzenlemesi kaldırılır.

## 5. Ortak liste ve gezinme davranışı

Arama/filtre, sıralama, PDF/CSV aynı liste araç bölgesinde. Dışa aktarım görünür seçimin kapsamı ve sırasıyla uyumlu; tam veri/özet anlamları açık. Seçili satır tek sol vurgu ve kompakt eylemler. İptal önizlemesi ve değişiklik geçmişi cari ekranındaki ortak bileşeni izler. Son hareket/uyarı tıklaması doğru hesap, kart sekmesi-dönemi veya araç kaydına gider, satırı seçer; kayıt modalı açmaz. Hedef eski/filtre dışında ise görünür kılınır. Tarih sabitleme hatası ortak tarih altyapısında çözülmeden diğer ekranlara yeni “Bugün” kopyaları eklenmez.

## Uygulama sırası ve kabul

1. Önce gerçek gün/demo verisi ayrımı: API doğrulaması, varsayılan tarih, başlık ve göreli etiketler birlikte. Eski kayıtlar veya demo modu silinmez.
2. Ortak form gövdesi/eylem alanı: cari üç/dört satır ve varsayılan işlem+açık form. Finansal mantık bağlama özgü kalır.
3. Ortak Ledger kullanan hesap ve kart ekranları; dönem üyeliği ve sıralama ayrılır.
4. Araç kayıtları üst form ve ödeme bağlantıları; envanter metadata formları aynı kontrol sistemine uyarlanır.
5. Sözleşme uygulama talimatıyla güncellenir; eski aktif kurallar çelişkili bırakılmaz.

Kabul: masaüstü/tablet/dar mobil; tüm işlem geçişleri; uzun ad ve büyük tutar; üç ana grup ve gerekçe; kaynak zorunluluğu; boş/temiz/kirli taslak; sağ alt eylem hattı; tüm kayıt/düzenleme/iptal ve geçmiş; yeniden-eskiye görünümde tarihsel bakiye; kart dönem/taksit/iade/ödeme; araç tahmin ve gerçek ödeme ayrımı; gerçek gün/gece yarısı; rol/aktif-pasif erişimi. Zorunlu finansal/API/migrasyon/yedek ve çapraz tarayıcı kabulü korunur. Fiziksel cihaz yapılmadıysa ayrıca belirtilir.

## 6. Tahsilat ve Ödeme — ek kapsam önerisi

Bu ekran gerçekleşmiş banka/kasa/kart etkilerinin merkezidir; Ödeme Planı'ndaki gelecekteki vadelerle karıştırılmaz. Kaynakta date-desc ve cash_effect/card_effect filtresi zaten mevcut. Ortak üç satırlı açık form, gerekçeli dört satırlı düzenleme ve sağ alt eylemler buraya da taşınır. Varsayılan Ödeme önerilir; Tahsilat ve ayrı Virman erişimi korunur. Cari seçimi ödeme/tahsilatı sessizce satış/alışa çevirmemeli. Ana tutar yapılan ödemenin kendisidir; ikinci şimdi-ödenen alanı tekrarlanmaz. Zorunlu kaynak hesabı ve ilgili personel amacı görünür olur.

Liste: Tarih / İşlem / Açıklama / Cari-karşı taraf / Hesap-kart / Tutar; farklı hesaplar için birleşik bakiye uydurulmaz. Banka/kasa giriş-çıkış/net özeti kart borcundan ayrılır; iç transfer ve kart ödemesi çift sayım üretmez. Ayrıntılı öneriler ve kabul senaryoları SONRAKI-SURUM-NOTLARI.md içinde 30 Kasım Tahsilat ve Ödeme başlığındadır. Bu ek analizdir, uygulama talimatı değildir.

## 7. Kullanıcının son kararı — ortak hareket sütun sırası

Bu bölüm, yukarıdaki ekranlara özel farklı sütun sırası önerilerinin yerine geçer. Kullanıcı cari hareketlerindeki düzenin diğer hareket listelerine de aktarılmasını istedi. Ortak sıra: **Tarih / İşlem / Açıklama / Etiket / Ekleyen / Tutar / Bakiye**. Hesap, kredi kartı, araç hareketleri ve Tahsilat ve Ödeme bu sırayı temel alır; etiket/ekleyen yalnız alan kazanmak için varsayılan olarak ayrıntıya taşınmaz.

Hesap/cari/karşı taraf, kart dönemi-taksit, araç kilometresi-geçerlilik ve ödeme durumu gibi bağlama özgü ek bilgiler ortak sırayı dağıtmak yerine açıklama altındaki ikincil içerikte veya seçili satır ayrıntısında gösterilir. Sütun hizaları, sağa yaslı para, seçili satır vurgusu ve mobil karşılıkları da ortak olur.

Bakiye yalnız seçili hesabın/cari bağlamın doğru hesaplanan bakiyesi varsa gösterilir. Tüm hesapları birleştiren Tahsilat ve Ödeme listesine veya araç kayıtlarına sahte bakiye eklenmez. Kartta doğru tarihsel borç bakiyesi yoksa bu alan uydurulmaz; kart borcu etkisi ayrıntıda/özette açık isimle kalır. Veri modelinde etiket veya ekleyen bulunmayan araç gibi kayıtlar için veri icat edilmez; mevcut veri desteği uygulama öncesi kontrol edilir. Anlamı olmayan sütunun atlanması, kalan ortak sütunların sırasını değiştirmez. Bu karar hareket listeleri içindir; hesap/kart/araç envanter tablolarının görevleri farklıdır.

Durum: kullanıcı tasarım kararı not edildi; tek başına kodlama/yayın talimatı sayılmaz.

## 1 Aralık 2026 — Uygulama durumu

30 Kasım açık kodlama/yayın talimatıyla plan 1.32.0 kapsamında uygulandı. Geçerli kararlar TASARIM-SOZLESMESI.md sürüm 1.32 içindedir; yukarıdaki analiz/öneri paragrafları tarihçedir. Özellikle ekranlara özel ilk sütun sırası önerileri 7. bölümdeki kullanıcı kararıyla değişmiştir. Kaynak yetkisi ve alan desteği korunur: araçta bulunmayan etiket/ekleyen üretilmez, çok hesaplı veya kart bağlamında sahte bakiye yoktur. Yayın sonucu sürüm raporunda kaydedilir.

# Finans 1.36.0

31 Aralık 2026 · Yerel kaynak düzeltmesi · Şema 13 korunur.

## Kapsam

- `public/api/v2/domain.php`: `grossPartyEffect`, `settlementSign`, `partyEffect`, `cashEffect` ve `cardEffect` artık ortak finans domain modülünde.
- `public/api/v2/events.php`: `events` API'si; `limit` 1–200, `offset` ≥ 0, hesap/cari/tür/tarih/arama filtreleri ve `has_more` bilgisi.
- `public/api/v2/finance.php`: eşleştirme/allocation mantığı ortak domain etkilerini kullanır.
- `public/api/index.php` ve `v2/main.php`: yeni modül ve API yolları bağlandı.
- `docs/HOSTING-KURULUM.md`: şema 13 ifadesi düzeltildi.
- `scripts/package-release.py`: Git olmayan ortamda `public/api` ve `database` dosyalarını fallback ile toplar.
- `package.json` / `package-lock.json`: sürüm 1.36.0.
- `tests/finance-integration.py`: pagination, geçersiz limit ve cari filtre kontrolleri eklendi.
- `tests/settings-browser.cjs`: yedek şema beklentisi 13 olarak güncellendi.

## Korunan davranış

Finansal model, şema 13, mevcut `state` yanıtı, izinler ve taslak koruması değişmedi. Gerçek config, oturum, kullanıcı verisi veya yedek pakete eklenmedi; canlı hosting dağıtımı yapılmadı.

## Yayın durumu

GitHub Release `v1.36.0` yayınlandı: https://github.com/emreguler-code/finans-paneli/releases/tag/v1.36.0
CI run `52985775172` başarıyla tamamlandı; tag/commit `9c3675f`, dört varlık ve checksumlar doğrulandı. Canlı hosting dağıtımı yapılmadı.

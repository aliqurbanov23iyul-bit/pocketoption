> QT Terminal full-stack sürümü için QT-Kurulum.md dosyasını izleyin. Aşağıda arşivdeki ilk sürümün notları korunmuştur.

# OXINVO — Ticarət Terminalı Simulyatoru

Azərbaycan dilində hazırlanmış, müstəqil mənbə koduna və orijinal brendinqə malik interaktiv ticarət terminalı interfeysi.

## Yerli işə salma təlimatı

1. Asılılıqları quraşdırın:
   ```bash
   npm install
   ```
2. İnkişaf serverini başladın:
   ```bash
   npm run dev
   ```
   Tətbiq `http://localhost:3000` ünvanında açılacaq.
3. İstehsal (build) yoxlaması:
   ```bash
   npm run build
   ```
4. Məntiq testlərini işlədin:
   ```bash
   npx --yes tsx --test src/utils/tradingLogic.test.ts src/utils/chartMath.test.ts
   ```

## Memarlıq və gələcək inteqrasiya strukturu

- `src/config/branding.ts` — Brend adı, valyuta və simulyasiya bildiriş konfiqurasiyası
- `src/data/sampleAssets.ts` — Nümunə aktiv siyahısı (tam OTC bazası ayrıca inteqrasiya üçün ayrılıb)
- `src/data/assetIconMap.ts` — Müvəqqəti neytral aktiv ikonları (bayraqlar və şirkət loqoları növbəti mərhələdə əlavə olunacaq)
- `src/data/sampleMarketData.ts` — Statik OHLC nümunə məlumatları (real bazar və sintetik qiymət mühərriki üçün əvəzlənə bilən interfeys)
- `src/utils/tradingLogic.ts` & `src/utils/chartMath.ts` — Ticarət və qrafik hesablamaları üçün UI-dan ayrılmış saf məntiq modulları
- `src/assets/icons/iconRegistry.ts` — Orijinal SVG ikon sistemi
- `public/assets/images/mountain-ridge.svg` — Qrafik fonu üçün tünd göy dağ silsiləsi illüstrasiyası

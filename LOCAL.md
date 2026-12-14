# Pocket Option · Qeyri-rəsmi şəxsi simulyator

Node 24 ilə yoxlanılıb. Layihə qovluğunda npm ci və npm run dev əmrlərini icra edin. Ünvan http://127.0.0.1:3228/ . Hazır build dist qovluğundadır. Yalnız yerli HTTP serverdən açın.

## Konfiqurasiya

- src/config/branding.ts — platformName və logo sahələri. İstifadəsinə icazəniz olan şəkli public/assets/images/brand.svg ünvanına əlavə edin və logo dəyərini /assets/images/brand.svg edin. Qeyri-rəsmi simulyasiya yazısını saxlayın.
- src/data/sampleAssets.ts — 100 nümunə aktiv, baza qiymətləri, faizlər və sevimlilər.
- src/data/sampleMarketData.ts — market obyektində volatility, trend, consolidation və seed. Bütün qiymətlər yerli və sintetikdir. Qrafikdəki son qiymət və nəticə eyni funksiyadan gəlir. Heikin Ashi gövdələri ortalanmış qiymətləri, sağdakı etiket isə simulyasiya qiymətini göstərir.
- public/assets/images/backgrounds/ridge.png — yerli dağ fonu. assets/icons və public/assets/sounds — ikonlar və səslər.
- Layihədəki ASSETS.md və GEMINI_PROMPT.md ilkin istinad sənədləridir. Cari mexanizm köhnə nəticə ssenarilərindən istifadə etmir.

## İstifadə

Qrafiki sağa sürüşdürərək əvvəlki şamlara baxın. Siçan çarxı miqyası dəyişir. Son qiymət düyməsi cari şama qaytarır. Xətt üçün bir, düzbucaqlı, trend və Fibonacci üçün iki nöqtə seçin. Eyni anda bir alt indikator paneli göstərilir. Önizləmə etiketli indikatorlar konseptualdır.

İstiqamət düzdürsə, məbləğ və göstərilən faiz qaytarılır. Bərabərlikdə məbləğ geri qayıdır. Əks istiqamətdə ödəniş sıfırdır. Açılışda məbləğ çıxılır. Qiymətlər cihazın saatı və aktivin identifikatorundan asılıdır. Gözləyən sifarişlər brauzerin müşahidə etdiyi ilk uyğun qiymətdə və ya seçilmiş gecikmədən sonra işə düşür. Arxa planda brauzer taymerləri gecikə bilər. Bağlanışda nəzərdə tutulan son anın qiyməti istifadə olunur.

Balans, favoritlər, son 500 nəticə, gözləyən sifarişlər və çəkilmiş xətlər cari səhifə sessiyasındadır. Yeniləmə sessiyanı sıfırlayır. USD və AZN sadəcə virtual vahidlərdir. Real çevirmə yoxdur. Aktivlər üçün stilizə edilmiş nişanlardan istifadə olunur.

## Yoxlama

npm run lint, npm test, npm run build. npm run test:browser üçün Google Chrome quraşdırılmalı və development server açıq olmalıdır. Sınaqlar ayrıca brauzer sessiyasında işləyir. İnternetə yerləşdirmə, hesab girişi və real ödəniş inteqrasiyası yoxdur.

Əlavə yoxlama üçün node settlement-test.mjs işlədin. references/screenshots/oxinvo-*.png hazır Pocket Option ekranlarıdır.

Loqo, avatar və kampaniya kartları şəxsi istifadə üçün göndərilən local-reference.webp şəklindən CSS vasitəsilə göstərilir. Faylda tam istinad kadrı var. İctimai yayıma nəzərdə tutulmayıb. Başlanğıc görünüş AUD/CHF OTC, 2 virtual AZN, 30 saniyədir. M6 görünüşü saniyəlik qiymətləri göstərir.

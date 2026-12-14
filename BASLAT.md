# Serversiz açılış

Arxivi tam çıxarın və AC.html faylını iki dəfə klikləyin. dist qovluğunu onun yanında saxlayın. Node.js tələb olunmur. Yeni build yaratdıqdan sonra serversiz versiyanı yeniləmək üçün node offline-build.mjs işlədin.

## İstəyə görə localhost

# PocketOption • Maliyyə və profil simulyasiyası

Arxivi tam çıxarın. Node.js 24 quraşdırılmış Windows kompüterində BASLAT.cmd faylını açın. Terminal pəncərəsini açıq saxlayın. Digər sistemlərdə layihə qovluğunda `node local-server.mjs` əmrini işə salın. Brauzerdə http://127.0.0.1:3228/ ünvanına keçin. Dayandırmaq üçün Ctrl+C düymələrini basın. Port tutulubsa, əvvəlki serveri bağlayın. dist/index.html faylını birbaşa açmayın.

Hazır dist versiyası üçün npm lazım deyil. Mənbə kodunu dəyişdikdən sonra `npm ci`, sonra `npm run build` işlədin. İnkişaf serveri üçün `npm run dev` istifadə edin. Eyni vaxtda yalnız bir server işlədin.

## Yoxlama

`npm run lint` və `npm test` əmrlərini işlədin. Yerli server açıq ikən ikinci terminalda `node account-test.mjs` işlədin. Chrome və ya CHROME_PATH ilə göstərilən Chromium tələb olunur.

## Simulyasiyanın sərhədləri

Sol menyudakı Maliyyə və sağ yuxarıdakı avatar yeni panelləri açır. Maliyyə tarixçəsi və panel seçimləri yalnız cari sessiyaya aiddir. DV şərti demo vahididir. Maliyyə əməliyyatları ticarət balansını dəyişmir. Real ödəniş, hesabdan çıxış, sənəd yükləmə və dəstəyə mesaj göndərmə yoxdur. Dil, mövzu, indikator və ticarət ekranı seçimləri yerli önizləmədir. Əsas ekranın dili və qrafik dəyişmir.

Yeni kriptovalyuta ikonları cryptocurrency-icons 0.18.1 paketindəndir. Lisenziyalar public/account daxilindədir. İcazəsi təsdiqlənməyən provayder loqoları ümumi ikonlarla göstərilir. Orijinal ticarət ekranındakı köhnə qrafik materiallar ayrıca lisenziyalaşdırılmayıb. Layihə yerli sınaq üçündür.

## Profil və tək fayllı demo

QT-Demo.html faylını ayrıca qovluqda brauzerlə açın. Bu yerli simulyasiyadır. Profil seçimləri brauzer icazə verdikdə qt.profile.v1 açarında saxlanır. Balans və ticarət tarixçəsi cari sessiyaya aiddir. Demo seçimlərinin sıfırlanması onları silmir.

Yenidən yığmaq üçün layihə qovluğunda ardıcıllıqla icra edin.

```sh
npm ci
npm run lint
npm test
npm run build
node offline-build.mjs
node demo-build.mjs
node profile-test.mjs
node profile-links-test.mjs
```

Brauzer sınaqlarında CHROME_PATH dəyişəni ilə Chromium proqramının yolunu göstərə bilərsiniz. account-test.mjs üçün npm run dev ilə 3228 portunda layihəni başladın. profile-test.mjs müvəqqəti boş qovluqda yalnız QT-Demo.html faylını oflayn yoxlayır.

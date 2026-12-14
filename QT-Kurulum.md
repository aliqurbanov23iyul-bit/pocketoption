# QT Terminal | Kurulum ve test raporu

## Mevcut projeyi güncelleme

Orijinal QT-Terminal.zip içindeki QT-Finans klasörünü çıkarın. QT-Guncelle.mjs dosyasını package.json yanına koyun. Node.js 24 ile bu klasörde çalıştırın.

```sh
node QT-Guncelle.mjs
npm ci
npm run sandbox
```

Güncelleyici yalnızca değişen kaynakları ve yeni dosyaları yazar. Önceden düzenlenmiş bir hedef bulursa yazmadan durur. Güncellemeyi yeni açılmış orijinal kopyaya uygulayın. .env ve kişisel veriler taşınmaz. Windows x64 üzerinde güncellemeden sonra BASLAT.cmd de kullanılabilir. İlk çalıştırma npm erişimi gerektirir. Standart kullanıcıyla çalıştırın.

Sandbox, yerel deneme için PostgreSQL ikilisini indirir, yeni bir küme kurar, geçişi çalıştırır ve worker ile web sunucusunu başlatır. PostgreSQL yalnızca 127.0.0.1 üzerinde 55488 portunu kullanır. Vite, 3229 portunu dahili kullanır. Uygulamaya 3228 üzerinden girin. Durdurmak için Ctrl+C kullanın. Aynı klasörde tekrar npm run sandbox ile başlatın.

- Kayıt http://localhost:3228/qeydiyyat.html
- Giriş http://localhost:3228/giris.html
- Terminal http://localhost:3228/terminal.html
- Yönetim http://localhost:3228/admin.html

Yerel yönetici e-postası ve rastgele şifre .qt-local/local.env içindedir. Kullanıcı ve yönetici için ayrı tarayıcı profilleri açın. Aynı profilde giriş yapmak mevcut oturumu değiştirir. .qt-local dizinini paylaşmayın veya silmeyin. Veriler ve yerel sırlar burada tutulur. Sandbox kendi ayarlarını kullanır. Bulut için ayrı yapılandırma gerekir.

## Neon ve Vercel

1. Neon üzerinde boş bir PostgreSQL veritabanı oluşturun. SSL gerektiren bağlantı adresini kullanın. Yerel standart mod için .env.example dosyasını .env adına kopyalayın. Vercel ve worker ortamında aynı değerleri gizli değişken olarak tanımlayın. APP_URL tam site kökü olmalıdır. Önizleme ve üretim için ayrı ayarlar kullanın.
2. DATABASE_URL alanına Neon bağlantı adresini, ADMIN_EMAIL ve ADMIN_PASSWORD alanlarına yönetici e-postası ve uzun benzersiz şifreyi girin. SESSION_SECRET ve TELEGRAM_WEBHOOK_SECRET için ayrı ayrı aşağıdaki komutu çalıştırın.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

3. APP_URL yerelde http://localhost:3228, Vercel üzerinde sitenin HTTPS adresidir. TELEGRAM_BOT_TOKEN BotFather tarafından verilir. TELEGRAM_ALLOWED_USER_IDS alanına izinli sayısal kullanıcı kimliklerini virgülle ayırarak yazın. Bot ayarları olmadan terminal çalışır. Gizli değerleri VITE_ ile başlatmayın.
4. Bağımlılıklar için npm ci çalıştırın. Hazırlanmış ortamda npm run migrate ile server/001.sql, yönetici kaydı, 100 aktif ve altı test senaryosu yüklenir. Yönetici e-postası değiştiğinde geçişi tekrar çalıştırın. İlk hesap kimliği 102848058 olur. PostgreSQL identity normal kayıtlar için birer artar. Geri alınan işlemler veya silinen satırlar boşluk bırakabilir.
5. Vercel proje kökünü QT-Finans olarak seçin. Node 24, Vite, npm run build ve dist kullanılır. api/qt.ts Node işlevi olarak paketlenir. Yerel standart modda npm run build ardından npm start kullanın. Bu mod .env okur. Vercel üzerinde yerel sunucu komutunu çalıştırmayın.
6. Aynı kaynak kodunu sürekli açık bir Node hizmetine kurun. npm ci ardından npm run worker çalıştırın. tsx dahil geliştirme bağımlılıkları gereklidir. Tek kopya ve hata halinde otomatik yeniden başlatma önerilir. Worker açık işlemleri, bekleyen emirleri, dakika mumlarını ve bildirimleri işler. Sunucusuz HTTP istekleri arasında zamanlayıcıların devam etmesine güvenilmez. Worker olmadan oturum yenilendiğinde işlem kapanışları hesaplanır. Bot sonuçları ve arka plan emirleri gecikir.
7. HTTPS site dağıtıldıktan sonra üretim ayarlarıyla npm run webhook çalıştırın. Telegram, /api/qt?telegram adresine POST yapar. Webhook sırrı ve özel sohbet kimliği kontrol edilir. Botta /start ve /signal komutlarını deneyin. Bildirimler açıksa süre sonunda sonuç gönderilir. Bir dakikadan uzun gecikme süresi geçmiş olarak işaretlenir.

## İşleyiş

Orijinal React, TypeScript, Vite, Tailwind, Motion ve grafik çalışma alanı korunmuştur. Eski çevrimdışı QT-Demo.html ve finance-api.mjs yeni uygulamanın giriş noktaları değildir. HTML dosyasını diskten doğrudan açmayın.

Başlangıç bakiyesi 50.000 sanal AZN olarak korundu. Parasal alanlar tam qəpik olarak saklanır. Çekim talebi bakiyeyi ayırır, iptal ve ret iade eder. Depozit yalnızca onayda hesaba geçer. Durum geçişleri koşullu UPDATE ve işlemler içinde yürütülür. Promokod kullanıcı başına tek kullanımlıktır. Kayıp işlem üzerinden varsayılan keşbek yüzde 2 olarak tanımlıdır. Yönetici değiştirebilir. Gerçek para veya kart verisi işlenmez.

Fiyat fonksiyonu aktife ve zamana bağlıdır. Herhangi bir hesaba veya işlem yönüne bakmaz. Terminal aynı fonksiyonu sunucu saatine göre çizim için kullanır. Sonuçları API hesaplar. Bot test amacıyla gelecekteki sentetik örneği okuyabilir. Bu bir piyasa tahmini değildir. Son 480 mum grafikte üretilir. Eski mumlarda performans için daha seyrek örnekleme yapılır. Worker tamamlanan dakika mumlarını yedi gün saklar. Terminaldeki sinyal akışı tüm oturum açmış kullanıcılar için ortaktır. Telegram kimliği gösterilmez. Kişisel bot geçmişi özel sohbetle sınırlıdır.

## Doğrulama

- npm run lint ve npm run build geçti. Vite büyük JS paketi uyarısı verdi.
- npm test ile 22 mevcut test geçti.
- Yerel PostgreSQL üzerindeki ayrılmış şemada kimlik, oturum, rol, 14 yönetim görünümü, bakiye, depozit, çekim, tekrar engeli, promosyon, işlem açılışı ve kapanışı, fiyat eşitliği, OHLC, süreli emir, uzatma, çift işlem, profil ve şifre değişikliği denendi.
- Altı sabit senaryonun altısı geçti. Telegram komutları, butonlar, izin listesi, süre sonu mesajı ve web ile eşleşme taklit Telegram HTTP yanıtlarıyla denendi.
- Chromium 1366×844 ve 390×844 boyutlarında giriş, alış, depozit ve çekim formları, finans, profil, sinyal ekranları ve yönetici girişi geçti. Windows ve fiziksel mobil cihaz denenmedi. Tüm etkileşimlerin veya görsel ayrıntıların kapsandığı iddia edilmez.
- Vercel CLI yerel önizleme yapılandırmasıyla derlendi. Paketlenen Node işlevi içe aktarıldı. Gerçek Vercel dağıtımı, Neon bağlantısı ve canlı Telegram teslimi yapılmadı.

Tekrar test için 127.0.0.1 adresinde bağımsız bir PostgreSQL test veritabanı, .env ve boş 3228/3229 portları gerekir. npx playwright install chromium komutunu çalıştırın veya CHROMIUM değişkenini çalıştırılabilir dosyaya ayarlayın. npm run test:integration yalnızca kendi oluşturduğu qt_test şemasını test sonunda kaldırır. Test sırasında esas worker kapalı olmalıdır.

Sosyal örnekler, ödül kataloğu ve etkinlik kartları orijinal önizleme içerikleridir. Kasa hesaplayıcısı bakiyeyi değiştirmez. Yerel görsel tercihler tarayıcıda tutulur. Açık işlemlere ek olarak son 500 kapalı işlem, kasada son 100 hareket getirilir. Tüm kayıtlar veritabanında kalır. Telegram iletileri ağ hatası sonrasında tekrar gelebilir. Bu kişisel test uygulaması için bağımsız güvenlik incelemesi veya yük testi yapılmadı.

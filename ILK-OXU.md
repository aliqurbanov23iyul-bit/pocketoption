# QT Terminal — tam layihə

Yeniləmələr tətbiq edilib. Orijinal ZIP və QT-Guncelle.mjs lazım deyil. QT-Kurulum.md sənədindəki yeniləmə addımını keçin.

Arxivi çıxarın, Node.js 24 quraşdırın. Windows x64 üçün BASLAT.cmd faylını açın. Alternativ olaraq bu qovluqda npm ci və sonra npm run sandbox işlədin. İlk açılış internet tələb edir. Pəncərəni açıq saxlayın. http://localhost:3228/qeydiyyat.html səhifəsinə keçin. Yerli admin məlumatları .qt-local/local.env daxilində yaranır.

## Kodun icmalı

- src/main.tsx, src/App.tsx, src/Access.tsx və src/session.ts terminal, giriş və idarəetmə interfeysidir.
- api/qt.ts HTTP API, server/001.sql PostgreSQL sxemi, server/migrate.ts ilkin məlumatlardır.
- src/data/sampleMarketData.ts və src/data/sampleAssets.ts ortaq sintetik qiymət mühərriki və aktivlərdir.
- server/db.ts əməliyyatlar, server/bot.ts və server/worker.ts Telegram və fon prosesləridir.
- npm test, npm run lint və npm run build əsas yoxlamalardır. İnteqrasiya testi üçün QT-Kurulum.md sənədinə baxın.
- QT-Demo.html, köhnə sınaq skriptləri və əvvəlki layihə qeydləri müqayisə üçün saxlanılıb. Əsas tətbiq serverlə işləyir.
- Neon, Telegram və Vercel üçün şəxsi açarlar daxil edilməyib. .env.example şablonundan istifadə edin. Canlı inteqrasiyalar yoxlanılmayıb.

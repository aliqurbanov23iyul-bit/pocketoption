# OXINVO — frontend implementation brief

Use the attached ZIP. All short SVG references resolve relative to assets/icons/. Expand braces into individual names. Do not rename files.

## 1. Scope

Build an independent OXINVO visual simulator in Azerbaijani. Use semantic HTML, CSS and vanilla ES modules, local sample data only. No order execution, credentials, deposits, API, backend, database, streaming or pricing engine. Keep “Virtual balans — real pul deyil” visible on every account view.

## 2. Look

Fit one viewport, dense controls and thin outlines. Use supplied files in place of emoji or remote icon libraries. Never embed the reference platform. Read ASSETS.md and open ICON_PREVIEW.html before coding.

## 3. Tokens

Header #1C202E, rails #1E2131, controls #23283B, pane heading #2A3144, muted #8EA5C0, white primary, #32AC41 buy, #F3382C sell, #3099F5 accent. Suggested chart #191D2E, popup #262C41 and grid rgba(142,165,192,.10).

## 4. Type

Noto Sans, Arial, sans-serif. Body 14/19.6, labels 12/16, left rail 11/14, right 12/15, amount 600 14, actions 700 14/16, balance 18/18. Tabular numbers.

## 5. Grid

At 1275×686 use a 60px header. Below it use 90px left, minmax(0,1fr) chart, 24px sentiment, 160px ticket, 0 or 330px drawer, 90px right. Resize canvas on drawer changes. No desktop page scroll.

## 6. Header

Use navigation/oxinvo.svg at 32px, wordmark, trading/favorite.svg, flexible space, optional seasonal art, QT Demo USD 50,000.00, settings/refresh.svg, finance/wallet.svg and profile/avatar.svg with status dot. No real balances.

## 7. Accounts

Open a compact bordered dropdown below the balance. Selected QT Demo, currency, reset and disabled QT Real preview. Close on Escape or click outside. Never accept money.

## 8. Left rail

Use navigation/{trading,finance,profile,market,activities,chat,help,collapse}.svg in order. Labels Ticarət, Maliyyə, Profil, Bazar, Fəaliyyətlər, Söhbət, Yardım. Center 24px glyphs above labels. Blue badge with notifications/bell.svg. Active white, hover white. Bottom collapse.

## 9. Left drawers

Compact stacked cards beside rail. Trading lists quick, shares, MT4, MT5 mock accounts. Finance uses finance/{deposit,vault,withdraw,history,cashback,promo}.svg. Profile uses profile/{avatar,loyalty,security,friends}.svg plus history. Market shows rewards and gems. Activities show tasks, gifts, tournaments, achievements. Help offers support, guides, reviews, apps and community. Use profile/{tasks,gift,trophy,support,guide}.svg.

## 10. Right rail

navigation/{trades,signals,social,express,pending,hotkeys,fullscreen,expand}.svg. Localized labels with ellipsis. Counter for open examples. Repeat click closes, another switches drawer.

## 11. Drawer

330px width, 40px centered header, settings/list.svg, horizontal tabs with blue underline. Support empty, loading, populated and disabled states.

## 12. Backdrop

Use assets/images/backgrounds/ridge.png center 35% / cover. Do not add a second strong overlay to the already dark image. Maintain low contrast snow ridges above shadow valleys. Draw grid, scale, expiry and price guides on separate layers.

## 13. Chart adapter

Render static OHLC fixtures on DPR-aware Canvas. Provide setData, setType, setInterval, resize, addMarker, removeMarker, setCurrentPrice. Handle ResizeObserver. Never generate prices.

## 14. Line

Thin muted blue path, translucent fill, cyan endpoint with halo, horizontal guide and blue right-axis pill. Leave room to right for chart/expiration-flag.svg.

## 15. Candles

Rectangular green and red bodies with fine wicks, even gaps, highs and lows, configurable preview colors. Support bars and Heikin Ashi using separate sample fixtures.

## 16. Toolbar

Inset 20px left, 22px top. Asset switch then chart/{chart-line,indicators,drawing,layout}.svg and settings/more.svg in 34–36px buttons. Clock UTC+4 and settings/settings.svg below.

## 17. Assets

580px suggested popup. Valyutalar, Kriptovalyutalar, Əmtəələr, Səhmlər, İndekslər, Sevimlilər, Cədvəl. Use finance/currency.svg, trading/{crypto,commodities,stocks,indices,favorite,expiry}.svg. Right search settings/search.svg, sorting, rows with two overlapping flags and payout. AUD/CAD OTC uses flags/aud.svg and flags/cad.svg. Also EUR/USD, AUD/CHF, CAD/JPY, EUR/HUF, GBP/USD. Search, sort and star locally.

## 18. Types

Four tiles chart/{chart-line,chart-candles,chart-bars,heikin-ashi}.svg. Xətt, Şamlar, Barlar, Heikin Ashi. Intervals S5 S10 S15 S30 M1 M2 M3 M5 M10 M15 M30 H1 H4 D1. Timer, area, auto-scroll toggles, custom colors.

## 19. Indicators

Use chart/indicators.svg as trigger. Build one row per file under assets/icons/indicators/ in the manifest below. Expand ATR, ADX, CCI, MACD, RSI and OsMA correctly. Allow add, edit, remove using settings/edit.svg and settings/delete.svg. Illustrations only.

## 20. Drawing

chart/{horizontal,vertical,ray,fibonacci,fibonacci-fan,trend,parallel,rectangle,pitchfork,crosshair}.svg. Select tool, color and thickness, preview on overlay, remove.

## 21. Ticket

10px horizontal padding. Stack Vaxt, Məbləğ, Ödəniş, ALIŞ, SATIŞ. Input bg #1E2335, help notifications/info.svg. Example 00:00:03, $10, +92%, +$19.20.

## 22. Duration

trading/expiry.svg at 16px. Local HH:MM:SS picker with settings/plus.svg and settings/minus.svg, presets S3 S15 S30 M1 M3 M5 M30 H1 H4. Update expiry guide.

## 23. Amount

trading/{amount,calculator,backspace}.svg. Local keypad 789 / 456 / 123 / decimal 0 backspace, clear, presets and keyboard support. Validate virtual units.

## 24. Sentiment

In 24px strip draw narrow rounded vertical green/red segments, tiny percentages, predefined transitions. Label as sample.

## 25. Actions

trading/buy.svg and trading/sell.svg at 20px left of text. 140×48 radius 8 gap 8. White 85% ink. Hover brightens with same-color shadow, pressed slight compression. CSS transitions 300–500ms.

## 26. Opening

State machine idle, hoverBuy, hoverSell, opening, active, expiring, closedWin, closedLoss, closedNeutral. On hover shade corresponding chart half with directional arrow. Remove on leave. Click only plays a fixture.

## 27. Markers

Green upward or red downward label, compact white amount and smaller timer, entry dot, short connector, vertical expiry guide. Reproject after resize. Stagger colliding labels.

## 28. Countdown

Use performance.now with requestAnimationFrame. Derive all remaining times from one deadline. Synchronize chart, drawer and expiry. Allow visible scenario selection, no hidden decisions.

## 29. Toast

Lower left inside plot, approx 164×96 dark card, 6px corners. “Ticarət sifarişi verilir”, notifications/success.svg, AUD/CAD OTC, Proqnoz and Məbləğ columns. Short fade and slide.

## 30. Outcome

Positive sample black pill with +$18.80 and notifications/success.svg for $10 at 88%. Negative sample “Ticarət bağlandı”, notifications/loss.svg, Ödəniş $0 and Gəlir $0. Neutral returns stake. Move to history.

## 31. Balance

Virtual only. Reset $50,000.00. Suggest interpolate 350–600ms with fixed decimals and subtle up/down tint. Keep simulation label visible.

## 32. History

Ticarətlər, Açıldı, Bağlı. Empty “Açıq ticarət yoxdur”. Favorite, asset, sample percentage, timer, direction, amount, payout and profit. trading/{double-up,rollover}.svg for temporary previews. Group closed rows by date.

## 33. Signals

Siqnallar, Yeniləmələr and Hamısı. navigation/help.svg, settings/send.svg and settings/settings.svg. Sample rows have direction, strength bar and clock. No advice.

## 34. Other panels

Social and express show disabled informational previews. Pending tabs Vaxta görə, Aktivin qiymətinə görə, Cari. Sample asset, date, target price, duration, amount and direction. No submission.

## 35. Shortcuts

Dark centered keyboard diagram and settings/close.svg. Disabled by default. Shift W/S previews, Shift A/D adjust mock amount. Ignore while editing inputs.

## 36. Overlays

Reusable popover, modal, tooltip, toast and drawer. Restore focus, Escape, click-away, viewport collision handling. Inline local SVG with --icon variable for color changes. Keep flags multicolor.

## 37. Motion

Suggested press 100ms, tooltip 150ms, dropdown 190ms, modal 220ms, drawer 260ms, toast 210ms, marker 180ms, result 250ms, pulse 1.5s. Prefer opacity and transform. Honor reduced motion.

## 38. Audio

assets/sounds/{click,opened,win,loss,alert}.wav. New tones. Default muted, enable after user gesture only. Use settings/{sound,mute}.svg, volume control.

## 39. Responsive

Test desktop 1275×686 through 1920×1080 and tablet 768×1024. Proposed mobile at 375,390,414: compact header, virtual label, chart above controls, two equal actions, bottom navigation, sheets, no horizontal overflow.

## 40. Delivery

Supply working local HTML CSS JS with original assets folder intact. No landing page. Verify paths, controls, keyboard, all overlays, empty states, sample scenarios, responsive resizing, no network calls or payment actions. Include launch instructions and ZIP.

### Asset manifest

assets/icons/navigation/
trading.svg, finance.svg, profile.svg, market.svg, activities.svg, chat.svg, help.svg, trades.svg, signals.svg, social.svg, express.svg, pending.svg, hotkeys.svg, fullscreen.svg, collapse.svg, expand.svg, oxinvo.svg

assets/icons/trading/
buy.svg, sell.svg, expiry.svg, amount.svg, double-up.svg, rollover.svg, favorite.svg, calculator.svg, backspace.svg, commodities.svg, indices.svg, stocks.svg, crypto.svg

assets/icons/chart/
chart-line.svg, chart-candles.svg, chart-bars.svg, heikin-ashi.svg, indicators.svg, drawing.svg, layout.svg, expiration-flag.svg, horizontal.svg, vertical.svg, ray.svg, trend.svg, parallel.svg, rectangle.svg, pitchfork.svg, fibonacci-fan.svg, fibonacci.svg, crosshair.svg

assets/icons/indicators/
accelerator-oscillator.svg, adx.svg, alligator.svg, aroon.svg, atr.svg, awesome-oscillator.svg, bears-power.svg, bollinger-bands.svg, bollinger-width.svg, bulls-power.svg, cci.svg, donchian.svg, demarker.svg, envelopes.svg, fractal.svg, fractal-chaos.svg, ichimoku.svg, keltner.svg, macd.svg, momentum.svg, moving-average.svg, osma.svg, parabolic-sar.svg, rsi.svg, rate-of-change.svg, schaff.svg, stochastic.svg, supertrend.svg, vortex.svg, williams-r.svg, zigzag.svg

assets/icons/finance/
wallet.svg, deposit.svg, withdraw.svg, cashback.svg, history.svg, promo.svg, currency.svg, vault.svg

assets/icons/profile/
avatar.svg, security.svg, loyalty.svg, friends.svg, trophy.svg, tasks.svg, gift.svg, support.svg, guide.svg, logout.svg

assets/icons/settings/
settings.svg, search.svg, more.svg, refresh.svg, close.svg, plus.svg, minus.svg, down.svg, up.svg, sound.svg, mute.svg, list.svg, edit.svg, delete.svg, sort.svg, send.svg

assets/icons/notifications/
bell.svg, success.svg, loss.svg, info.svg, warning.svg

assets/icons/flags/
chf.svg, cad.svg, jpy.svg, huf.svg, eur.svg, usd.svg, gbp.svg, aud.svg, aed.svg, cny.svg
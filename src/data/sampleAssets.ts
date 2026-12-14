import type { SampleAsset } from "../types/trading";
const fx: Record<string, number> = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.27,
  AUD: 0.66,
  CHF: 1.12,
  JPY: 0.0067,
  CAD: 0.72,
  HUF: 0.0027,
  CNY: 0.139,
  AED: 0.272,
};
const groups: Partial<Record<SampleAsset["category"], string>> = {
  currencies:
    "EUR/USD AUD/CHF GBP/USD CAD/JPY AUD/CAD AUD/JPY AUD/USD CHF/JPY EUR/JPY EUR/GBP EUR/AUD EUR/CAD EUR/CHF EUR/HUF GBP/CHF GBP/JPY GBP/CAD GBP/AUD USD/CHF USD/JPY USD/CAD USD/CNY USD/HUF AED/CNY CAD/CHF CHF/HUF EUR/CNY GBP/CNY AUD/CNY CAD/CNY USD/AED EUR/AED GBP/AED CHF/CNY",
  crypto:
    "BTC/USD:92450 ETH/USD:3180 SOL/USD:143 LTC/USD:86 XRP/USD:2.4 ADA/USD:0.73 DOGE/USD:0.16 DOT/USD:4 LINK/USD:18 BNB/USD:640 AVAX/USD:32 TRX/USD:0.22 BCH/USD:412 XLM/USD:0.38 TON/USD:4 NEAR/USD:5",
  commodities:
    "XAU/USD:2642 XAG/USD:32 Brent:73 WTI:70 Copper:4.2 Gas:3.7 Platinum:980 Palladium:1050 Cocoa:8250 Coffee:341 Wheat:550 Cotton:70",
  stocks:
    "Apple:198 Microsoft:418 Amazon:203 Tesla:285 NVIDIA:143 Meta:590 Alphabet:176 Netflix:873 AMD:129 Intel:24 Visa:310 Mastercard:523 IBM:231 Oracle:172 Boeing:184 Nike:77 Disney:109 PepsiCo:146 Pfizer:26 Cisco:59 Exxon:111 Walmart:92 Adobe:411 Salesforce:282 Toyota:188 Uber:74",
  indices:
    "US500:5900 US100:21145 US30:43100 UK100:8330 DE40:20210 FR40:7510 JP225:39400 HK50:19620 EU50:4910 AU200:8410 CH20:12000 ES35:11600",
};
export const SAMPLE_ASSETS: SampleAsset[] = [];
for (const [group, entries] of Object.entries(groups))
  for (const spec of entries.split(" ")) {
    const [symbol, val] = spec.split(":"),
      [a, b] = symbol.split("/"),
      price = Number(val) || fx[a] / fx[b],
      decimals = price >= 500 ? 2 : price >= 10 ? 3 : 5;
    const i = SAMPLE_ASSETS.length;
    SAMPLE_ASSETS.push({
      id: "sample-" + symbol.toLowerCase().replace("/", "-"),
      category: group as SampleAsset["category"],
      symbol: symbol + " OTC",
      displayName:
        (
          {
            "XAU/USD": "Qızıl",
            "XAG/USD": "Gümüş",
            Gas: "Təbii qaz",
            Copper: "Mis",
            Coffee: "Qəhvə",
            Wheat: "Buğda",
            Cotton: "Pambıq",
            Cocoa: "Kakao",
          } as Record<string, string>
        )[symbol] || symbol,
      baseCode: a,
      quoteCode: b || "",
      payoutPercent: i === 1 ? 92 : 92 - ((i * 7) % 31),
      basePrice: i === 1 ? 0.5824 : price,
      decimals,
      pipStep: Math.max(10 ** -decimals, price * 0.000032),
      isFavorite: i !== 1 && i < 3,
      scheduleHours: "24/7 · Sintetik",
    });
  }

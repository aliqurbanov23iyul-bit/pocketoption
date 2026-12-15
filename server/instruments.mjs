import { SAMPLE_ASSETS } from "../src/data/sampleAssets.ts";
export const types = {
  Valyuta: "currencies",
  Kripto: "crypto",
  Əmtəə: "commodities",
  İndeks: "indices",
  Səhm: "stocks",
};
export function market(x) {
  const [baseCode, quoteCode = ""] = x.symbol.replace(/ OTC$/i, "").split("/");
  const a = SAMPLE_ASSETS.find((a) => a.id === x.id) || {
    basePrice: 1,
    decimals: 5,
    pipStep: 0.000032,
    isFavorite: false,
    scheduleHours: "24/7 · Sintetik",
  };
  return {
    ...a,
    id: x.id,
    symbol: x.symbol,
    displayName: x.name,
    category: types[x.category],
    baseCode,
    quoteCode,
    payoutPercent: x.payoutPercent,
    active: x.active,
  };
}

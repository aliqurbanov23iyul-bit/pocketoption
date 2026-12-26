// The terminal retains its full catalog. Only the bot uses this shortlist.
export const pairs = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/CAD", "AUD/CHF"];
export const pairOf = (asset) =>
  String(asset?.symbol || "")
    .trim()
    .toUpperCase()
    .replace(/\s+OTC$/, "");
export function botAssets(items) {
  return pairs
    .map((pair) =>
      items.find((a) => pairOf(a) === pair && /\sOTC$/i.test(a.symbol.trim())),
    )
    .filter(Boolean);
}
export function clipName(asset, direction) {
  const pair = pairOf(asset);
  if (!pairs.includes(pair) || !["AL", "SAT"].includes(direction))
    throw Error("Unknown card");
  return pair.replace("/", "-") + "-" + direction + ".mp4";
}

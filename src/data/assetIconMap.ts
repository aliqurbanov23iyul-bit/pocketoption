/**
 * Separate asset icon placeholder mapping module.
 * Currency flags and company logos will be integrated here later
 * without changing UI component interfaces.
 */
export interface AssetPlaceholderStyle {
  primaryBg: string;
  primaryBorder: string;
  secondaryBg: string;
  secondaryBorder: string;
  primaryText: string;
  secondaryText: string;
}

const PLACEHOLDER_PALETTE: Record<string, AssetPlaceholderStyle> = {
  currencies: {
    primaryBg: "#2A354E",
    primaryBorder: "#47608B",
    secondaryBg: "#232D44",
    secondaryBorder: "#3B5178",
    primaryText: "#DCE8F8",
    secondaryText: "#9DB4D0",
  },
  crypto: {
    primaryBg: "#32304A",
    primaryBorder: "#5B5588",
    secondaryBg: "#25263B",
    secondaryBorder: "#43456B",
    primaryText: "#E2E0FF",
    secondaryText: "#A8A5D8",
  },
  commodities: {
    primaryBg: "#3A3429",
    primaryBorder: "#766647",
    secondaryBg: "#2A2722",
    secondaryBorder: "#574C38",
    primaryText: "#F2E5C6",
    secondaryText: "#C5B48E",
  },
  indices: {
    primaryBg: "#253944",
    primaryBorder: "#3E6B80",
    secondaryBg: "#1D2C36",
    secondaryBorder: "#325466",
    primaryText: "#D4EEF9",
    secondaryText: "#92BFD4",
  },
  stocks: {
    primaryBg: "#283933",
    primaryBorder: "#446D5E",
    secondaryBg: "#1F2C28",
    secondaryBorder: "#36554A",
    primaryText: "#D7F1E7",
    secondaryText: "#96C4B3",
  },
};

export function getAssetIconPlaceholder(
  category: string,
): AssetPlaceholderStyle {
  return PLACEHOLDER_PALETTE[category] ?? PLACEHOLDER_PALETTE.currencies;
}

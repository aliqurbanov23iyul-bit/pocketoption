export interface PlatformBrandingConfig {
  logo: string;
  platformName: string;
  tagline: string;
  simulationNotice: string;
  demoAccountLabel: string;
  realPreviewLabel: string;
  defaultCurrency: "USD" | "AZN";
  defaultBalance: number;
  timezoneLabel: string;
}

export const BRANDING_CONFIG: PlatformBrandingConfig = {
  logo: "/assets/images/local-reference.webp",
  platformName: "QT Simulyasiya",
  tagline: "Ticarət Terminalı",
  simulationNotice: "Demo",
  demoAccountLabel: "QT",
  realPreviewLabel: "Demo",
  defaultCurrency: "AZN",
  defaultBalance: 50000.0,
  timezoneLabel: "UTC+4",
};

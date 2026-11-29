/**
 * Canonical Site Configuration for Mercian Wealth Accounting OS
 * Resolves to the live production Vercel deployment URL
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL &&
  !process.env.NEXT_PUBLIC_APP_URL.includes("localhost") &&
  !process.env.NEXT_PUBLIC_APP_URL.includes("accounting.mercianwealth.com")
    ? process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")
    : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`
    : "https://uk-accountancy-os-prototype.vercel.app";

export const SITE_NAME = "Mercian Wealth Accounting";
export const TWITTER_HANDLE = "@MercianWealth";

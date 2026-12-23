const EUR_TO_HUF_RATE = 395;

export interface DualPrice {
  primary: string;
  secondary: string;
  huf: string;
  eur: string;
  hufAmount: number;
  eurAmount: number;
}

/**
 * Formats a service price into both HUF and EUR based on its stored currency.
 * - Services in Budapest are priced in HUF by default (e.g. 8000 HUF -> "8 000 HUF" / "€20").
 * - If a service is explicitly stored in EUR with a realistic EUR amount (< 500),
 *   it converts EUR -> HUF (rounded to nearest 500 HUF).
 */
export function formatDualPrice(
  price: number,
  currency?: string | null
): DualPrice {
  const numericPrice = Number(price) || 0;
  const normalizedCurrency = (currency ?? "HUF").trim().toUpperCase();
  const isEur =
    (normalizedCurrency === "EUR" || normalizedCurrency === "€") &&
    numericPrice < 500;

  if (isEur) {
    const eurAmount = Math.round(numericPrice);
    const hufAmount = Math.round((numericPrice * EUR_TO_HUF_RATE) / 500) * 500;
    const eur = `€${eurAmount}`;
    const huf = `${new Intl.NumberFormat("hu-HU").format(hufAmount)} HUF`;
    return {
      primary: eur,
      secondary: huf,
      huf,
      eur,
      hufAmount,
      eurAmount,
    };
  }

  // Stored price is in HUF (Hungarian Forint)
  const hufAmount = Math.round(numericPrice);
  const eurAmount = Math.round(numericPrice / EUR_TO_HUF_RATE);
  const huf = `${new Intl.NumberFormat("hu-HU").format(hufAmount)} HUF`;
  const eur = `€${eurAmount}`;

  return {
    primary: huf,
    secondary: eur,
    huf,
    eur,
    hufAmount,
    eurAmount,
  };
}

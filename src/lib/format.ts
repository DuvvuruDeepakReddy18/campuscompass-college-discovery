export function formatCurrencyINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

export function formatLpa(value: number) {
  return `${value.toFixed(value % 1 === 0 ? 0 : 1)} LPA`;
}

export function formatRank(value: number) {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function compactNumber(value: number) {
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);
}

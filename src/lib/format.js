// Formatting helpers shared by server and client components.

const bdt = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 });

// formatPrice(2290) -> "৳2,290". Prices are whole taka (integers).
export function formatPrice(amount) {
  return `৳${bdt.format(amount)}`;
}

// formatCategory("t-shirts") -> "T-Shirts"
export function formatCategory(slug) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("-");
}

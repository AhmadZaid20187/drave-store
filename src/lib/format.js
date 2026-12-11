// Formatting helpers shared by server and client components.

const bdt = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 });

// Dates are shown in Bangladesh time, wherever the server runs
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
});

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

// formatDate(date) -> "11 Dec 2026"
export function formatDate(date) {
  return dateFormat.format(new Date(date));
}

// formatDateTime(date) -> "11 Dec 2026, 3:05 pm"
export function formatDateTime(date) {
  return dateTimeFormat.format(new Date(date));
}

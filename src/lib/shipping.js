// Delivery fees, in one place. Used by the checkout page (to show the fee)
// and by POST /api/orders (which decides the real fee). Change them here.

export const SHIPPING_FEE_INSIDE_DHAKA = 60; // BDT
export const SHIPPING_FEE_OUTSIDE_DHAKA = 120; // BDT

// The site promises free delivery above this subtotal (announcement bar,
// benefits row). Set to null to turn free delivery off.
export const FREE_SHIPPING_MIN_SUBTOTAL = 5000; // BDT

export function isInsideDhaka(district) {
  return district === "Dhaka";
}

// Fee for a district and subtotal (both whole taka)
export function shippingFeeFor(district, subtotal) {
  if (FREE_SHIPPING_MIN_SUBTOTAL !== null && subtotal >= FREE_SHIPPING_MIN_SUBTOTAL) return 0;
  return isInsideDhaka(district) ? SHIPPING_FEE_INSIDE_DHAKA : SHIPPING_FEE_OUTSIDE_DHAKA;
}

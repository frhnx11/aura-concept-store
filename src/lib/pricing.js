// Bag pricing rules (front-end simulation).
export const FREE_SHIPPING_FROM = 10000;
export const SHIPPING = {
  standard: { label: 'Standard', price: 250, days: [4, 6] },
  express: { label: 'Express', price: 650, days: [1, 2] },
};
export const COD_FEE = 49;

export const DISCOUNTS = {
  AURA10: { label: '10% off your order', apply: (sub) => Math.round(sub * 0.1) },
  SUMMIT500: { label: '₹500 off orders over ₹5,000', min: 5000, apply: () => 500 },
  FIRSTQUEST: { label: '15% off (first order)', apply: (sub) => Math.round(sub * 0.15) },
};

export function validateCode(code, subtotal) {
  const c = DISCOUNTS[code?.trim().toUpperCase()];
  if (!c) return { ok: false, message: 'That code isn’t valid. Try AURA10, SUMMIT500 or FIRSTQUEST.' };
  if (c.min && subtotal < c.min) return { ok: false, message: `This code needs a subtotal of ₹${c.min.toLocaleString('en-IN')} or more.` };
  return { ok: true, message: c.label };
}

export function computeTotals(lines, { code, shipping = 'standard', payment } = {}) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const items = lines.reduce((s, l) => s + l.qty, 0);
  const d = code && DISCOUNTS[code];
  const discount = d && (!d.min || subtotal >= d.min) ? Math.min(d.apply(subtotal), subtotal) : 0;
  const method = SHIPPING[shipping];
  const shippingCost = subtotal === 0 ? 0 : shipping === 'standard' && subtotal - discount >= FREE_SHIPPING_FROM ? 0 : method.price;
  const codFee = payment === 'cod' && subtotal > 0 ? COD_FEE : 0;
  const total = Math.max(0, subtotal - discount + shippingCost + codFee);
  // Prices are GST-inclusive (12% apparel slab shown for transparency).
  const gst = Math.round(total - total / 1.12);
  return { subtotal, items, discount, shippingCost, codFee, total, gst, toFree: Math.max(0, FREE_SHIPPING_FROM - (subtotal - discount)) };
}

export function deliveryWindow(pincode, shipping = 'standard') {
  if (!/^[1-9][0-9]{5}$/.test(pincode || '')) return null;
  const metro = ['11', '40', '56', '60', '70', '50'].includes(pincode.slice(0, 2));
  const [a, b] = SHIPPING[shipping].days;
  const extra = metro ? 0 : shipping === 'express' ? 1 : 2;
  const fmt = (d) => new Date(Date.now() + d * 864e5).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  return { from: fmt(a + extra), to: fmt(b + extra), metro };
}

// lib/cart-counter.ts
export const CART_COUNT_KEY = "cart_count";
export const CART_QTY_KEY   = "cart_total_qty";
export const GUEST_KEY      = "guest_cart"; // trùng tên bạn đang dùng

export type CartItemLike = { id: number; quantity: number };

/** Cập nhật 2 key: cart_count (số mặt hàng) & cart_total_qty (tổng SL) rồi phát event */
export function writeCartCounters(items: CartItemLike[]) {
  const distinct = items.length;
  const totalQty = items.reduce((s, it) => s + (Number(it.quantity) || 0), 0);

  if (typeof window !== "undefined") {
    localStorage.setItem(CART_COUNT_KEY, String(distinct));
    localStorage.setItem(CART_QTY_KEY, String(totalQty));
    window.dispatchEvent(new CustomEvent("cart:changed", { detail: { distinct, totalQty } }));
  }
}

/** Dùng cho khách (guest): đọc từ guest_cart rồi ghi counters */
export function refreshCountersFromGuestStorage() {
  if (typeof window === "undefined") return;
  let arr: { productId: number; quantity: number }[] = [];
  try { arr = JSON.parse(localStorage.getItem(GUEST_KEY) || "[]"); } catch {}
  const items = arr.map(x => ({ id: x.productId, quantity: x.quantity }));
  writeCartCounters(items);
}

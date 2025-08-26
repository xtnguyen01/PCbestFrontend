// app/cart/payment/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Header from "../../user/header";
import Footer from "../../user/footer";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

// ==== Types ====
interface OrderInfo {
  gender: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  address: string;
  companyName?: string;
  companyAddress?: string;
  taxCode?: string;
  email?: string;
  notes?: string;
  needInvoice: boolean;
  locationId?: number | null;
  addressId?: number | null; // << dùng để truyền vào place-order
  subtotal?: number;
  shippingFee?: number;
  grandTotal?: number;
}

type TmpPayState = {
  method: "bank" | "cod" | "momo" | string;
  paymentId: number;
  ordersId: number;
  expireAt: string | null;
  qrUrl: string;
  total: number;
  startedAt: number; // ms epoch
};

const TMP_KEY = "payingState";

function getToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("token") || "";
}
function VND(n: number) {
  return new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 }).format(n) + "đ";
}

export default function PaymentPage() {
  const router = useRouter();

  const [orderInfo, setOrderInfo] = useState<OrderInfo | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank" | "momo">("cod");

  // Tổng tiền từ API
  const [subtotal, setSubtotal] = useState(0);
  const [shippingFee, setShippingFee] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [moneyLoading, setMoneyLoading] = useState(true);
  const [moneyError, setMoneyError] = useState<string | null>(null);

  // Trạng thái khởi tạo đơn / thanh toán
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // VietQR step (auto-check qua SePay)
  const [showVietQR, setShowVietQR] = useState(false);
  const [qrUrl, setQrUrl] = useState<string>("");
  const [paymentId, setPaymentId] = useState<number | null>(null);
  const [ordersId, setOrdersId] = useState<number | null>(null);
  const [expireAt, setExpireAt] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(300); // 5 phút

  const pollTimer = useRef<NodeJS.Timeout | null>(null);
  const tickTimer = useRef<NodeJS.Timeout | null>(null);

  // Load orderInfo + bắt buộc đăng nhập + gọi Cart/summary
  useEffect(() => {
    const savedOrderInfo = typeof window !== "undefined" ? localStorage.getItem("orderInfo") : null;
    if (savedOrderInfo) {
      setOrderInfo(JSON.parse(savedOrderInfo));
    } else {
      router.push("/cart/order-info");
      return;
    }

    const token = getToken();
    if (!token) {
      alert("Vui lòng đăng nhập để tiếp tục thanh toán.");
      router.replace("/cart");
      return;
    }

    (async () => {
      setMoneyLoading(true);
      setMoneyError(null);
      try {
        const res = await fetch(`${apiBase}/api/Cart/summary`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!res.ok) throw new Error(await res.text().catch(() => "Không lấy được tổng tiền"));
        const j = await res.json();
        const st = Math.round(j?.subtotal ?? 0);
        const sf = Math.round(j?.shippingFee ?? 0);
        const gt = Math.round(j?.total ?? 0);
        setSubtotal(st);
        setShippingFee(sf);
        setGrandTotal(gt);
      } catch (e: any) {
        setMoneyError(e?.message || "Không lấy được tổng tiền");
      } finally {
        setMoneyLoading(false);
      }
    })();
  }, [router]);

  // Scroll top
  useEffect(() => {
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }, []);

  // Cleanup timers khi rời trang
  useEffect(() => {
    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
      if (tickTimer.current) clearInterval(tickTimer.current);
    };
  }, []);

  // Resume phiên bank nếu F5
  useEffect(() => {
    if (!orderInfo) return;
    try {
      const raw = sessionStorage.getItem(TMP_KEY);
      if (!raw) return;
      const tmp: TmpPayState = JSON.parse(raw);
      if (tmp?.method === "bank" && tmp.paymentId && tmp.ordersId) {
        const elapsedSec = Math.floor((Date.now() - (tmp.startedAt || Date.now())) / 1000);
        const remain = Math.max(0, 300 - elapsedSec);

        setPaymentId(tmp.paymentId);
        setOrdersId(tmp.ordersId);
        setQrUrl(tmp.qrUrl || "");
        setExpireAt(tmp.expireAt || null);
        setShowVietQR(true);
        setCountdown(remain || 300);

        beginPolling(tmp.paymentId);
        startCountdown(remain || 300, tmp.paymentId);
      }
    } catch {
      // ignore
    }
  }, [orderInfo]);

  // ===== Helpers (tmp state) =====
  const saveTmpPayState = (data: Partial<TmpPayState>) => {
    try {
      const old = sessionStorage.getItem(TMP_KEY);
      const cur: TmpPayState = {
        method: "bank",
        paymentId: 0,
        ordersId: 0,
        expireAt: null,
        qrUrl: "",
        total: grandTotal,
        startedAt: Date.now(),
        ...(old ? JSON.parse(old) : {}),
        ...data,
      };
      sessionStorage.setItem(TMP_KEY, JSON.stringify(cur));
    } catch {
      // ignore
    }
  };
  const clearTmpPayState = () => {
    try {
      sessionStorage.removeItem(TMP_KEY);
    } catch {}
  };

  // ===== Điều hướng =====
  const handleBackToOrderInfo = () => router.push("/cart/order-info");

  const formatAddress = () => {
    if (!orderInfo) return "";
    return `${orderInfo.address}, ${orderInfo.ward}, ${orderInfo.district}, ${orderInfo.province}`;
  };

  // ===== Poll trạng thái payment (đợi SePay webhook cập nhật) =====
  const beginPolling = (pId: number) => {
    if (pollTimer.current) clearInterval(pollTimer.current);
    pollTimer.current = setInterval(async () => {
      try {
        const token = getToken();
        const res = await fetch(`${apiBase}/api/OrderAdd/payment-status/${pId}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (!res.ok) return;
        const j = await res.json();

        if (j?.status === "Paid") {
          // Thành công: BE (webhook) đã tạo OrdersDetail + Inventory + xóa giỏ
          cleanupTimers();
          clearTmpPayState();

          // lấy oid an toàn: ưu tiên state, fallback session
          let oid = ordersId;
          if (!oid) {
            try {
              const raw = sessionStorage.getItem(TMP_KEY) || "";
              const tmp = raw ? JSON.parse(raw) : null;
              if (tmp?.ordersId) oid = Number(tmp.ordersId);
            } catch {}
          }
          if (oid) localStorage.setItem("lastOrdersId", String(oid));

          localStorage.setItem("paymentMethod", paymentMethod);
          localStorage.setItem(
            "paymentSummary",
            JSON.stringify({ subtotal, shippingFee, total: grandTotal })
          );

          // ➜ chuyển kèm orderId
          router.replace(`/cart/completion${oid ? `?orderId=${oid}` : ""}`);
        } else if (j?.status === "Failed" || j?.status === "Refunded") {
          // Thất bại → đóng QR
          cleanupTimers();
          clearTmpPayState();
          setShowVietQR(false);
          setError("Thanh toán không thành công. Vui lòng thử lại.");
        }
      } catch {
        // cứ poll tiếp
      }
    }, 3000);
  };

  const cleanupTimers = () => {
    if (pollTimer.current) {
      clearInterval(pollTimer.current);
      pollTimer.current = null;
    }
    if (tickTimer.current) {
      clearInterval(tickTimer.current);
      tickTimer.current = null;
    }
  };

  // Hết giờ: mark Failed để người dùng tạo lại QR (BE idempotent)
  const markPayment = async (pid: number, status: "Failed" | "Refunded" | "Pending") => {
    const token = getToken();
    await fetch(`${apiBase}/api/OrderAdd/payment-mark`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ paymentID: pid, status }),
    }).catch(() => {});
  };

  const startCountdown = (sec: number, pid: number) => {
    setCountdown(sec);
    if (tickTimer.current) clearInterval(tickTimer.current);
    tickTimer.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(tickTimer.current as NodeJS.Timeout);
          markPayment(pid, "Failed").finally(() => {
            cleanupTimers();
            clearTmpPayState();
            setShowVietQR(false);
            setError("Hết thời gian thanh toán. Vui lòng tạo lại mã QR.");
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // ===== Nút "THANH TOÁN NGAY" =====
  const handlePayment = async () => {
    if (!orderInfo) return;
    setError(null);
    setPlacing(true);

    const token = getToken();
    if (!token) {
      alert("Vui lòng đăng nhập.");
      setPlacing(false);
      return;
    }

    try {
      // 1) Tạo đơn -> OrdersID (bank: draft; cod: tạo ngay)
      const placeRes = await fetch(`${apiBase}/api/OrderAdd/place-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ordersName: orderInfo.fullName,
          ordersPhone: orderInfo.phone,
          paymentMethod,
          // truyền đúng address nếu FE đã chọn/ensure
          addressID: orderInfo.addressId ?? undefined,
        }),
      });
      if (!placeRes.ok)
        throw new Error(await placeRes.text().catch(() => "Không tạo được đơn hàng"));

      const placeJson = await placeRes.json();
      const oid = placeJson?.ordersId as number;
      if (!oid) throw new Error("Thiếu OrdersID");
      setOrdersId(oid);

      // ➜ LƯU ngay để completion lấy được
      localStorage.setItem("lastOrdersId", String(oid));

      // 2) Khởi tạo thanh toán (tạo Payment + QR nếu bank)
      const startRes = await fetch(`${apiBase}/api/OrderAdd/start-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ordersID: oid, paymentMethod }),
      });
      if (!startRes.ok)
        throw new Error(await startRes.text().catch(() => "Không khởi tạo thanh toán"));

      const startJson = await startRes.json();
      const pid = startJson?.paymentId as number;
      if (!pid) throw new Error("Thiếu PaymentID");
      setPaymentId(pid);

      if (paymentMethod === "cod") {
        // BE đã tạo OrdersDetail + Inventory + clear cart
        localStorage.setItem("paymentMethod", paymentMethod);
        localStorage.setItem(
          "paymentSummary",
          JSON.stringify({ subtotal, shippingFee, total: grandTotal })
        );
        // ➜ chuyển kèm orderId
        router.replace(`/cart/completion?orderId=${oid}`);
        return;
      }

      if (paymentMethod === "bank") {
        // Chỉ hiển thị QR & đợi webhook xác nhận (FE không gọi thêm gì)
        const nextQr = startJson?.qrUrl ?? "";
        const nextExpire = startJson?.expireAt ?? null;

        setQrUrl(nextQr);
        setExpireAt(nextExpire);
        setShowVietQR(true);

        // Lưu để resume nếu F5
        saveTmpPayState({
          method: "bank",
          paymentId: pid,
          ordersId: oid,
          qrUrl: nextQr,
          expireAt: nextExpire,
          total: grandTotal,
          startedAt: Date.now(),
        });

        startCountdown(300, pid);  // 5 phút
        beginPolling(pid);         // đợi webhook SePay → Paid
        return;
      }

      // Các phương thức khác (demo)
      localStorage.setItem("paymentMethod", paymentMethod);
      localStorage.setItem(
        "paymentSummary",
        JSON.stringify({ subtotal, shippingFee, total: grandTotal })
      );
      router.replace(`/cart/completion?orderId=${oid}`);
    } catch (e: any) {
      setError(e?.message || "Có lỗi khi thanh toán.");
    } finally {
      setPlacing(false);
    }
  };

  // ===== UI chờ chuyển khoản (QR + countdown + auto-poll) =====
  if (showVietQR) {
    const mm = String(Math.floor(countdown / 60)).padStart(2, "0");
    const ss = String(countdown % 60).padStart(2, "0");

    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-xl mx-auto p-4">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-2">Quét mã để chuyển khoản</h2>
            <p className="text-sm text-gray-600 mb-2">
              Vui lòng chuyển đúng <b>{VND(grandTotal)}</b> với nội dung <b>PCB{ordersId}</b>.
            </p>
            <p className="text-sm text-blue-600 mb-4">
              Không cần bấm xác nhận. Hệ thống sẽ tự kiểm tra thanh toán qua SePay trong{" "}
              <b>{mm}:{ss}</b>.
            </p>

            <div className="flex justify-center mb-4">
              {qrUrl ? (
                <img src={qrUrl} alt="VietQR" className="w-72 h-72 object-contain border rounded" />
              ) : (
                <img
                  src="https://img.vietqr.io/image/MB-0769782155-compact2.png"
                  alt="VietQR"
                  className="w-72 h-72 object-contain border rounded"
                />
              )}
            </div>

            <div className="text-sm text-gray-700 space-y-1 mb-4">
              <div className="flex justify-between">
                <span>Ngân hàng</span>
                <span>MB Bank</span>
              </div>
              <div className="flex justify-between">
                <span>Số tài khoản</span>
                <span>0769782155</span>
              </div>
              <div className="flex justify-between">
                <span>Số tiền</span>
                <span className="font-semibold text-red-600">{VND(grandTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Nội dung</span>
                <span className="font-mono">PCB{ordersId}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <button
                onClick={async () => {
                  if (paymentId) await markPayment(paymentId, "Failed");
                  cleanupTimers();
                  clearTmpPayState();
                  setShowVietQR(false);
                }}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 rounded-lg font-medium"
              >
                Hủy / Thanh toán lại
              </button>
            </div>

            {expireAt && (
              <p className="mt-4 text-xs text-gray-500">
                Hết hạn: {new Date(expireAt).toLocaleString("vi-VN")}
              </p>
            )}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // ===== UI chính =====
  if (!orderInfo) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Đang tải thông tin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-3xl mx-auto p-4">
        {/* Steps */}
        <div className="w-full bg-rose-50 p-4 mb-8 rounded-lg">
          <div className="flex justify-between items-center max-w-3xl mx-auto">
            <div className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="rounded-full p-2 bg-red-500 text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                       strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round"
                          d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                  </svg>
                </div>
                <span className="text-sm mt-1 text-red-500">Giỏ hàng</span>
              </div>
              <div className="h-[2px] w-16 mx-2 bg-red-500"></div>
            </div>
            <div className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="rounded-full p-2 bg-red-500 text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                       strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round"
                          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
                <span className="text-sm mt-1 text-red-500">Thông tin đặt hàng</span>
              </div>
              <div className="h-[2px] w-16 mx-2 bg-red-500"></div>
            </div>
            <div className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="rounded-full p-2 bg-red-500 text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                       strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round"
                          d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                  </svg>
                </div>
                <span className="text-sm mt-1 text-red-500">Thanh toán</span>
              </div>
              <div className="h-[2px] w-16 mx-2 bg-gray-200"></div>
            </div>
            <div className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="rounded-full p-2 bg-gray-200">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                       strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
                <span className="text-sm mt-1 text-gray-500">Hoàn tất</span>
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <button
          onClick={handleBackToOrderInfo}
          className="inline-flex items-center text-gray-600 hover:text-gray-800 transition-colors mb-8"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
               strokeWidth="1.5" stroke="currentColor" className="w-5 h-5 mr-1">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Quay lại thông tin đặt hàng
        </button>

        {/* Payment Info */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg">
            <h2 className="text-lg font-medium mb-4">Thông tin đặt hàng</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Khách hàng:</span>
                <span>{orderInfo.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Số điện thoại:</span>
                <span>{orderInfo.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Địa chỉ nhận hàng:</span>
                <span className="text-right max-w-md">{formatAddress()}</span>
              </div>
              {orderInfo.notes && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Ghi chú:</span>
                  <span className="text-right max-w-md">{orderInfo.notes}</span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg">
            <h2 className="text-lg font-medium mb-4">Chọn hình thức thanh toán</h2>
            <div className="space-y-3">
              <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) => setPaymentMethod(e.target.value as "cod")}
                  className="text-red-500 focus:ring-red-500"
                />
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                  <span>Thanh toán khi giao hàng (COD)</span>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="payment"
                  value="bank"
                  checked={paymentMethod === "bank"}
                  onChange={(e) => setPaymentMethod(e.target.value as "bank")}
                  className="text-red-500 focus:ring-red-500"
                />
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                  </div>
                  <span>Chuyển khoản ngân hàng (VietQR)</span>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="payment"
                  value="momo"
                  checked={paymentMethod === "momo"}
                  onChange={(e) => setPaymentMethod(e.target.value as "momo")}
                  className="text-red-500 focus:ring-red-500"
                />
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-pink-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  </div>
                  <span>Ví điện tử MoMo (demo)</span>
                </div>
              </label>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg space-y-4">
            <div className="flex justify-between">
              <span>Tạm tính:</span>
              <span>{moneyLoading ? "..." : VND(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Phí vận chuyển:</span>
              {moneyLoading ? (
                <span>...</span>
              ) : shippingFee === 0 ? (
                <span className="text-green-600">Miễn phí</span>
              ) : (
                <span>{VND(shippingFee)}</span>
              )}
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>Tổng tiền:</span>
                <span className="text-red-500">{moneyLoading ? "..." : VND(grandTotal)}</span>
              </div>
            </div>
            {moneyError && <div className="text-sm text-red-600">{moneyError}</div>}
            {error && <div className="text-sm text-red-600">{error}</div>}

            <button
              onClick={handlePayment}
              disabled={placing || moneyLoading}
              className={`block w-full ${
                placing ? "bg-red-300" : "bg-red-500 hover:bg-red-600"
              } text-white text-center py-3 rounded-lg font-medium transition-colors`}
            >
              {placing ? "ĐANG XỬ LÝ..." : "THANH TOÁN NGAY"}
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

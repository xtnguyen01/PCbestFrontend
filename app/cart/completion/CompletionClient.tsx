"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "../../user/header";
import Footer from "../../user/footer";
import Invoice from "@/components/Invoice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

type OrderDto = {
  ordersID: number;
  ordersName: string;
  statusID: number;
};

function statusText(statusID?: number) {
  if (statusID === 1) return "Pending";
  if (statusID === 3) return "Processing";
  return "Pending";
}

export default function CompletionClient() {
  const router = useRouter();
  const params = useSearchParams();
  const [ordersId, setOrdersId] = useState<number | null>(null);
  const [order, setOrder] = useState<OrderDto | null>(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);

  const orderNumber = useMemo(() => (ordersId ? `PCB${ordersId}` : "Đang tạo..."), [ordersId]);

  useEffect(() => {
    window.scrollTo(0, 0);
    localStorage.removeItem("orderInfo");
    localStorage.removeItem("paymentMethod");

    const qId = params.get("orderId");

    let tmpOrdersId: number | null = null;
    try {
      const raw = localStorage.getItem("tmpPay") || localStorage.getItem("pcbest_tmp_pay") || "";
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj.ordersId === "number") tmpOrdersId = obj.ordersId;
      }
    } catch {}

    let lastId: number | null = null;
    try {
      const s = localStorage.getItem("lastOrdersId") || "";
      if (s) lastId = Number(s);
    } catch {}

    const finalId = Number(qId) || tmpOrdersId || lastId;
    if (finalId && !Number.isNaN(finalId)) {
      setOrdersId(finalId);
      localStorage.setItem("lastOrdersId", String(finalId));
    }
  }, [params]);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!ordersId) return;
      try {
        const res = await fetch(`${apiBase}/api/Orders/${ordersId}`, { cache: "no-store" });
        if (!res.ok) throw new Error("Không lấy được đơn hàng");
        const data = await res.json();
        const normalized: OrderDto = {
          ordersID: data.ordersID ?? data.OrdersID ?? ordersId,
          ordersName: data.ordersName ?? data.OrdersName ?? "",
          statusID: data.statusID ?? data.StatusID ?? 0,
        };
        setOrder(normalized);
      } catch (e) {
        console.error(e);
      }
    };
    fetchOrder();
  }, [ordersId]);

  const handleContinueShopping = () => router.push("/");
  const handleViewOrder = () => router.push("/order-tracking");

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto p-4">
        {/* ...toàn bộ JSX của bạn giữ nguyên... */}
        {/* (Dán nguyên phần return trong file cũ vào đây) */}
        {/* ---------- BẮT ĐẦU: phần bạn đã dán ---------- */}
        {/* Checkout Steps */}
        <div className="w-full bg-rose-50 p-4 mb-8 rounded-lg">
          <div className="flex justify-between items-center max-w-3xl mx-auto">
            {[
              ["Giỏ hàng", "M2 3  H..."],
              ["Thông tin đặt hàng", ""],
              ["Thanh toán", ""],
              ["Hoàn tất", ""],
            ].map((x, i) => (
              <div key={i} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className="rounded-full p-2 bg-red-500 text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                      strokeWidth="1.5" stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
                    </svg>
                  </div>
                  <span className="text-sm mt-1 text-red-500">{x[0]}</span>
                </div>
                {i < 3 && <div className="h-[2px] w-16 mx-2 bg-red-500"></div>}
              </div>
            ))}
          </div>
        </div>

        {/* Success card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="text-center py-12 px-6">
            <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-100 mb-6">
              <svg className="h-10 w-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-green-600 mb-4">Đặt hàng thành công!</h1>

            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <p className="text-lg text-gray-700 mb-2">Mã đơn hàng của bạn:</p>
              <p className="text-2xl font-bold text-red-600 mb-4">{orderNumber}</p>
              <p className="text-gray-600">
                Cảm ơn bạn đã đặt hàng tại PCBEST. Chúng tôi sẽ liên hệ với bạn trong thời gian sớm nhất để xác nhận đơn hàng.
              </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-6 mb-6">
              <h3 className="text-lg font-semibold text-blue-800 mb-3">Trạng thái đơn hàng</h3>
              <div className="flex items-center justify-center space-x-2">
                <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                <span className="text-blue-700 font-medium">
                  {statusText(order?.statusID)}
                </span>
              </div>
              <p className="text-blue-600 text-sm mt-2">
                Đơn hàng của bạn đang được xử lý. Chúng tôi sẽ gọi điện xác nhận trong vòng 30 phút.
              </p>
            </div>

            <div className="bg-yellow-50 rounded-lg p-6 mb-8">
              <h3 className="text-lg font-semibold text-yellow-800 mb-3">Các bước tiếp theo</h3>
              <div className="text-left space-y-2">
                {["Nhân viên PCBEST sẽ gọi điện xác nhận đơn hàng", "Chuẩn bị và đóng gói sản phẩm", "Giao hàng tận nơi theo địa chỉ đã cung cấp"].map((txt, idx) => (
                  <div key={idx} className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-yellow-600 text-white rounded-full flex items-center justify-center text-sm font-bold mt-0.5">
                      {idx + 1}
                    </div>
                    <p className="text-yellow-700">{txt}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={handleViewOrder}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-colors"
              >
                Theo dõi đơn hàng
              </button>

              <button
                onClick={handleContinueShopping}
                className="bg-red-500 hover:bg-red-600 text-white font-medium py-3 px-8 rounded-lg transition-colors"
              >
                Tiếp tục mua sắm
              </button>

              <Dialog open={isInvoiceOpen} onOpenChange={setIsInvoiceOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gray-700 hover:bg-gray-800 text-white font-medium py-3 px-8 rounded-lg transition-colors">
                    In hóa đơn
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-5xl h-[90vh] overflow-y-auto p-0">
                  <DialogTitle className="sr-only">Hóa đơn của bạn</DialogTitle>
                  {ordersId && (
                    <Invoice
                      ordersId={ordersId}
                      ordersName={order?.ordersName ?? ""}
                      onCloseDialog={() => setIsInvoiceOpen(false)}
                    />
                  )}
                </DialogContent>
              </Dialog>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-gray-600 mb-2">Cần hỗ trợ? Liên hệ với chúng tôi:</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm">
                <div className="flex items-center justify-center space-x-2">
                  <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span className="text-red-600 font-medium">Hotline: 1900.5301</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span className="text-red-600 font-medium">Email: cskh@pcbest.com</span>
                </div>
              </div>
            </div>

          </div>
        </div>
        {/* ---------- KẾT THÚC: phần bạn đã dán ---------- */}
      </main>
      <Footer />
    </div>
  );
}

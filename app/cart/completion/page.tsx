import { Suspense } from "react";
import CompletionClient from "./CompletionClient";

// Tránh prerender tĩnh để không bị prerender-error khi đọc localStorage/CSR flow
export const dynamic = "force-dynamic"; // hoặc: export const revalidate = 0

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Đang tải...</div>}>
      <CompletionClient />
    </Suspense>
  );
}

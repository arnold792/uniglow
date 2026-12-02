import { Suspense } from "react";
import { Shop } from "@/components/storefront";
export const metadata = { title: "Shop beauty essentials" };
export default function Page() {
  return (
    <Suspense
      fallback={<div className="empty-state">Loading the collection…</div>}
    >
      <Shop />
    </Suspense>
  );
}

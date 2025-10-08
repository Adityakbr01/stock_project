// app/protected-stock/page.tsx
"use client";

import { StockTable } from "@/components/Stock/overViewStock/StockTable";
import { ProtectedAuth } from "@/components/Guards/ProtectedAuth";
import { ProtectedSubscription } from "@/components/Guards/ProtectedSubscription";

export default function ProtectedStockPage() {
  return (
    <ProtectedAuth>
      <ProtectedSubscription>
        <StockTable />
      </ProtectedSubscription>
    </ProtectedAuth>
  );
}

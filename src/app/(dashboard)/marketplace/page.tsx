"use client";

import { Store } from "lucide-react";

export default function MarketplacePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#f4f4f5]">Marketplace</h1>
        <p className="text-sm text-[#a1a1aa] mt-1">
          Browse and install community connectors
        </p>
      </div>

      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[#1a1a1e] border border-[#2e2e38] flex items-center justify-center mb-4">
          <Store className="w-8 h-8 text-[#a1a1aa]" />
        </div>
        <h3 className="text-[#f4f4f5] font-semibold mb-2">
          Marketplace coming soon
        </h3>
        <p className="text-[#a1a1aa] text-sm max-w-sm">
          The connector marketplace will launch in Phase 3. For now, use the
          built-in Postgres and REST API connectors.
        </p>
      </div>
    </div>
  );
}

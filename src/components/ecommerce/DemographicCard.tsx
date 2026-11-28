"use client";
import Link from "next/link";
import type { PaymentSystemShareItem } from "./types";

interface Props {
  systems?: PaymentSystemShareItem[];
}

const SYSTEM_META: Record<string, { label: string; color: string }> = {
  EPS: { label: "EPS (bKash / Cards)", color: "bg-indigo-500" },
  MIXPAY: { label: "MixPay Crypto", color: "bg-cyan-500" },
  CRYPTOMUS: { label: "Cryptomus", color: "bg-amber-500" },
  BINANCE_PAY: { label: "Binance Pay", color: "bg-yellow-500" },
  PAYSTATION: { label: "PayStation", color: "bg-pink-500" },
  WALLET_BUY: { label: "Wallet Buy", color: "bg-emerald-500" },
};

export default function DemographicCard({ systems = [] }: Props) {
  const totalUsd = systems.reduce((sum, s) => sum + s.successAmountUsd, 0);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] sm:p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Payment System Share
          </h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            Last 30 days completed volume by gateway
          </p>
        </div>
        <Link
          href="/purchase"
          className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
        >
          Details →
        </Link>
      </div>

      {systems.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-400">No gateway data in the last 30 days.</p>
      ) : (
        <div className="space-y-4">
          {systems.map((sys) => {
            const meta = SYSTEM_META[sys.paymentSystem] || {
              label: sys.paymentSystem,
              color: "bg-brand-500",
            };
            const pct = totalUsd > 0 ? Math.round((sys.successAmountUsd / totalUsd) * 100) : 0;

            return (
              <div key={sys.paymentSystem} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white/90">{meta.label}</p>
                    <span className="text-xs text-gray-400">
                      {sys.successfulCount} paid / {sys.totalCount} txns · ${sys.successAmountUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <span className="font-semibold text-gray-800 dark:text-white/90">{pct}%</span>
                </div>
                <div className="relative h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${meta.color}`}
                    style={{ width: `${Math.max(pct, sys.successAmountUsd > 0 ? 3 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { GroupIcon, DollarLineIcon, CheckCircleIcon, BoxIconLine } from "@/icons";

interface UnifiedPurchaseItem {
  id: string;
  userId: number;
  email: string;
  proxyAccount: string | null;
  paymentSystem: string;
  transactionType: string;
  proxyType: string;
  amountUsd: number;
  amountBdt: number;
  status: string;
  orderId: string | null;
  gatewayTxId: string | null;
  description: string | null;
  failureReason: string | null;
  createdAt: string;
}

interface UnifiedPurchaseMetrics {
  totalCount: number;
  uniqueUsers: number;
  totalAmountUsd: number;
  totalAmountBdt: number;
  successfulCount: number;
  successAmountUsd: number;
  successAmountBdt: number;
}

interface PaymentSystemSummary {
  paymentSystem: string;
  totalCount: number;
  successfulCount: number;
  successAmountUsd: number;
  successAmountBdt: number;
}

interface UnifiedPurchasesResponse {
  items: UnifiedPurchaseItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  metrics: UnifiedPurchaseMetrics;
  systemBreakdown?: PaymentSystemSummary[];
}

const SYSTEM_LABELS: Record<string, { label: string; cls: string }> = {
  PAYSTATION: { label: "PayStation", cls: "bg-pink-50 text-pink-700 border border-pink-200 dark:bg-pink-500/10 dark:text-pink-400 dark:border-pink-500/20" },
  EPS: { label: "EPS", cls: "bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20" },
  CRYPTOMUS: { label: "Cryptomus", cls: "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20" },
  BINANCE_PAY: { label: "Binance Pay", cls: "bg-yellow-50 text-yellow-700 border border-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-400 dark:border-yellow-500/20" },
  MIXPAY: { label: "MixPay", cls: "bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20" },
  WALLET_BUY: { label: "Wallet Buy", cls: "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20" },
  RESELLER: { label: "Reseller", cls: "bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20" },
  AFFILIATE: { label: "Affiliate", cls: "bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-500/10 dark:text-teal-400 dark:border-teal-500/20" },
  ADMIN_ADJUST: { label: "Admin Adjust", cls: "bg-gray-100 text-gray-700 border border-gray-200 dark:bg-gray-500/10 dark:text-gray-300 dark:border-gray-500/20" },
};

function SystemBadge({ system }: { system: string }) {
  const info = SYSTEM_LABELS[system] || {
    label: system,
    cls: "bg-gray-100 text-gray-700 border border-gray-200 dark:bg-gray-500/10 dark:text-gray-300 dark:border-gray-500/20",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${info.cls}`}>
      {info.label}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    Success: "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400",
    Failed: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400",
    Pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400",
    Cancelled: "bg-gray-100 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400",
    Expired: "bg-gray-100 text-gray-600 dark:bg-gray-500/20 dark:text-gray-400",
  };
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorMap[status] || "bg-gray-100 text-gray-600"}`}>
      {status}
    </span>
  );
}

function formatDate(dateStr: string) {
  if (!dateStr) return "—";
  const hasTz = /[zZ]$|[+-]\d{2}:?\d{2}$/.test(dateStr);
  const d = new Date(hasTz ? dateStr : `${dateStr}Z`);
  return d.toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function getBdDateString(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
}

export default function PurchasePage() {
  const [data, setData] = useState<UnifiedPurchasesResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const pageSize = 20;

  const [startDate, setStartDate] = useState(() => getBdDateString(-7));
  const [endDate, setEndDate] = useState(() => getBdDateString(0));

  const [paymentSystem, setPaymentSystem] = useState("ALL");
  const [status, setStatus] = useState("");
  const [proxyType, setProxyType] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const fetchPurchases = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      if (paymentSystem && paymentSystem !== "ALL") params.set("paymentSystem", paymentSystem);
      if (status) params.set("status", status);
      if (proxyType) params.set("proxyType", proxyType);
      if (search) params.set("search", search);

      const res = await apiFetch(`/api/Admin/purchases?${params}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const json: UnifiedPurchasesResponse = await res.json();
      setData(json);
    } catch {
      toast.error("Failed to load purchases.");
    } finally {
      setLoading(false);
    }
  }, [page, startDate, endDate, paymentSystem, status, proxyType, search]);

  useEffect(() => {
    fetchPurchases();
  }, [fetchPurchases]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const metrics = data?.metrics;

  return (
    <div className="space-y-4">
      {/* Metrics Cards (Compact, 100% Server-Side Aggregated) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Total Users</span>
            <div className="flex items-center justify-center w-8 h-8 shrink-0 bg-blue-50 text-blue-600 rounded-lg dark:bg-blue-500/10 dark:text-blue-400">
              <GroupIcon className="w-6 h-6 scale-75" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
              {loading && !data ? <span className="animate-pulse text-gray-400">...</span> : (metrics?.uniqueUsers ?? 0).toLocaleString()}
            </h3>
            <p className="mt-0.5 text-[11px] text-gray-400 dark:text-gray-500">Unique accounts</p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Total Volume</span>
            <div className="flex items-center justify-center w-8 h-8 shrink-0 bg-emerald-50 text-emerald-600 rounded-lg dark:bg-emerald-500/10 dark:text-emerald-400">
              <DollarLineIcon className="w-6 h-6 scale-75" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
              {loading && !data
                ? <span className="animate-pulse text-gray-400">...</span>
                : `$${(metrics?.totalAmountUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </h3>
            <p className="mt-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              ≈ ৳{(metrics?.totalAmountBdt ?? 0).toLocaleString()} BDT
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Completed Volume</span>
            <div className="flex items-center justify-center w-8 h-8 shrink-0 bg-purple-50 text-purple-600 rounded-lg dark:bg-purple-500/10 dark:text-purple-400">
              <CheckCircleIcon className="w-6 h-6 scale-75" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
              {loading && !data
                ? <span className="animate-pulse text-gray-400">...</span>
                : `$${(metrics?.successAmountUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </h3>
            <p className="mt-0.5 text-[11px] font-medium text-purple-600 dark:text-purple-400">
              ≈ ৳{(metrics?.successAmountBdt ?? 0).toLocaleString()} ({metrics?.successfulCount ?? 0} txns)
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-3.5 dark:border-gray-800 dark:bg-white/[0.03] shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Total Transactions</span>
            <div className="flex items-center justify-center w-8 h-8 shrink-0 bg-amber-50 text-amber-600 rounded-lg dark:bg-amber-500/10 dark:text-amber-400">
              <BoxIconLine className="w-6 h-6 scale-75" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white/90">
              {loading && !data ? <span className="animate-pulse text-gray-400">...</span> : (metrics?.totalCount ?? 0).toLocaleString()}
            </h3>
            <p className="mt-0.5 text-[11px] text-gray-400 dark:text-gray-500">All matching records</p>
          </div>
        </div>
      </div>

      {/* Per-Payment-System Clickable Breakdown Cards */}
      {(() => {
        const defaultSystems = ["PAYSTATION", "EPS", "CRYPTOMUS", "BINANCE_PAY", "MIXPAY", "WALLET_BUY"];
        const breakdownMap = new Map<string, PaymentSystemSummary>();
        (data?.systemBreakdown || []).forEach((s) => breakdownMap.set(s.paymentSystem, s));
        const extraSystems = (data?.systemBreakdown || [])
          .map((s) => s.paymentSystem)
          .filter((sys) => !defaultSystems.includes(sys) && (breakdownMap.get(sys)?.totalCount ?? 0) > 0);
        const systemsToRender = [...defaultSystems, ...extraSystems];

        return (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {systemsToRender.map((sysKey) => {
              const info = breakdownMap.get(sysKey);
              const isSelected = paymentSystem === sysKey;
              return (
                <button
                  key={sysKey}
                  type="button"
                  onClick={() => {
                    setPaymentSystem(isSelected ? "ALL" : sysKey);
                    setPage(1);
                  }}
                  className={`text-left rounded-xl border p-4 transition-all shadow-sm ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/30 dark:border-blue-500 dark:bg-blue-500/10"
                      : "border-gray-200 bg-white hover:border-blue-300 dark:border-gray-800 dark:bg-white/[0.03] dark:hover:border-gray-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <SystemBadge system={sysKey} />
                  </div>
                  <div className="text-lg font-bold text-gray-800 dark:text-white/90">
                    ${(info?.successAmountUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    ≈ ৳{(info?.successAmountBdt ?? 0).toLocaleString()}
                  </div>
                  <div className="mt-1.5 text-[11px] text-gray-400 dark:text-gray-500">
                    {info?.successfulCount ?? 0} paid / {info?.totalCount ?? 0} txns
                  </div>
                </button>
              );
            })}
          </div>
        );
      })()}

      {/* Header & Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-white/[0.03]">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="mb-1 text-2xl font-semibold text-gray-800 dark:text-white/90">Purchase &amp; Payments</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {data ? `${data.totalCount} total records — Page ${data.page} of ${Math.max(1, data.totalPages)}` : "Loading..."}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-wrap gap-2 items-end">
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); setPage(1); }}
                  className="date-filter-input block w-full sm:w-auto rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); setPage(1); }}
                  className="date-filter-input block w-full sm:w-auto rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Payment System</label>
                <select
                  value={paymentSystem}
                  onChange={(e) => { setPaymentSystem(e.target.value); setPage(1); }}
                  className="block w-full sm:w-auto rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white/90"
                >
                  <option value="ALL">All Systems</option>
                  <option value="PAYSTATION">PayStation (bKash)</option>
                  <option value="EPS">EPS Gateway</option>
                  <option value="CRYPTOMUS">Cryptomus</option>
                  <option value="BINANCE_PAY">Binance Pay</option>
                  <option value="MIXPAY">MixPay</option>
                  <option value="WALLET_BUY">Wallet Purchase</option>
                  <option value="RESELLER">Reseller Transfer</option>
                  <option value="AFFILIATE">Affiliate Convert</option>
                  <option value="ADMIN_ADJUST">Admin Adjust</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Proxy Network</label>
                <select
                  value={proxyType}
                  onChange={(e) => { setProxyType(e.target.value); setPage(1); }}
                  className="block w-full sm:w-auto rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white/90"
                >
                  <option value="">All Networks</option>
                  <option value="Residential">Residential</option>
                  <option value="Premium">Premium</option>
                  <option value="Wallet">Wallet Top-Up</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                  className="block w-full sm:w-auto rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white/90"
                >
                  <option value="">All Status</option>
                  <option value="Success">Success</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>
            </div>

            <form onSubmit={handleSearch} className="flex gap-2 w-full lg:w-auto">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search email, proxy, order, TxID..."
                className="block w-full sm:w-64 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white/90 dark:placeholder-gray-500"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
              >
                Search
              </button>
              {search && (
                <button
                  type="button"
                  onClick={() => { setSearch(""); setSearchInput(""); setPage(1); }}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden dark:border-gray-700 dark:bg-white/[0.03]">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-700">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">User</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">System</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Proxy / Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Order / TxID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Details</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Date</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-400">Loading...</td>
                </tr>
              ) : data?.items.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                    {search ? `No records matching "${search}".` : "No purchases found for the selected filters."}
                  </td>
                </tr>
              ) : (
                data?.items.map((item) => {
                  const isPremium = item.proxyType === "Premium";
                  const isRes = item.proxyType === "Residential";

                  return (
                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3">
                        <div className="font-medium text-gray-800 dark:text-white/90">{item.email}</div>
                        <div className="font-mono text-xs text-gray-400">{item.proxyAccount || "—"}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <SystemBadge system={item.paymentSystem} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            isPremium
                              ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20"
                              : isRes
                                ? "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20"
                                : "bg-gray-100 text-gray-600 dark:bg-gray-500/20 dark:text-gray-300"
                          }`}
                        >
                          {isPremium ? "👑 " : isRes ? "🌐 " : "💳 "}{item.proxyType}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs text-gray-700 dark:text-gray-200 max-w-[180px] truncate" title={item.orderId || ""}>
                          {item.orderId || "—"}
                        </div>
                        {item.gatewayTxId && (
                          <div className="font-mono text-[11px] text-gray-400 max-w-[180px] truncate" title={item.gatewayTxId}>
                            Tx: {item.gatewayTxId}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300 max-w-[240px]">
                        <div className="truncate" title={item.description || ""}>
                          {item.description || item.transactionType}
                        </div>
                        {item.failureReason && (
                          <div className="mt-0.5 text-[11px] text-red-600 dark:text-red-400 truncate" title={item.failureReason}>
                            {item.failureReason}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="font-semibold text-gray-800 dark:text-white/90">
                          ${item.amountUsd.toFixed(2)}
                        </div>
                        <div className="text-[11px] text-gray-400">
                          ৳{item.amountBdt.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {formatDate(item.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Link
                          href={`/user-info?email=${encodeURIComponent(item.email)}`}
                          className="inline-flex items-center rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Showing {(data.page - 1) * data.pageSize + 1}–{Math.min(data.page * data.pageSize, data.totalCount)} of {data.totalCount}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={data.page <= 1}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Previous
              </button>
              <div className="flex items-center gap-1">
                {(() => {
                  const pages: React.ReactNode[] = [];
                  const total = data.totalPages;
                  const current = data.page;
                  const start = Math.max(1, current - 2);
                  const end = Math.min(total, current + 2);

                  if (start > 1) {
                    pages.push(
                      <button key={1} onClick={() => setPage(1)} className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700">1</button>
                    );
                    if (start > 2) pages.push(<span key="dots1" className="px-1 text-gray-400">⋯</span>);
                  }

                  for (let i = start; i <= end; i++) {
                    pages.push(
                      <button
                        key={i}
                        onClick={() => setPage(i)}
                        className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium ${
                          i === current
                            ? "bg-blue-600 text-white"
                            : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                        }`}
                      >
                        {i}
                      </button>
                    );
                  }

                  if (end < total) {
                    if (end < total - 1) pages.push(<span key="dots2" className="px-1 text-gray-400">⋯</span>);
                    pages.push(
                      <button key={total} onClick={() => setPage(total)} className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700">{total}</button>
                    );
                  }

                  return pages;
                })()}
              </div>
              <button
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={data.page >= data.totalPages}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

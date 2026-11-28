"use client";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import type { RecentOrderItem } from "./types";

interface Props {
  orders?: RecentOrderItem[];
}

const SYSTEM_LABELS: Record<string, string> = {
  EPS: "EPS",
  MIXPAY: "MixPay",
  CRYPTOMUS: "Cryptomus",
  BINANCE_PAY: "Binance Pay",
  PAYSTATION: "PayStation",
  WALLET_BUY: "Wallet Buy",
  RESELLER: "Reseller",
  AFFILIATE: "Affiliate",
  ADMIN_ADJUST: "Admin Adjust",
};

function formatBdDate(dateStr: string) {
  if (!dateStr) return "—";
  const hasTz = /[zZ]$|[+-]\d{2}:?\d{2}$/.test(dateStr);
  const d = new Date(hasTz ? dateStr : `${dateStr}Z`);
  return d.toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export default function RecentOrders({ orders = [] }: Props) {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6">
      <div className="flex flex-col gap-2 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Recent Purchases &amp; Payments
          </h3>
        </div>

        <Link
          href="/purchase"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-theme-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-white/[0.03]"
        >
          See all
        </Link>
      </div>

      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-gray-100 dark:border-gray-800 border-y">
            <TableRow>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                User
              </TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                System
              </TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                Amount
              </TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                Status
              </TableCell>
              <TableCell isHeader className="py-3 font-medium text-gray-500 text-end text-theme-xs dark:text-gray-400">
                Date
              </TableCell>
            </TableRow>
          </TableHeader>

          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {orders.length === 0 ? (
              <TableRow>
                <td className="py-8 text-center text-gray-400" colSpan={5}>
                  No recent transactions.
                </td>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="py-3">
                    <Link
                      href={`/user-info?email=${encodeURIComponent(order.email)}`}
                      className="font-medium text-gray-800 text-theme-sm hover:text-blue-600 dark:text-white/90 dark:hover:text-blue-400"
                    >
                      {order.email}
                    </Link>
                    <div className="text-gray-400 text-theme-xs truncate max-w-[180px]">
                      {order.description || order.proxyType}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-gray-600 text-theme-sm dark:text-gray-300 whitespace-nowrap">
                    {SYSTEM_LABELS[order.paymentSystem] || order.paymentSystem}
                  </TableCell>
                  <TableCell className="py-3 text-gray-800 font-semibold text-theme-sm dark:text-white/90 whitespace-nowrap">
                    ${order.amountUsd.toFixed(2)}
                  </TableCell>
                  <TableCell className="py-3 whitespace-nowrap">
                    <Badge
                      size="sm"
                      color={
                        order.status === "Success"
                          ? "success"
                          : order.status === "Pending"
                            ? "warning"
                            : "error"
                      }
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3 text-end text-gray-500 text-theme-xs dark:text-gray-400 whitespace-nowrap">
                    {formatBdDate(order.createdAt)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

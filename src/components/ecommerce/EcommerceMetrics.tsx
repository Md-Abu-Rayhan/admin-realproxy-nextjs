"use client";
import React from "react";
import Badge from "../ui/badge/Badge";
import { ArrowDownIcon, ArrowUpIcon, BoxIconLine, GroupIcon } from "@/icons";
import type { DashboardOverviewData } from "./types";

interface Props {
  data?: DashboardOverviewData | null;
  loading?: boolean;
}

export const EcommerceMetrics = ({ data, loading }: Props) => {
  const usersGrowth = data?.usersGrowthPct ?? 0;
  const ordersGrowth = data?.ordersGrowthPct ?? 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6">
      {/* Total Users */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
          <GroupIcon className="text-gray-800 size-6 dark:text-white/90" />
        </div>

        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Total Users
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {loading && !data ? "..." : (data?.totalUsers ?? 0).toLocaleString()}
            </h4>
            <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              +{data?.newUsersThisMonth ?? 0} this month
            </p>
          </div>
          <Badge color={usersGrowth >= 0 ? "success" : "error"}>
            {usersGrowth >= 0 ? <ArrowUpIcon /> : <ArrowDownIcon className="text-error-500" />}
            {Math.abs(usersGrowth).toFixed(1)}%
          </Badge>
        </div>
      </div>

      {/* Successful Orders & Revenue */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6">
        <div className="flex items-center justify-center w-12 h-12 bg-gray-100 rounded-xl dark:bg-gray-800">
          <BoxIconLine className="text-gray-800 dark:text-white/90" />
        </div>
        <div className="flex items-end justify-between mt-5">
          <div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              Paid Orders
            </span>
            <h4 className="mt-2 font-bold text-gray-800 text-title-sm dark:text-white/90">
              {loading && !data ? "..." : (data?.totalSuccessOrders ?? 0).toLocaleString()}
            </h4>
            <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              ${(data?.totalRevenueUsd ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} total
            </p>
          </div>

          <Badge color={ordersGrowth >= 0 ? "success" : "error"}>
            {ordersGrowth >= 0 ? <ArrowUpIcon /> : <ArrowDownIcon className="text-error-500" />}
            {Math.abs(ordersGrowth).toFixed(1)}%
          </Badge>
        </div>
      </div>
    </div>
  );
};

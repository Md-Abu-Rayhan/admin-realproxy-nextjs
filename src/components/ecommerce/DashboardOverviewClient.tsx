"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "@/lib/api";
import { EcommerceMetrics } from "./EcommerceMetrics";
import MonthlyTarget from "./MonthlyTarget";
import MonthlySalesChart from "./MonthlySalesChart";
import StatisticsChart from "./StatisticsChart";
import RecentOrders from "./RecentOrders";
import DemographicCard from "./DemographicCard";
import type { DashboardOverviewData } from "./types";

const CACHE_KEY = "admin_dashboard_overview_v1";

export default function DashboardOverviewClient() {
  const [data, setData] = useState<DashboardOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let hasCached = false;

    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        setData(JSON.parse(raw));
        setLoading(false);
        hasCached = true;
      }
    } catch {
      // Ignore storage errors
    }

    (async () => {
      try {
        const res = await apiFetch("/api/Admin/dashboard-overview");
        if (!res.ok) throw new Error("Failed");
        const json: DashboardOverviewData = await res.json();
        if (active) {
          setData(json);
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify(json));
          } catch {
            // Ignore storage quota errors
          }
        }
      } catch {
        if (active && !hasCached) toast.error("Failed to load dashboard overview.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="grid grid-cols-12 gap-4 md:gap-6">
      <div className="col-span-12 space-y-6 xl:col-span-7">
        <EcommerceMetrics data={data} loading={loading} />
        <MonthlySalesChart monthlyRevenue={data?.monthlyRevenue} />
      </div>

      <div className="col-span-12 xl:col-span-5">
        <MonthlyTarget data={data} />
      </div>

      <div className="col-span-12">
        <StatisticsChart dailyTrend={data?.dailyTrend} />
      </div>

      <div className="col-span-12 xl:col-span-5">
        <DemographicCard systems={data?.paymentSystemShare} />
      </div>

      <div className="col-span-12 xl:col-span-7">
        <RecentOrders orders={data?.recentOrders} />
      </div>
    </div>
  );
}

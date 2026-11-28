"use client";
import dynamic from "next/dynamic";
import { ApexOptions } from "apexcharts";
import type { DailyTrendPoint } from "./types";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface Props {
  dailyTrend?: DailyTrendPoint[];
}

export default function StatisticsChart({ dailyTrend = [] }: Props) {
  const categories = dailyTrend.map((d) => d.dateLabel);
  const revenueData = dailyTrend.map((d) => Number(d.revenueUsd.toFixed(2)));
  const orderData = dailyTrend.map((d) => d.orderCount);

  const options: ApexOptions = {
    legend: {
      show: true,
      position: "top",
      horizontalAlign: "left",
    },
    colors: ["#465FFF", "#10B981"],
    chart: {
      fontFamily: "Outfit, sans-serif",
      height: 310,
      type: "area",
      toolbar: { show: false },
    },
    stroke: {
      curve: "smooth",
      width: [2, 2],
    },
    fill: {
      type: "gradient",
      gradient: {
        opacityFrom: 0.45,
        opacityTo: 0,
      },
    },
    markers: {
      size: 0,
      strokeColors: "#fff",
      strokeWidth: 2,
      hover: { size: 5 },
    },
    grid: {
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    dataLabels: { enabled: false },
    tooltip: {
      enabled: true,
      shared: true,
    },
    xaxis: {
      type: "category",
      categories,
      tickAmount: 10,
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: [
      {
        title: { text: "Revenue ($)" },
        labels: {
          style: { fontSize: "12px", colors: ["#6B7280"] },
          formatter: (val: number) => `$${val.toFixed(0)}`,
        },
      },
      {
        opposite: true,
        title: { text: "Paid Orders" },
        labels: {
          style: { fontSize: "12px", colors: ["#6B7280"] },
          formatter: (val: number) => `${Math.round(val)}`,
        },
      },
    ],
  };

  const series = [
    { name: "Revenue ($)", data: revenueData },
    { name: "Paid Orders", data: orderData },
  ];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white px-5 pb-5 pt-5 dark:border-gray-800 dark:bg-white/[0.03] sm:px-6 sm:pt-6">
      <div className="flex flex-col gap-2 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            30-Day Revenue &amp; Orders Trend
          </h3>
          <p className="mt-1 text-gray-500 text-theme-sm dark:text-gray-400">
            Daily paid revenue (USD) and order count in Bangladesh time
          </p>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto custom-scrollbar">
        <div className="min-w-[700px] xl:min-w-full">
          <Chart options={options} series={series} type="area" height={310} />
        </div>
      </div>
    </div>
  );
}

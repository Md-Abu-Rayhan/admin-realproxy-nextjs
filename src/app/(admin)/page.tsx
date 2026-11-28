import type { Metadata } from "next";
import DashboardOverviewClient from "@/components/ecommerce/DashboardOverviewClient";

export const metadata: Metadata = {
  title: "Dashboard | RealProxy Admin",
  description: "RealProxy Admin Dashboard Overview",
};

export default function AdminHomePage() {
  return <DashboardOverviewClient />;
}

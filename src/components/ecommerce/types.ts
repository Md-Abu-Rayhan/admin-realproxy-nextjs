export interface MonthlyRevenuePoint {
  month: number;
  label: string;
  revenueUsd: number;
  orderCount: number;
}

export interface DailyTrendPoint {
  dateLabel: string;
  revenueUsd: number;
  orderCount: number;
}

export interface PaymentSystemShareItem {
  paymentSystem: string;
  totalCount: number;
  successfulCount: number;
  successAmountUsd: number;
  successAmountBdt: number;
}

export interface RecentOrderItem {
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

export interface DashboardOverviewData {
  totalUsers: number;
  newUsersThisMonth: number;
  usersGrowthPct: number;
  totalSuccessOrders: number;
  ordersThisMonth: number;
  ordersGrowthPct: number;
  totalRevenueUsd: number;
  thisMonthRevenueUsd: number;
  lastMonthRevenueUsd: number;
  todayRevenueUsd: number;
  monthlyTargetUsd: number;
  revenueGrowthPct: number;
  monthlyRevenue: MonthlyRevenuePoint[];
  dailyTrend: DailyTrendPoint[];
  paymentSystemShare: PaymentSystemShareItem[];
  recentOrders: RecentOrderItem[];
}

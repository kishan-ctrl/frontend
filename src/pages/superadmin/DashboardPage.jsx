import { useState, useCallback }        from 'react';
import {
  ShoppingCart, DollarSign, Users,
  TrendingUp, Package, CreditCard,
} from 'lucide-react';
import {
  useGetDashboardSummaryQuery,
  useGetRevenueChartQuery,
  useGetOrdersBreakdownQuery,
  useGetTopItemsQuery,
  useGetPaymentBreakdownQuery,
  useGetBranchComparisonQuery,
  useGetStaffPerformanceQuery,
} from '../../features/reports/reportsApi';
import StatCard        from '../../components/common/StatCard';
import DateRangeFilter from '../../components/common/DateRangeFilter';
import RevenueChart    from '../../components/reports/RevenueChart';
import OrdersDonut     from '../../components/reports/OrdersDonut';
import TopItemsChart   from '../../components/reports/TopItemsChart';
import PaymentPieChart from '../../components/reports/PaymentPieChart';
import BranchTable     from '../../components/reports/BranchTable';
import StaffTable      from '../../components/reports/StaffTable';
import HourlyChart     from '../../components/reports/HourlyChart';
import { useAuth }     from '../../hooks/useAuth';
import { format, subDays, startOfMonth } from 'date-fns';

const fmt = (d) => format(d, 'yyyy-MM-dd');

const DashboardPage = () => {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState({
    from: fmt(startOfMonth(new Date())),
    to:   fmt(new Date()),
  });
  const [groupBy, setGroupBy] = useState('day');

  const params = { ...filters };

  const { data: summaryData, isLoading: summaryLoading } = useGetDashboardSummaryQuery(params);
  const { data: revenueData, isLoading: revenueLoading } = useGetRevenueChartQuery({ ...params, groupBy });
  const { data: ordersData,  isLoading: ordersLoading  } = useGetOrdersBreakdownQuery(params);
  const { data: itemsData,   isLoading: itemsLoading   } = useGetTopItemsQuery({ ...params, limit: 8 });
  const { data: payData,     isLoading: payLoading      } = useGetPaymentBreakdownQuery(params);
  const { data: branchData,  isLoading: branchLoading  } = useGetBranchComparisonQuery(params, { skip: !isAdmin() });
  const { data: staffData,   isLoading: staffLoading   } = useGetStaffPerformanceQuery(params);

  const summary  = summaryData?.data?.summary;
  const loading  = summaryLoading;

  const handleDateChange = useCallback((range) => setFilters(range), []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {filters.from} — {filters.to}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value)}
            className="input w-auto text-sm"
          >
            <option value="day">Daily</option>
            <option value="week">Weekly</option>
            <option value="month">Monthly</option>
          </select>
          <DateRangeFilter onChange={handleDateChange} />
        </div>
      </div>

      {/* ── Stat Cards Row ─────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Total Revenue"
          value={summary?.revenue?.total || 0}
          prefix="RS "
          subtitle={`Tax: RS ${(summary?.revenue?.tax || 0).toFixed(2)}`}
          growth={summary?.revenue?.growth}
          icon={DollarSign}
          iconColor="text-green-600"
          iconBg="bg-green-50"
          loading={loading}
        />
        <StatCard
          title="Total Orders"
          value={summary?.orders?.total || 0}
          subtitle={`${summary?.orders?.completed || 0} completed · ${summary?.orders?.cancelled || 0} cancelled`}
          growth={summary?.orders?.growth}
          icon={ShoppingCart}
          iconColor="text-primary-600"
          iconBg="bg-primary-50"
          loading={loading}
        />
        <StatCard
          title="Customers"
          value={summary?.customers?.total || 0}
          subtitle={`${summary?.customers?.new || 0} new this period`}
          icon={Users}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
          loading={loading}
        />
        <StatCard
          title="Avg Order Value"
          value={summary?.orders?.total
            ? ((summary?.revenue?.total || 0) / summary.orders.total)
            : 0}
          prefix="RS "
          subtitle="Per completed order"
          icon={TrendingUp}
          iconColor="text-orange-600"
          iconBg="bg-orange-50"
          loading={loading}
        />
      </div>

      {/* ── Revenue Chart ──────────────────────────── */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Revenue Over Time</h2>
          <span className="text-xs text-gray-400 capitalize">{groupBy} breakdown</span>
        </div>
        <RevenueChart data={revenueData?.data?.chart || []} loading={revenueLoading} />
      </div>

      {/* ── Orders + Payments Row ──────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Orders by Status</h2>
          <OrdersDonut data={ordersData?.data?.byStatus || []} loading={ordersLoading} />
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Order Types</h2>
          <OrdersDonut
            data={ordersData?.data?.byType || []}
            loading={ordersLoading}
            colorSet="types"
          />
        </div>
        <div className="card p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Payment Methods</h2>
          <PaymentPieChart data={payData?.data?.payments || []} loading={payLoading} />
        </div>
      </div>

      {/* ── Hourly Chart ───────────────────────────── */}
      <div className="card p-5">
        <h2 className="font-semibold text-gray-800 mb-4">Peak Hours</h2>
        <HourlyChart data={ordersData?.data?.byHour || []} loading={ordersLoading} />
      </div>

      {/* ── Top Items ──────────────────────────────── */}
      <div className="card p-5">
        <h2 className="font-semibold text-gray-800 mb-4">Top Selling Items</h2>
        <TopItemsChart data={itemsData?.data?.items || []} loading={itemsLoading} />
      </div>

      {/* ── Branch Comparison (admin only) ─────────── */}
      {isAdmin() && (
        <div className="card p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Branch Performance</h2>
          <BranchTable data={branchData?.data?.branches || []} loading={branchLoading} />
        </div>
      )}

      {/* ── Staff Performance ──────────────────────── */}
      <div className="card p-5">
        <h2 className="font-semibold text-gray-800 mb-4">Staff Performance</h2>
        <StaffTable data={staffData?.data?.staff || []} loading={staffLoading} />
      </div>
    </div>
  );
};

export default DashboardPage;
import { useState, useCallback } from 'react';
import { Download }              from 'lucide-react';
import {
  useGetRevenueChartQuery,
  useGetOrdersBreakdownQuery,
  useGetTopItemsQuery,
  useGetPaymentBreakdownQuery,
  useGetStaffPerformanceQuery,
  useGetInventoryAnalyticsQuery,
} from '../../features/reports/reportsApi';
import DateRangeFilter from '../../components/common/DateRangeFilter';
import RevenueChart    from '../../components/reports/RevenueChart';
import OrdersDonut     from '../../components/reports/OrdersDonut';
import TopItemsChart   from '../../components/reports/TopItemsChart';
import PaymentPieChart from '../../components/reports/PaymentPieChart';
import StaffTable      from '../../components/reports/StaffTable';
import { format, startOfMonth } from 'date-fns';
import { clsx }        from 'clsx';

const fmt   = (d) => format(d, 'yyyy-MM-dd');
const TABS  = ['Revenue','Orders','Items','Payments','Staff','Inventory'];

const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState('Revenue');
  const [groupBy,   setGroupBy]   = useState('day');
  const [filters,   setFilters]   = useState({
    from: fmt(startOfMonth(new Date())),
    to:   fmt(new Date()),
  });

  const params = { ...filters };

  const { data: revenueData, isLoading: rL } = useGetRevenueChartQuery({ ...params, groupBy });
  const { data: ordersData,  isLoading: oL } = useGetOrdersBreakdownQuery(params);
  const { data: itemsData,   isLoading: iL } = useGetTopItemsQuery({ ...params, limit: 15 });
  const { data: payData,     isLoading: pL } = useGetPaymentBreakdownQuery(params);
  const { data: staffData,   isLoading: sL } = useGetStaffPerformanceQuery(params);
  const { data: invData,     isLoading: vL } = useGetInventoryAnalyticsQuery(params);

  const handleDateChange = useCallback((range) => setFilters(range), []);

  const exportCSV = (rows, filename) => {
    if (!rows?.length) return;
    const keys = Object.keys(rows[0]);
    const csv  = [keys.join(','), ...rows.map((r) => keys.map((k) => r[k]).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `${filename}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Reports</h1>
          <p className="text-sm text-gray-500 mt-0.5">{filters.from} — {filters.to}</p>
        </div>
        <div className="flex items-center gap-3">
          {activeTab === 'Revenue' && (
            <select value={groupBy} onChange={(e) => setGroupBy(e.target.value)} className="input w-auto text-sm">
              <option value="day">Daily</option>
              <option value="week">Weekly</option>
              <option value="month">Monthly</option>
            </select>
          )}
          <DateRangeFilter onChange={handleDateChange} />
          <button
            onClick={() => {
              const exportMap = {
                Items:     { rows: itemsData?.data?.items,          file: 'top-items'   },
                Staff:     { rows: staffData?.data?.staff,          file: 'staff'       },
                Inventory: { rows: invData?.data?.usage,            file: 'inventory'   },
                Payments:  { rows: payData?.data?.payments,         file: 'payments'    },
              };
              const e = exportMap[activeTab];
              if (e) exportCSV(e.rows, e.file);
            }}
            className="btn-secondary gap-2 text-sm"
          >
            <Download size={14} /> Export CSV
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={clsx(
              'px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'Revenue' && (
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-semibold text-gray-800 mb-4">Revenue Trend</h2>
            <RevenueChart data={revenueData?.data?.chart || []} loading={rL} />
          </div>
        </div>
      )}

      {activeTab === 'Orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-5">
            <h2 className="font-semibold text-gray-800 mb-4">By Status</h2>
            <OrdersDonut data={ordersData?.data?.byStatus || []} loading={oL} />
          </div>
          <div className="card p-5">
            <h2 className="font-semibold text-gray-800 mb-4">By Type</h2>
            <OrdersDonut data={ordersData?.data?.byType || []} loading={oL} colorSet="types" />
          </div>
        </div>
      )}

      {activeTab === 'Items' && (
        <div className="card p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Top Selling Items (Top 15)</h2>
          <TopItemsChart data={itemsData?.data?.items || []} loading={iL} />
          {/* Raw table */}
          {!iL && itemsData?.data?.items?.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 px-3 table-header">#</th>
                    <th className="text-left py-2 px-3 table-header">Item</th>
                    <th className="text-right py-2 px-3 table-header">Qty Sold</th>
                    <th className="text-right py-2 px-3 table-header">Orders</th>
                    <th className="text-right py-2 px-3 table-header">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {itemsData.data.items.map((item, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="py-2.5 px-3 text-gray-400">{i+1}</td>
                      <td className="py-2.5 px-3 font-medium text-gray-800">{item.name}</td>
                      <td className="py-2.5 px-3 text-right text-gray-600">{item.qty}</td>
                      <td className="py-2.5 px-3 text-right text-gray-600">{item.orders}</td>
                      <td className="py-2.5 px-3 text-right font-semibold text-gray-800">
                        RS {item.revenue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'Payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card p-5">
            <h2 className="font-semibold text-gray-800 mb-4">Payment Methods</h2>
            <PaymentPieChart data={payData?.data?.payments || []} loading={pL} />
          </div>
          <div className="card p-5">
            <h2 className="font-semibold text-gray-800 mb-4">Payment Summary</h2>
            {!pL && (
              <div className="space-y-3">
                {(payData?.data?.payments || []).map((p, i) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-medium text-gray-800 capitalize">{p._id}</p>
                      <p className="text-xs text-gray-400">{p.count} transactions</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">RS {p.total.toFixed(2)}</p>
                      <p className="text-xs text-gray-400">avg RS {p.avg.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'Staff' && (
        <div className="card p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Staff Performance</h2>
          <StaffTable data={staffData?.data?.staff || []} loading={sL} />
        </div>
      )}

      {activeTab === 'Inventory' && (
        <div className="card p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Item Usage Analytics</h2>
          {vL ? (
            <div className="skeleton h-64 rounded-xl" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left py-2 px-3 table-header">#</th>
                    <th className="text-left py-2 px-3 table-header">Item Name</th>
                    <th className="text-right py-2 px-3 table-header">Qty Sold</th>
                    <th className="text-right py-2 px-3 table-header">Revenue</th>
                    <th className="py-2 px-3 table-header">Demand</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(invData?.data?.usage || []).map((item, i) => {
                    const maxQty = Math.max(...(invData?.data?.usage||[]).map(u=>u.qty),1);
                    return (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="py-2.5 px-3 text-gray-400">{i+1}</td>
                        <td className="py-2.5 px-3 font-medium text-gray-800">{item._id}</td>
                        <td className="py-2.5 px-3 text-right text-gray-600">{item.qty}</td>
                        <td className="py-2.5 px-3 text-right font-semibold text-gray-800">
                          RS {item.revenue.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                              <div
                                className="bg-primary-500 h-1.5 rounded-full"
                                style={{ width: `${(item.qty/maxQty)*100}%` }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {(!invData?.data?.usage?.length) && (
                <p className="text-center text-gray-400 text-sm py-8">No inventory data for this period</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
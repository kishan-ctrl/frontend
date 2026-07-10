const BranchTable = ({ data = [], loading }) => {
  if (loading) return (
    <div className="space-y-2">
      {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)}
    </div>
  );

  if (!data.length) return (
    <p className="text-sm text-gray-400 text-center py-6">No branch data available</p>
  );

  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left py-2 px-3 table-header">Branch</th>
            <th className="text-right py-2 px-3 table-header">Orders</th>
            <th className="text-right py-2 px-3 table-header">Revenue</th>
            <th className="text-right py-2 px-3 table-header">Avg Order</th>
            <th className="py-2 px-3 table-header w-40">Share</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {data.map((row, i) => (
            <tr key={i} className="hover:bg-gray-50">
              <td className="py-3 px-3 font-medium text-gray-800">{row.branchName}</td>
              <td className="py-3 px-3 text-right text-gray-600">{row.orders}</td>
              <td className="py-3 px-3 text-right font-semibold text-gray-800">
                RS {row.revenue.toFixed(2)}
              </td>
              <td className="py-3 px-3 text-right text-gray-600">
                RS {row.avg.toFixed(2)}
              </td>
              <td className="py-3 px-3">
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-primary-500 h-2 rounded-full transition-all"
                      style={{ width: `${(row.revenue / maxRevenue) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-400 w-10 text-right">
                    {((row.revenue / maxRevenue) * 100).toFixed(0)}%
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BranchTable;
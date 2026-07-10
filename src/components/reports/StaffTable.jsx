import { Trophy } from 'lucide-react';
import { clsx }   from 'clsx';

const MEDALS = ['🥇','🥈','🥉'];

const StaffTable = ({ data = [], loading }) => {
  if (loading) return (
    <div className="space-y-2">
      {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)}
    </div>
  );

  if (!data.length) return (
    <p className="text-sm text-gray-400 text-center py-6">No staff data available</p>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left py-2 px-3 table-header w-8">#</th>
            <th className="text-left py-2 px-3 table-header">Staff Member</th>
            <th className="text-right py-2 px-3 table-header">Orders</th>
            <th className="text-right py-2 px-3 table-header">Revenue</th>
            <th className="text-right py-2 px-3 table-header">Avg Order</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {data.map((row, i) => (
            <tr key={i} className={clsx('hover:bg-gray-50', i < 3 && 'bg-yellow-50/30')}>
              <td className="py-3 px-3 text-lg">{MEDALS[i] || <span className="text-sm text-gray-400">{i+1}</span>}</td>
              <td className="py-3 px-3">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center text-xs font-bold text-primary-600">
                    {row.staffName?.charAt(0)?.toUpperCase()}
                  </div>
                  <span className="font-medium text-gray-800">{row.staffName}</span>
                </div>
              </td>
              <td className="py-3 px-3 text-right text-gray-600">{row.orders}</td>
              <td className="py-3 px-3 text-right font-semibold text-gray-800">
                RS {row.revenue.toFixed(2)}
              </td>
              <td className="py-3 px-3 text-right text-gray-600">
                RS {row.avg.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default StaffTable;
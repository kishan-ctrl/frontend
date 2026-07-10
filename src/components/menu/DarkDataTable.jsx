import { ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx } from 'clsx';

const DarkDataTable = ({
  columns = [], data = [], loading = false,
  pagination, onPageChange, emptyMessage = 'No records found',
}) => {
  if (loading) return (
    <div className="bg-[#1e2235] rounded-lg overflow-hidden border border-[#2d3154]">
      <div className="divide-y divide-[#2d3154]">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex gap-4 px-6 py-4">
            {columns.map((_, j) => (
              <div key={j} className="skeleton h-4 flex-1 bg-[#2d3154]" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-[#1e2235] rounded-lg overflow-hidden border border-[#2d3154]">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[#252f45] border-b border-[#2d3154]">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={clsx('px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider', col.className)}>
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2d3154]">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center text-sm text-gray-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : data.map((row, i) => (
              <tr key={row._id || i} className="hover:bg-[#252f45] transition-colors">
                {columns.map((col) => (
                  <td key={col.key} className={clsx('px-6 py-4 text-sm', col.className)}>
                    {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="flex items-center justify-between px-6 py-3 border-t border-[#2d3154] bg-[#252f45]">
          <p className="text-xs text-gray-500">
            Showing {((pagination.page - 1) * pagination.limit) + 1}–
            {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={!pagination.hasPrev}
              className="p-1.5 rounded-lg hover:bg-[#2d3154] disabled:opacity-40 disabled:cursor-not-allowed text-gray-400 hover:text-gray-300 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-3 py-1 text-xs font-medium text-gray-400">
              {pagination.page} / {pagination.totalPages}
            </span>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={!pagination.hasNext}
              className="p-1.5 rounded-lg hover:bg-[#2d3154] disabled:opacity-40 disabled:cursor-not-allowed text-gray-400 hover:text-gray-300 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DarkDataTable;

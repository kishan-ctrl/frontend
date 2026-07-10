import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
ChartJS.register(ArcElement, Tooltip, Legend);

const METHOD_COLORS = {
  cash:    '#22c55e',
  card:    '#3b82f6',
  voucher: '#f59e0b',
  split:   '#a855f7',
};
const METHOD_ICONS = { cash: '💵', card: '💳', voucher: '🎟️', split: '✂️' };

const PaymentPieChart = ({ data = [], loading }) => {
  if (loading) return <div className="skeleton h-52 rounded-full mx-auto w-52" />;
  if (!data.length) return (
    <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No data</div>
  );

  const total = data.reduce((a, d) => a + d.total, 0);

  const chartData = {
    labels:   data.map((d) => `${METHOD_ICONS[d._id] || ''} ${d._id}`),
    datasets: [{
      data:            data.map((d) => d.total),
      backgroundColor: data.map((d) => METHOD_COLORS[d._id] || '#9ca3af'),
      borderWidth:     2,
      borderColor:     '#ffffff',
      hoverOffset:     4,
    }],
  };

  const options = {
    responsive:          true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 }, padding: 8 } },
      tooltip: {
        callbacks: {
          label: (ctx) => {
            const pct = ((ctx.parsed / total) * 100).toFixed(1);
            return ` RS ${ctx.parsed.toFixed(2)} (${pct}%)`;
          },
        },
      },
    },
  };

  return (
    <div>
      <div style={{ height: 160 }}>
        <Pie data={chartData} options={options} />
      </div>
      <div className="mt-3 space-y-1.5">
        {data.map((d) => (
          <div key={d._id} className="flex justify-between text-xs text-gray-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full inline-block" style={{ background: METHOD_COLORS[d._id] || '#9ca3af' }} />
              {d._id} ({d.count} txn)
            </span>
            <span className="font-medium text-gray-800">RS {d.total.toFixed(2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PaymentPieChart;
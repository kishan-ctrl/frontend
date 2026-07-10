import {
  Chart as ChartJS, CategoryScale, LinearScale,
  PointElement, LineElement, BarElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, Filler
);

const RevenueChart = ({ data = [], loading }) => {
  if (loading) return <div className="skeleton h-64 rounded-xl" />;
  if (!data.length) return (
    <div className="h-64 flex items-center justify-center text-gray-400 text-sm">
      No revenue data for this period
    </div>
  );

  const chartData = {
    labels:   data.map((d) => d._id),
    datasets: [
      {
        label:           'Revenue (RS)',
        data:            data.map((d) => d.revenue),
        borderColor:     '#0284c7',
        backgroundColor: 'rgba(2,132,199,0.08)',
        borderWidth:     2,
        pointRadius:     3,
        pointHoverRadius:5,
        tension:         0.4,
        fill:            true,
      },
      {
        label:           'Orders',
        data:            data.map((d) => d.orders),
        borderColor:     '#d946ef',
        backgroundColor: 'transparent',
        borderWidth:     2,
        pointRadius:     3,
        pointHoverRadius:5,
        tension:         0.4,
        yAxisID:         'orders',
      },
    ],
  };

  const options = {
    responsive:          true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'top', labels: { boxWidth: 12, font: { size: 12 } } },
      tooltip: {
        callbacks: {
          label: (ctx) => ctx.datasetIndex === 0
            ? ` RS ${ctx.parsed.y.toFixed(2)}`
            : ` ${ctx.parsed.y} orders`,
        },
      },
    },
    scales: {
      x:      { grid: { color: '#f3f4f6' }, ticks: { font: { size: 11 } } },
      y:      { grid: { color: '#f3f4f6' }, ticks: { font: { size: 11 }, callback: (v) => `RS ${v}` } },
      orders: { position: 'right', grid: { display: false }, ticks: { font: { size: 11 } } },
    },
  };

  return (
    <div style={{ height: 280 }}>
      <Line data={chartData} options={options} />
    </div>
  );
};

export default RevenueChart;
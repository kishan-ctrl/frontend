import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
ChartJS.register(ArcElement, Tooltip, Legend);

const STATUS_COLORS = {
  completed: '#22c55e', pending: '#eab308', preparing: '#3b82f6',
  ready: '#14b8a6', cancelled: '#ef4444', hold: '#a855f7', confirmed: '#0ea5e9',
};

const TYPE_COLORS = {
  dine_in: '#6366f1', take_away: '#06b6d4', pickup: '#f59e0b', delivery: '#10b981',
};

const OrdersDonut = ({ data = [], loading, colorSet = 'status' }) => {
  if (loading) return <div className="skeleton h-52 rounded-full mx-auto w-52" />;
  if (!data.length) return (
    <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No data</div>
  );

  const palette = colorSet === 'types' ? TYPE_COLORS : STATUS_COLORS;

  const chartData = {
    labels:   data.map((d) => d._id?.replace(/_/g,' ')),
    datasets: [{
      data:            data.map((d) => d.count),
      backgroundColor: data.map((d) => palette[d._id] || '#9ca3af'),
      borderWidth:     2,
      borderColor:     '#ffffff',
      hoverOffset:     4,
    }],
  };

  const options = {
    responsive:          true,
    maintainAspectRatio: false,
    cutout:              '65%',
    plugins: {
      legend: { position: 'right', labels: { boxWidth: 10, font: { size: 11 }, padding: 8 } },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.parsed} orders`,
        },
      },
    },
  };

  return (
    <div style={{ height: 200 }}>
      <Doughnut data={chartData} options={options} />
    </div>
  );
};

export default OrdersDonut;
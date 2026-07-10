import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);

const HOURS = Array.from({ length: 24 }, (_, i) => {
  const h = i % 12 || 12;
  return `${h}${i < 12 ? 'am' : 'pm'}`;
});

const HourlyChart = ({ data = [], loading }) => {
  if (loading) return <div className="skeleton h-36 rounded-xl" />;

  // Fill all 24 hours, default to 0
  const counts = Array(24).fill(0);
  data.forEach((d) => { counts[d._id] = d.count; });
  const max    = Math.max(...counts, 1);

  const chartData = {
    labels: HOURS,
    datasets: [{
      data:            counts,
      backgroundColor: counts.map((c) => {
        const intensity = c / max;
        return `rgba(2,132,199,${0.15 + intensity * 0.75})`;
      }),
      borderRadius:    4,
      borderSkipped:   false,
    }],
  };

  const options = {
    responsive:          true,
    maintainAspectRatio: false,
    plugins: {
      legend:  { display: false },
      tooltip: { callbacks: { label: (ctx) => ` ${ctx.parsed.y} orders` } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 } } },
      y: { grid: { color: '#f3f4f6' }, ticks: { font: { size: 10 }, stepSize: 1 } },
    },
  };

  return (
    <div style={{ height: 140 }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default HourlyChart;
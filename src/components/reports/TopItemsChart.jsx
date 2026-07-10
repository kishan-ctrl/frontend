import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const TopItemsChart = ({ data = [], loading }) => {
  if (loading) return <div className="skeleton h-64 rounded-xl" />;
  if (!data.length) return (
    <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No data</div>
  );

  const chartData = {
    labels: data.map((d) => d.name?.length > 18 ? d.name.slice(0,18)+'…' : d.name),
    datasets: [
      {
        label:           'Qty Sold',
        data:            data.map((d) => d.qty),
        backgroundColor: 'rgba(2,132,199,0.85)',
        borderRadius:    6,
        yAxisID:         'qty',
      },
      {
        label:           'Revenue (RS)',
        data:            data.map((d) => d.revenue),
        backgroundColor: 'rgba(217,70,239,0.75)',
        borderRadius:    6,
        yAxisID:         'revenue',
      },
    ],
  };

  const options = {
    responsive:          true,
    maintainAspectRatio: false,
    interaction:         { mode: 'index', intersect: false },
    plugins: {
      legend: { position: 'top', labels: { boxWidth: 12, font: { size: 12 } } },
      tooltip: {
        callbacks: {
          label: (ctx) => ctx.datasetIndex === 1
            ? ` RS ${ctx.parsed.y.toFixed(2)}`
            : ` ${ctx.parsed.y} sold`,
        },
      },
    },
    scales: {
      x:       { grid: { display: false }, ticks: { font: { size: 11 } } },
      qty:     { position: 'left',  grid: { color: '#f3f4f6' }, ticks: { font: { size: 11 } } },
      revenue: { position: 'right', grid: { display: false },   ticks: { font: { size: 11 }, callback: (v) => `RS ${v}` } },
    },
  };

  return (
    <div style={{ height: 280 }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default TopItemsChart;
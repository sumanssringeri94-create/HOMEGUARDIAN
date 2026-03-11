// Analytics Page - charts and spending insights
import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import api from '../services/api';

// Register Chart.js components
ChartJS.register(
  CategoryScale, LinearScale, BarElement, Title, Tooltip,
  Legend, ArcElement, PointElement, LineElement
);

const categoryConfig = {
  electricity: { label: 'Electricity', icon: '⚡', color: '#f59e0b' },
  gas: { label: 'Gas', icon: '🔥', color: '#f97316' },
  water: { label: 'Water', icon: '💧', color: '#3b82f6' },
  internet: { label: 'Internet', icon: '🌐', color: '#06b6d4' },
  school_fee: { label: 'School Fee', icon: '🎓', color: '#8b5cf6' },
  rent: { label: 'Rent', icon: '🏠', color: '#10b981' },
  others: { label: 'Others', icon: '📦', color: '#94a3b8' },
};

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: { color: '#94a3b8', font: { family: 'DM Sans' } }
    },
    tooltip: {
      backgroundColor: '#1a2234',
      borderColor: '#1f2d45',
      borderWidth: 1,
      titleColor: '#e2e8f0',
      bodyColor: '#94a3b8',
    }
  },
  scales: {
    x: {
      ticks: { color: '#64748b' },
      grid: { color: '#1f2d4520' }
    },
    y: {
      ticks: { color: '#64748b', callback: v => `$${v}` },
      grid: { color: '#1f2d4540' }
    }
  }
};

const AnalyticsPage = () => {
  const [monthly, setMonthly] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [monthlyRes, catRes] = await Promise.all([
          api.get('/analytics/monthly'),
          api.get('/analytics/categories')
        ]);
        setMonthly(monthlyRes.data.data);
        setCategories(catRes.data.data);
        setTotalAmount(catRes.data.totalAmount);
      } catch (err) {
        console.error('Failed to fetch analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  // ─── Chart data: Monthly bar chart ───────────────────────────────────────────
  const monthlyChartData = {
    labels: monthly.map(m => m.month),
    datasets: [{
      label: 'Monthly Expenses ($)',
      data: monthly.map(m => m.total),
      backgroundColor: 'rgba(59, 130, 246, 0.5)',
      borderColor: '#3b82f6',
      borderWidth: 2,
      borderRadius: 8,
    }]
  };

  // ─── Chart data: Line chart ───────────────────────────────────────────────────
  const lineChartData = {
    labels: monthly.map(m => m.month),
    datasets: [{
      label: 'Spending Trend',
      data: monthly.map(m => m.total),
      borderColor: '#06b6d4',
      backgroundColor: 'rgba(6, 182, 212, 0.1)',
      pointBackgroundColor: '#06b6d4',
      tension: 0.4,
      fill: true,
    }]
  };

  // ─── Chart data: Category doughnut ───────────────────────────────────────────
  const categoryChartData = {
    labels: categories.map(c => categoryConfig[c.category]?.label || c.category),
    datasets: [{
      data: categories.map(c => c.total),
      backgroundColor: categories.map(c => categoryConfig[c.category]?.color || '#94a3b8'),
      borderColor: '#0a0f1e',
      borderWidth: 3,
      hoverBorderWidth: 0,
    }]
  };

  const noDataView = (
    <div className="flex flex-col items-center justify-center h-full text-center py-10">
      <p className="text-4xl mb-3">📊</p>
      <p className="text-slate-400 text-sm">No data yet</p>
      <p className="text-slate-600 text-xs mt-1">Add some expenses to see analytics</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Analytics</h1>
        <p className="text-slate-400 mt-1">Understand your household spending patterns</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'This Month Total', value: `$${totalAmount.toFixed(0)}`, icon: '💰' },
          { label: 'Categories Used', value: categories.length, icon: '📂' },
          { label: 'Months Tracked', value: monthly.length, icon: '📅' },
          {
            label: 'Avg Monthly',
            value: monthly.length > 0 ? `$${(monthly.reduce((s, m) => s + m.total, 0) / monthly.length).toFixed(0)}` : '$0',
            icon: '📉'
          },
        ].map((stat, i) => (
          <div key={i} className="glass rounded-2xl p-5 animate-slide-up" style={{ animationDelay: `${i * 50}ms` }}>
            <p className="text-2xl mb-2">{stat.icon}</p>
            <p className="font-display text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-slate-500 text-xs mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Monthly Bar Chart */}
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display font-semibold text-white text-lg mb-6">Monthly Expenses</h2>
          <div className="h-64">
            {monthly.length === 0 ? noDataView : (
              <Bar data={monthlyChartData} options={chartDefaults} />
            )}
          </div>
        </div>

        {/* Category Doughnut */}
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display font-semibold text-white text-lg mb-6">This Month by Category</h2>
          <div className="h-64">
            {categories.length === 0 ? noDataView : (
              <Doughnut
                data={categoryChartData}
                options={{
                  ...chartDefaults,
                  scales: undefined, // Doughnut doesn't use scales
                  cutout: '65%',
                  plugins: {
                    ...chartDefaults.plugins,
                    legend: {
                      position: 'right',
                      labels: { color: '#94a3b8', font: { family: 'DM Sans', size: 11 }, padding: 12 }
                    }
                  }
                }}
              />
            )}
          </div>
        </div>

        {/* Trend Line Chart */}
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display font-semibold text-white text-lg mb-6">Spending Trend</h2>
          <div className="h-64">
            {monthly.length === 0 ? noDataView : (
              <Line data={lineChartData} options={chartDefaults} />
            )}
          </div>
        </div>

        {/* Category Breakdown Table */}
        <div className="glass rounded-2xl p-6">
          <h2 className="font-display font-semibold text-white text-lg mb-6">Category Breakdown</h2>
          {categories.length === 0 ? noDataView : (
            <div className="space-y-3">
              {categories.map(cat => {
                const cfg = categoryConfig[cat.category] || { label: cat.category, icon: '📦', color: '#94a3b8' };
                return (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-300">
                        {cfg.icon} {cfg.label}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 text-xs">{cat.percentage}%</span>
                        <span className="font-mono font-semibold text-white">${cat.total.toFixed(2)}</span>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="w-full h-1.5 rounded-full" style={{ background: '#1f2d45' }}>
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${cat.percentage}%`, background: cfg.color }}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="pt-3 border-t border-slate-800 flex justify-between text-sm font-semibold">
                <span className="text-slate-300">Total</span>
                <span className="text-white font-mono">${totalAmount.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;

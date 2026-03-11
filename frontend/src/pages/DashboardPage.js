// Dashboard Page - main overview of expenses
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { format, differenceInDays } from 'date-fns';

// ─── Stat Card Component ──────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, color, sub }) => (
  <div className="glass rounded-2xl p-6 animate-slide-up">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>
        {icon}
      </div>
    </div>
    <p className="text-3xl font-display font-bold text-white mb-1">{value}</p>
    <p className="text-slate-400 text-sm">{label}</p>
    {sub && <p className="text-xs text-slate-600 mt-1">{sub}</p>}
  </div>
);

// ─── Category Colors / Labels ─────────────────────────────────────────────────
const categoryConfig = {
  electricity: { label: 'Electricity', icon: '⚡', color: 'text-yellow-400' },
  gas: { label: 'Gas', icon: '🔥', color: 'text-orange-400' },
  water: { label: 'Water', icon: '💧', color: 'text-blue-400' },
  internet: { label: 'Internet', icon: '🌐', color: 'text-cyan-400' },
  school_fee: { label: 'School Fee', icon: '🎓', color: 'text-purple-400' },
  rent: { label: 'Rent', icon: '🏠', color: 'text-green-400' },
  others: { label: 'Others', icon: '📦', color: 'text-slate-400' },
};

// ─── Expense Row ──────────────────────────────────────────────────────────────
const ExpenseRow = ({ expense, onMarkPaid }) => {
  const cfg = categoryConfig[expense.category] || categoryConfig.others;
  const daysUntilDue = differenceInDays(new Date(expense.dueDate), new Date());
  const isOverdue = expense.status === 'overdue';
  const isUpcoming = expense.status === 'pending' && daysUntilDue <= 3 && daysUntilDue >= 0;

  return (
    <div className="flex items-center justify-between py-3 px-4 rounded-xl hover:bg-white/5 transition-all">
      <div className="flex items-center gap-3">
        <span className="text-xl">{cfg.icon}</span>
        <div>
          <p className="text-sm font-medium text-slate-200">{expense.title}</p>
          <p className="text-xs text-slate-500">
            Due {format(new Date(expense.dueDate), 'MMM dd, yyyy')}
            {isOverdue && <span className="ml-2 text-red-400 font-medium">• Overdue</span>}
            {isUpcoming && !isOverdue && <span className="ml-2 text-yellow-400 font-medium">• Due soon</span>}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-mono font-semibold text-white">${expense.amount.toFixed(2)}</span>
        <button
          onClick={() => onMarkPaid(expense._id)}
          className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
          style={{ background: '#10b981' + '20', color: '#10b981', border: '1px solid #10b98130' }}
        >
          Mark Paid
        </button>
      </div>
    </div>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await api.get('/analytics/dashboard');
      setStats(res.data.stats);
    } catch (err) {
      console.error('Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  const handleMarkPaid = async (id) => {
    try {
      await api.patch(`/expenses/${id}/paid`);
      fetchStats(); // Refresh
    } catch (err) {
      console.error('Failed to mark as paid');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const allUrgent = [
    ...(stats?.overdueExpenses || []),
    ...(stats?.upcomingExpenses || [])
  ].filter((e, i, arr) => arr.findIndex(x => x._id === e._id) === i); // deduplicate

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 mt-1">Here's your household expense overview</p>
        </div>
        <Link
          to="/expenses/add"
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hidden sm:flex items-center gap-2"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)' }}
        >
          <span>+</span> Add Expense
        </Link>
      </div>

      {/* Alerts */}
      {stats?.overdueCount > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl border animate-slide-up"
             style={{ background: '#ef444410', borderColor: '#ef444430' }}>
          <span className="text-xl">🚨</span>
          <div>
            <p className="text-red-400 font-semibold text-sm">
              {stats.overdueCount} overdue bill{stats.overdueCount !== 1 ? 's' : ''}
            </p>
            <p className="text-red-400/70 text-xs">Please pay these immediately to avoid penalties</p>
          </div>
          <Link to="/expenses?status=overdue" className="ml-auto text-xs text-red-400 hover:text-red-300 font-medium">
            View all →
          </Link>
        </div>
      )}

      {stats?.upcomingCount > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-xl border animate-slide-up"
             style={{ background: '#f59e0b10', borderColor: '#f59e0b30' }}>
          <span className="text-xl">⏰</span>
          <div>
            <p className="text-yellow-400 font-semibold text-sm">
              {stats.upcomingCount} bill{stats.upcomingCount !== 1 ? 's' : ''} due within 3 days
            </p>
            <p className="text-yellow-400/70 text-xs">Don't forget to make these payments soon</p>
          </div>
          <Link to="/expenses" className="ml-auto text-xs text-yellow-400 hover:text-yellow-300 font-medium">
            View all →
          </Link>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total This Month"
          value={`$${(stats?.totalMonthly || 0).toFixed(0)}`}
          icon="💰"
          color="bg-blue-500/20"
          sub="All expenses"
        />
        <StatCard
          label="Overdue Bills"
          value={stats?.overdueCount || 0}
          icon="🚨"
          color="bg-red-500/20"
          sub="Need attention"
        />
        <StatCard
          label="Upcoming"
          value={stats?.upcomingCount || 0}
          icon="⏰"
          color="bg-yellow-500/20"
          sub="Within 3 days"
        />
        <StatCard
          label="Paid This Month"
          value={stats?.paidCount || 0}
          icon="✅"
          color="bg-green-500/20"
          sub="Completed"
        />
      </div>

      {/* Urgent bills */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-white text-lg">Urgent Bills</h2>
            <Link to="/expenses" className="text-xs text-blue-400 hover:text-blue-300">See all →</Link>
          </div>

          {allUrgent.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-4xl mb-3">🎉</p>
              <p className="text-slate-400 text-sm">No urgent bills right now!</p>
              <p className="text-slate-600 text-xs mt-1">You're all caught up</p>
            </div>
          ) : (
            <div className="space-y-1">
              {allUrgent.slice(0, 5).map(expense => (
                <ExpenseRow key={expense._id} expense={expense} onMarkPaid={handleMarkPaid} />
              ))}
            </div>
          )}
        </div>

        {/* Pending bills */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display font-semibold text-white text-lg">Pending Bills</h2>
            <span className="text-xs text-slate-500">{stats?.pendingCount || 0} total</span>
          </div>

          {(stats?.pendingCount || 0) === 0 ? (
            <div className="text-center py-10">
              <p className="text-4xl mb-3">✨</p>
              <p className="text-slate-400 text-sm">No pending bills</p>
            </div>
          ) : (
            <div className="space-y-3">
              {[
                { label: 'Overdue', count: stats?.overdueCount, color: '#ef4444', bg: '#ef444415' },
                { label: 'Upcoming (3 days)', count: stats?.upcomingCount, color: '#f59e0b', bg: '#f59e0b15' },
                { label: 'Other Pending', count: (stats?.pendingCount || 0) - (stats?.upcomingCount || 0), color: '#94a3b8', bg: '#94a3b815' },
                { label: 'Paid This Month', count: stats?.paidCount, color: '#10b981', bg: '#10b98115' },
              ].map(item => item.count > 0 && (
                <div key={item.label} className="flex items-center justify-between p-3 rounded-xl"
                     style={{ background: item.bg }}>
                  <span className="text-sm text-slate-300">{item.label}</span>
                  <span className="font-mono font-bold text-lg" style={{ color: item.color }}>
                    {item.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

// Expenses List Page - view, filter, manage all expenses
import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { format, differenceInDays } from 'date-fns';

const categoryConfig = {
  electricity: { label: 'Electricity', icon: '⚡' },
  gas: { label: 'Gas', icon: '🔥' },
  water: { label: 'Water', icon: '💧' },
  internet: { label: 'Internet', icon: '🌐' },
  school_fee: { label: 'School Fee', icon: '🎓' },
  rent: { label: 'Rent', icon: '🏠' },
  others: { label: 'Others', icon: '📦' },
};

const statusConfig = {
  pending: { label: 'Pending', color: '#f59e0b', bg: '#f59e0b15', border: '#f59e0b30' },
  paid: { label: 'Paid', color: '#10b981', bg: '#10b98115', border: '#10b98130' },
  overdue: { label: 'Overdue', color: '#ef4444', bg: '#ef444415', border: '#ef444430' },
};

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    status: searchParams.get('status') || '',
    category: '',
    search: '',
  });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.category) params.category = filters.category;

      const res = await api.get('/expenses', { params });
      setExpenses(res.data.expenses);
    } catch (err) {
      toast.error('Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.category]);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleMarkPaid = async (id) => {
    try {
      await api.patch(`/expenses/${id}/paid`);
      toast.success('Marked as paid! ✅');
      fetchExpenses();
    } catch (err) {
      toast.error('Failed to update expense');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      toast.success('Expense deleted');
      setDeleteConfirm(null);
      fetchExpenses();
    } catch (err) {
      toast.error('Failed to delete expense');
    }
  };

  // Filter expenses by search term client-side
  const filteredExpenses = expenses.filter(e =>
    !filters.search || e.title.toLowerCase().includes(filters.search.toLowerCase())
  );

  const totalAmount = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">All Expenses</h1>
          <p className="text-slate-400 mt-1">{filteredExpenses.length} expenses · Total: ${totalAmount.toFixed(2)}</p>
        </div>
        <Link
          to="/expenses/add"
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white flex items-center gap-2"
          style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)' }}
        >
          <span>+</span> Add Expense
        </Link>
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4 mb-6 flex flex-wrap gap-3">
        {/* Search */}
        <input
          type="text"
          placeholder="🔍  Search expenses..."
          value={filters.search}
          onChange={e => setFilters({ ...filters, search: e.target.value })}
          className="flex-1 min-w-48 px-4 py-2.5 rounded-xl text-sm text-white placeholder-slate-500 border transition-all"
          style={{ background: '#111827', borderColor: '#1f2d45' }}
        />

        {/* Status filter */}
        <select
          value={filters.status}
          onChange={e => setFilters({ ...filters, status: e.target.value })}
          className="px-4 py-2.5 rounded-xl text-sm text-slate-300 border transition-all"
          style={{ background: '#111827', borderColor: '#1f2d45', colorScheme: 'dark' }}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
        </select>

        {/* Category filter */}
        <select
          value={filters.category}
          onChange={e => setFilters({ ...filters, category: e.target.value })}
          className="px-4 py-2.5 rounded-xl text-sm text-slate-300 border transition-all"
          style={{ background: '#111827', borderColor: '#1f2d45', colorScheme: 'dark' }}
        >
          <option value="">All Categories</option>
          {Object.entries(categoryConfig).map(([value, cfg]) => (
            <option key={value} value={value}>{cfg.icon} {cfg.label}</option>
          ))}
        </select>

        {/* Clear filters */}
        {(filters.status || filters.category || filters.search) && (
          <button
            onClick={() => setFilters({ status: '', category: '', search: '' })}
            className="px-4 py-2.5 rounded-xl text-sm text-slate-400 hover:text-slate-200 border border-slate-700 transition-all"
          >
            Clear
          </button>
        )}
      </div>

      {/* Expense List */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-slate-300 font-semibold text-lg mb-2">No expenses found</p>
          <p className="text-slate-500 text-sm mb-6">
            {filters.search || filters.status || filters.category
              ? 'Try adjusting your filters'
              : 'Start by adding your first household expense'}
          </p>
          <Link
            to="/expenses/add"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)' }}
          >
            + Add First Expense
          </Link>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 px-6 py-4 border-b border-slate-800 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <div className="col-span-4">Expense</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-2">Due Date</div>
            <div className="col-span-1">Recurring</div>
            <div className="col-span-1">Amount</div>
            <div className="col-span-1">Status</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>

          {/* Expense Rows */}
          {filteredExpenses.map((expense, index) => {
            const cat = categoryConfig[expense.category] || categoryConfig.others;
            const status = statusConfig[expense.status] || statusConfig.pending;
            const daysUntil = differenceInDays(new Date(expense.dueDate), new Date());
            const isDueSoon = expense.status === 'pending' && daysUntil >= 0 && daysUntil <= 3;

            return (
              <div
                key={expense._id}
                className={`grid grid-cols-12 px-6 py-4 border-b border-slate-800/50 hover:bg-white/3 transition-all items-center animate-slide-up ${
                  expense.status === 'overdue' ? 'border-l-2 border-l-red-500' : ''
                }`}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                {/* Title */}
                <div className="col-span-4">
                  <p className="text-sm font-medium text-slate-200 truncate">{expense.title}</p>
                  {expense.notes && (
                    <p className="text-xs text-slate-600 truncate mt-0.5">{expense.notes}</p>
                  )}
                </div>

                {/* Category */}
                <div className="col-span-2">
                  <span className="text-sm text-slate-400">
                    {cat.icon} {cat.label}
                  </span>
                </div>

                {/* Due Date */}
                <div className="col-span-2">
                  <p className="text-sm text-slate-300">{format(new Date(expense.dueDate), 'MMM dd, yyyy')}</p>
                  {isDueSoon && (
                    <p className="text-xs text-yellow-400">
                      {daysUntil === 0 ? 'Due today!' : `${daysUntil}d left`}
                    </p>
                  )}
                </div>

                {/* Recurring */}
                <div className="col-span-1">
                  <span className="text-xs text-slate-500 capitalize">{expense.recurring}</span>
                </div>

                {/* Amount */}
                <div className="col-span-1">
                  <span className="font-mono text-sm font-semibold text-white">${expense.amount.toFixed(2)}</span>
                </div>

                {/* Status */}
                <div className="col-span-1">
                  <span
                    className="text-xs px-2 py-1 rounded-lg font-medium"
                    style={{ color: status.color, background: status.bg, border: `1px solid ${status.border}` }}
                  >
                    {status.label}
                  </span>
                </div>

                {/* Actions */}
                <div className="col-span-1 flex items-center justify-end gap-1">
                  {expense.status !== 'paid' && (
                    <button
                      onClick={() => handleMarkPaid(expense._id)}
                      title="Mark as paid"
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-green-400 hover:bg-green-500/20 transition-all text-sm"
                    >
                      ✓
                    </button>
                  )}
                  <Link
                    to={`/expenses/edit/${expense._id}`}
                    title="Edit"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-blue-400 hover:bg-blue-500/20 transition-all text-sm"
                  >
                    ✏
                  </Link>
                  <button
                    onClick={() => setDeleteConfirm(expense._id)}
                    title="Delete"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-all text-sm"
                  >
                    🗑
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="glass rounded-2xl p-6 max-w-sm w-full animate-slide-up">
            <p className="text-3xl mb-4">🗑️</p>
            <h3 className="font-display font-bold text-white text-xl mb-2">Delete Expense?</h3>
            <p className="text-slate-400 text-sm mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-300 border border-slate-700 hover:border-slate-600 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensesPage;

// Add/Edit Expense Page
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const CATEGORIES = [
  { value: 'electricity', label: 'Electricity', icon: '⚡' },
  { value: 'gas', label: 'Gas', icon: '🔥' },
  { value: 'water', label: 'Water', icon: '💧' },
  { value: 'internet', label: 'Internet', icon: '🌐' },
  { value: 'school_fee', label: 'School Fee', icon: '🎓' },
  { value: 'rent', label: 'Rent', icon: '🏠' },
  { value: 'others', label: 'Others', icon: '📦' },
];

const RECURRING_OPTIONS = [
  { value: 'none', label: 'One-time' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

const AddExpensePage = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // If editing, id will be present
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: '',
    category: 'electricity',
    amount: '',
    dueDate: format(new Date(), 'yyyy-MM-dd'),
    recurring: 'monthly',
    notes: '',
    status: 'pending'
  });
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditing);

  // If editing, load the existing expense data
  useEffect(() => {
    if (isEditing) {
      const fetchExpense = async () => {
        try {
          const res = await api.get('/expenses');
          const expense = res.data.expenses.find(e => e._id === id);
          if (expense) {
            setForm({
              title: expense.title,
              category: expense.category,
              amount: expense.amount,
              dueDate: format(new Date(expense.dueDate), 'yyyy-MM-dd'),
              recurring: expense.recurring,
              notes: expense.notes || '',
              status: expense.status
            });
          } else {
            toast.error('Expense not found');
            navigate('/expenses');
          }
        } catch (err) {
          toast.error('Failed to load expense');
        } finally {
          setFetchLoading(false);
        }
      };
      fetchExpense();
    }
  }, [id, isEditing, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = { ...form, amount: parseFloat(form.amount) };

      if (isEditing) {
        await api.put(`/expenses/${id}`, payload);
        toast.success('Expense updated successfully!');
      } else {
        await api.post('/expenses', payload);
        toast.success('Expense added successfully!');
      }

      navigate('/expenses');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save expense');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const inputClass = "w-full px-4 py-3 rounded-xl text-white placeholder-slate-600 border transition-all text-sm";
  const inputStyle = { background: '#111827', borderColor: '#1f2d45' };
  const labelClass = "block text-sm font-medium text-slate-300 mb-2";

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-slate-200 text-sm mb-4 transition-colors"
        >
          ← Back
        </button>
        <h1 className="font-display text-3xl font-bold text-white">
          {isEditing ? 'Edit Expense' : 'Add New Expense'}
        </h1>
        <p className="text-slate-400 mt-1">
          {isEditing ? 'Update the expense details' : 'Track a new household expense or bill'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 space-y-6">
        {/* Title */}
        <div>
          <label className={labelClass}>Expense Name *</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Monthly Electricity Bill"
            required
            className={inputClass}
            style={inputStyle}
          />
        </div>

        {/* Category */}
        <div>
          <label className={labelClass}>Category *</label>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setForm({ ...form, category: cat.value })}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-xs font-medium transition-all ${
                  form.category === cat.value
                    ? 'border-blue-500 bg-blue-500/20 text-blue-300'
                    : 'border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
                style={form.category !== cat.value ? { background: '#111827' } : {}}
              >
                <span className="text-xl">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Amount & Due Date */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Amount ($) *</label>
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
              min="0"
              step="0.01"
              required
              className={inputClass}
              style={inputStyle}
            />
          </div>
          <div>
            <label className={labelClass}>Due Date *</label>
            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              required
              className={inputClass}
              style={{ ...inputStyle, colorScheme: 'dark' }}
            />
          </div>
        </div>

        {/* Recurring */}
        <div>
          <label className={labelClass}>Recurring</label>
          <div className="flex gap-2">
            {RECURRING_OPTIONS.map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm({ ...form, recurring: opt.value })}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border ${
                  form.recurring === opt.value
                    ? 'border-blue-500 bg-blue-500/20 text-blue-300'
                    : 'border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
                style={form.recurring !== opt.value ? { background: '#111827' } : {}}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Status (only when editing) */}
        {isEditing && (
          <div>
            <label className={labelClass}>Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className={inputClass}
              style={{ ...inputStyle, colorScheme: 'dark' }}
            >
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className={labelClass}>Notes (optional)</label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Any additional notes about this expense..."
            rows={3}
            className={inputClass}
            style={inputStyle}
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex-1 py-3 rounded-xl font-semibold text-slate-300 border border-slate-700 hover:border-slate-600 transition-all"
            style={{ background: '#111827' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #3b82f6, #06b6d4)' }}
          >
            {loading ? 'Saving...' : isEditing ? 'Update Expense' : 'Add Expense'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddExpensePage;

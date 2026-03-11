// Expense Model - defines the schema for household expenses
const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  // Reference to the user who owns this expense
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Please provide expense title'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: {
      values: ['electricity', 'gas', 'water', 'internet', 'school_fee', 'rent', 'others'],
      message: 'Invalid category'
    }
  },
  amount: {
    type: Number,
    required: [true, 'Please provide the amount'],
    min: [0, 'Amount cannot be negative']
  },
  dueDate: {
    type: Date,
    required: [true, 'Please provide a due date']
  },
  recurring: {
    type: String,
    enum: ['none', 'weekly', 'monthly', 'yearly'],
    default: 'monthly'
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue'],
    default: 'pending'
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  paidAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// ─── Virtual: Check if expense is overdue ────────────────────────────────────
ExpenseSchema.virtual('isOverdue').get(function () {
  return this.status === 'pending' && new Date() > new Date(this.dueDate);
});

// ─── Pre-save hook to auto-set overdue status ─────────────────────────────────
ExpenseSchema.pre('save', function (next) {
  if (this.status === 'pending' && new Date() > new Date(this.dueDate)) {
    this.status = 'overdue';
  }
  next();
});

module.exports = mongoose.model('Expense', ExpenseSchema);

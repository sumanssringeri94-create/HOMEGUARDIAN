// Expenses Controller - handles all expense CRUD operations
const Expense = require('../models/Expense');

// ─── Helper: Update overdue statuses ─────────────────────────────────────────
const updateOverdueStatuses = async (userId) => {
  await Expense.updateMany(
    {
      userId,
      status: 'pending',
      dueDate: { $lt: new Date() }
    },
    { $set: { status: 'overdue' } }
  );
};

// ─── @route   GET /api/expenses ───────────────────────────────────────────────
// ─── @desc    Get all expenses for current user
// ─── @access  Private
const getExpenses = async (req, res) => {
  try {
    // First update any overdue expenses
    await updateOverdueStatuses(req.user._id);

    // Build query filters from query params
    const filter = { userId: req.user._id };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;

    // Get expenses, sorted by due date (soonest first)
    const expenses = await Expense.find(filter).sort({ dueDate: 1 });

    res.json({ success: true, count: expenses.length, expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching expenses' });
  }
};

// ─── @route   POST /api/expenses ─────────────────────────────────────────────
// ─── @desc    Create a new expense
// ─── @access  Private
const createExpense = async (req, res) => {
  try {
    const { title, category, amount, dueDate, recurring, notes } = req.body;

    // Attach the current user's ID
    const expense = await Expense.create({
      userId: req.user._id,
      title,
      category,
      amount,
      dueDate,
      recurring: recurring || 'monthly',
      notes
    });

    res.status(201).json({ success: true, expense });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Error creating expense' });
  }
};

// ─── @route   PUT /api/expenses/:id ──────────────────────────────────────────
// ─── @desc    Update an expense
// ─── @access  Private
const updateExpense = async (req, res) => {
  try {
    let expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    // Update fields
    const { title, category, amount, dueDate, recurring, notes, status } = req.body;

    expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { title, category, amount, dueDate, recurring, notes, status },
      { new: true, runValidators: true } // Return updated doc, run schema validators
    );

    res.json({ success: true, expense });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Error updating expense' });
  }
};

// ─── @route   DELETE /api/expenses/:id ───────────────────────────────────────
// ─── @desc    Delete an expense
// ─── @access  Private
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    await expense.deleteOne();

    res.json({ success: true, message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting expense' });
  }
};

// ─── @route   PATCH /api/expenses/:id/paid ───────────────────────────────────
// ─── @desc    Mark an expense as paid
// ─── @access  Private
const markAsPaid = async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    expense.status = 'paid';
    expense.paidAt = new Date();
    await expense.save();

    res.json({ success: true, expense, message: 'Expense marked as paid' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error marking expense as paid' });
  }
};

module.exports = { getExpenses, createExpense, updateExpense, deleteExpense, markAsPaid };

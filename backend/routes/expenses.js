// Expense Routes - all routes are protected (require authentication)
const express = require('express');
const router = express.Router();
const {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
  markAsPaid
} = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(protect);

// GET  /api/expenses     - Get all expenses
// POST /api/expenses     - Create new expense
router.route('/').get(getExpenses).post(createExpense);

// PUT    /api/expenses/:id        - Update expense
// DELETE /api/expenses/:id        - Delete expense
router.route('/:id').put(updateExpense).delete(deleteExpense);

// PATCH /api/expenses/:id/paid - Mark expense as paid
router.patch('/:id/paid', markAsPaid);

module.exports = router;

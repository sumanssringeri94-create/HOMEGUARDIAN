// Analytics Controller - generates spending analytics data
const Expense = require('../models/Expense');

// ─── @route   GET /api/analytics/monthly ──────────────────────────────────────
// ─── @desc    Get monthly spending totals for the past 6 months
// ─── @access  Private
const getMonthlyAnalytics = async (req, res) => {
  try {
    // Get expenses from the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // MongoDB aggregation pipeline
    const monthlyData = await Expense.aggregate([
      {
        // Filter: only this user's paid/pending expenses in last 6 months
        $match: {
          userId: req.user._id,
          dueDate: { $gte: sixMonthsAgo },
          status: { $in: ['paid', 'pending', 'overdue'] }
        }
      },
      {
        // Group by year and month, sum up amounts
        $group: {
          _id: {
            year: { $year: '$dueDate' },
            month: { $month: '$dueDate' }
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        // Sort by date ascending
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Format the result into readable month labels
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    const formatted = monthlyData.map(item => ({
      month: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      total: item.total,
      count: item.count
    }));

    res.json({ success: true, data: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching monthly analytics' });
  }
};

// ─── @route   GET /api/analytics/categories ───────────────────────────────────
// ─── @desc    Get spending breakdown by category
// ─── @access  Private
const getCategoryAnalytics = async (req, res) => {
  try {
    // Get current month's data
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const categoryData = await Expense.aggregate([
      {
        $match: {
          userId: req.user._id,
          dueDate: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 } // Highest spending first
      }
    ]);

    // Also get total for percentage calculation
    const totalAmount = categoryData.reduce((sum, item) => sum + item.total, 0);

    const formatted = categoryData.map(item => ({
      category: item._id,
      total: item.total,
      count: item.count,
      percentage: totalAmount > 0 ? ((item.total / totalAmount) * 100).toFixed(1) : 0
    }));

    res.json({ success: true, data: formatted, totalAmount });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching category analytics' });
  }
};

// ─── @route   GET /api/analytics/dashboard ────────────────────────────────────
// ─── @desc    Get summary stats for the dashboard
// ─── @access  Private
const getDashboardStats = async (req, res) => {
  try {
    const now = new Date();
    const userId = req.user._id;

    // Update overdue statuses first
    await Expense.updateMany(
      { userId, status: 'pending', dueDate: { $lt: now } },
      { $set: { status: 'overdue' } }
    );

    // This month's date range
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Upcoming bills: due within next 3 days
    const threeDaysFromNow = new Date(now);
    threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

    // Run all queries in parallel for efficiency
    const [
      totalMonthlyExpenses,
      overdueExpenses,
      upcomingExpenses,
      paidThisMonth,
      pendingExpenses
    ] = await Promise.all([
      // Total amount for this month
      Expense.aggregate([
        { $match: { userId, dueDate: { $gte: startOfMonth, $lte: endOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      // Overdue expenses
      Expense.find({ userId, status: 'overdue' }).sort({ dueDate: 1 }),
      // Upcoming in next 3 days
      Expense.find({
        userId,
        status: 'pending',
        dueDate: { $gte: now, $lte: threeDaysFromNow }
      }).sort({ dueDate: 1 }),
      // Paid this month
      Expense.find({ userId, status: 'paid', paidAt: { $gte: startOfMonth } }),
      // All pending
      Expense.find({ userId, status: 'pending' }).sort({ dueDate: 1 })
    ]);

    res.json({
      success: true,
      stats: {
        totalMonthly: totalMonthlyExpenses[0]?.total || 0,
        overdueCount: overdueExpenses.length,
        overdueExpenses,
        upcomingCount: upcomingExpenses.length,
        upcomingExpenses,
        paidCount: paidThisMonth.length,
        pendingCount: pendingExpenses.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching dashboard stats' });
  }
};

module.exports = { getMonthlyAnalytics, getCategoryAnalytics, getDashboardStats };

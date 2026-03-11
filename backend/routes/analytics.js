// Analytics Routes
const express = require('express');
const router = express.Router();
const {
  getMonthlyAnalytics,
  getCategoryAnalytics,
  getDashboardStats
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

// All analytics routes require authentication
router.use(protect);

// GET /api/analytics/monthly    - Monthly spending data
router.get('/monthly', getMonthlyAnalytics);

// GET /api/analytics/categories - Category breakdown
router.get('/categories', getCategoryAnalytics);

// GET /api/analytics/dashboard  - Dashboard summary stats
router.get('/dashboard', getDashboardStats);

module.exports = router;

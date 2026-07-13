const User = require('../models/User');
const Url = require('../models/Url');
const asyncHandler = require('../utils/asyncHandler');

/**
 * GET /api/admin/overview
 * Admin-only summary: user counts, scan counts, rating breakdown,
 * and scan volume over the last 7 days.
 */
const getAdminOverview = asyncHandler(async (req, res) => {
  const [userCount, totalScans, safe, suspicious, dangerous] = await Promise.all([
    User.countDocuments(),
    Url.countDocuments(),
    Url.countDocuments({ rating: 'Safe' }),
    Url.countDocuments({ rating: 'Suspicious' }),
    Url.countDocuments({ rating: 'Dangerous' }),
  ]);

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const dailyVolume = await Url.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    data: { userCount, totalScans, safe, suspicious, dangerous, dailyVolume },
  });
});

/**
 * GET /api/admin/users
 */
const listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, data: users });
});

module.exports = { getAdminOverview, listUsers };

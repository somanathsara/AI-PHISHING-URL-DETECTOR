const Url = require('../models/Url');
const asyncHandler = require('../utils/asyncHandler');
const { analyzeUrl } = require('../services/urlAnalyzer');
const { addToBlacklist, getBlacklist } = require('../utils/blacklist');

/**
 * POST /api/urls/scan
 * Analyzes a submitted URL, persists the result, and returns it.
 * Works for both anonymous requests and authenticated users (req.user
 * is set by the optionalAuth middleware when a valid token is present).
 */
const scanUrl = asyncHandler(async (req, res) => {
  const { url } = req.body;

  const analysis = analyzeUrl(url);

  const saved = await Url.create({
    url: url.trim(),
    normalizedUrl: analysis.normalizedUrl,
    riskScore: analysis.riskScore,
    rating: analysis.rating,
    reasons: analysis.reasons,
    checks: analysis.checks,
    user: req.user ? req.user._id : null,
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, data: saved });
});

/**
 * GET /api/urls/history
 * Returns paginated scan history with optional search/rating filter.
 * Query params: page, limit, search, rating
 */
const getHistory = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const { search, rating } = req.query;

  const query = {};
  if (search) {
    query.url = { $regex: search.trim(), $options: 'i' };
  }
  if (rating && ['Safe', 'Suspicious', 'Dangerous'].includes(rating)) {
    query.rating = rating;
  }

  // If the request is authenticated as a non-admin, scope to their own scans.
  if (req.user && req.user.role !== 'admin') {
    query.user = req.user._id;
  }

  const [items, total] = await Promise.all([
    Url.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Url.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

/**
 * GET /api/urls/:id
 */
const getScanById = asyncHandler(async (req, res) => {
  const scan = await Url.findById(req.params.id);
  if (!scan) {
    return res.status(404).json({ success: false, message: 'Scan not found' });
  }
  res.json({ success: true, data: scan });
});

/**
 * DELETE /api/urls/:id
 */
const deleteScan = asyncHandler(async (req, res) => {
  const scan = await Url.findById(req.params.id);
  if (!scan) {
    return res.status(404).json({ success: false, message: 'Scan not found' });
  }
  if (req.user && req.user.role !== 'admin' && scan.user && String(scan.user) !== String(req.user._id)) {
    return res.status(403).json({ success: false, message: 'Not authorized to delete this scan' });
  }
  await scan.deleteOne();
  res.json({ success: true, message: 'Scan deleted' });
});

/**
 * GET /api/urls/export/csv
 * Streams the (filtered) scan history back as a CSV file.
 */
const exportCsv = asyncHandler(async (req, res) => {
  const query = {};
  if (req.user && req.user.role !== 'admin') {
    query.user = req.user._id;
  }

  const items = await Url.find(query).sort({ createdAt: -1 }).limit(5000);

  const header = ['URL', 'Rating', 'Risk Score', 'HTTPS', 'IP-based', 'Shortened', 'Scanned At'];
  const escapeCsv = (val) => `"${String(val).replace(/"/g, '""')}"`;

  const rows = items.map((item) =>
    [
      item.url,
      item.rating,
      item.riskScore,
      item.checks?.isHttps ? 'Yes' : 'No',
      item.checks?.isIpAddress ? 'Yes' : 'No',
      item.checks?.isShortened ? 'Yes' : 'No',
      item.createdAt.toISOString(),
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csv = [header.map(escapeCsv).join(','), ...rows].join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="url-scan-history.csv"');
  res.send(csv);
});

/**
 * GET /api/urls/stats
 * Aggregated counts used by the dashboard.
 */
const getStats = asyncHandler(async (req, res) => {
  const query = {};
  if (req.user && req.user.role !== 'admin') {
    query.user = req.user._id;
  }

  const [total, safe, suspicious, dangerous, recent] = await Promise.all([
    Url.countDocuments(query),
    Url.countDocuments({ ...query, rating: 'Safe' }),
    Url.countDocuments({ ...query, rating: 'Suspicious' }),
    Url.countDocuments({ ...query, rating: 'Dangerous' }),
    Url.find(query).sort({ createdAt: -1 }).limit(10),
  ]);

  res.json({
    success: true,
    data: { total, safe, suspicious, dangerous, recent },
  });
});

/**
 * GET /api/urls/blacklist  (admin)
 */
const listBlacklist = asyncHandler(async (req, res) => {
  res.json({ success: true, data: getBlacklist() });
});

/**
 * POST /api/urls/blacklist  (admin)
 */
const addBlacklistDomain = asyncHandler(async (req, res) => {
  const { domain } = req.body;
  if (!domain || typeof domain !== 'string') {
    return res.status(400).json({ success: false, message: 'A domain string is required' });
  }
  const updated = addToBlacklist(domain.trim());
  res.status(201).json({ success: true, data: updated });
});

module.exports = {
  scanUrl,
  getHistory,
  getScanById,
  deleteScan,
  exportCsv,
  getStats,
  listBlacklist,
  addBlacklistDomain,
};

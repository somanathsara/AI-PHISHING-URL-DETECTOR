const mongoose = require('mongoose');

/**
 * Stores the result of a single URL scan.
 * `user` is optional so the tool still works for anonymous/public scans;
 * when a request is authenticated the scan is tied to that user so it can
 * show up in their personal history.
 */
const UrlSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
    },
    normalizedUrl: {
      type: String,
      required: true,
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    rating: {
      type: String,
      enum: ['Safe', 'Suspicious', 'Dangerous'],
      required: true,
    },
    reasons: {
      type: [String],
      default: [],
    },
    checks: {
      isValidFormat: Boolean,
      isHttps: Boolean,
      isIpAddress: Boolean,
      isShortened: Boolean,
      subdomainCount: Number,
      excessiveSubdomains: Boolean,
      suspiciousKeywords: [String],
      isLongUrl: Boolean,
      urlLength: Number,
      isBlacklisted: Boolean,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
  },
  { timestamps: true } // adds createdAt (scan timestamp) and updatedAt
);

UrlSchema.index({ createdAt: -1 });
UrlSchema.index({ rating: 1 });
UrlSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Url', UrlSchema);

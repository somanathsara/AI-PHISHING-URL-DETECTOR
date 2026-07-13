const validator = require('validator');
const { isBlacklisted } = require('../utils/blacklist');

/**
 * URL Analyzer Service
 * ---------------------
 * Pure, side-effect-free functions that take a raw URL string and return
 * a structured risk assessment. Kept separate from controllers so it can
 * be unit-tested independently and reused (e.g. in a batch-scan job).
 */

// Well-known URL shortening services
const SHORTENER_DOMAINS = [
  'bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly', 'is.gd', 'buff.ly',
  'adf.ly', 'bit.do', 'shorte.st', 'cutt.ly', 'rb.gy', 'rebrand.ly',
  'tiny.cc', 'lnkd.in', 'shorturl.at', 'v.gd', 'soo.gd', 's.id',
];

const SUSPICIOUS_KEYWORDS = [
  'login', 'verify', 'account', 'secure', 'update', 'password',
];

const MAX_SAFE_URL_LENGTH = 75; // beyond this, flagged as "long"
const MAX_SAFE_SUBDOMAINS = 3; // more than this is "excessive"

const IPV4_REGEX = /^(\d{1,3}\.){3}\d{1,3}$/;
const IPV6_REGEX = /^\[?[0-9a-fA-F:]+\]?$/;

/**
 * Attempts to parse a raw string into a URL object.
 * Adds an https:// scheme if none was supplied, since users commonly
 * paste bare domains (e.g. "example.com").
 */
function safeParseUrl(raw) {
  let candidate = raw.trim();
  if (!/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(candidate)) {
    candidate = `https://${candidate}`;
  }
  try {
    return new URL(candidate);
  } catch (err) {
    return null;
  }
}

function isIpAddressHost(hostname) {
  const host = hostname.replace(/^\[/, '').replace(/\]$/, '');
  return IPV4_REGEX.test(host) || (host.includes(':') && IPV6_REGEX.test(host));
}

function countSubdomains(hostname) {
  if (isIpAddressHost(hostname)) return 0;
  const parts = hostname.split('.').filter(Boolean);
  // e.g. "a.b.c.example.com" -> parts.length = 6 -> subdomains = 4 (excluding example + tld)
  return Math.max(0, parts.length - 2);
}

function findSuspiciousKeywords(fullUrl) {
  const lower = fullUrl.toLowerCase();
  return SUSPICIOUS_KEYWORDS.filter((kw) => lower.includes(kw));
}

function isShortenerDomain(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  return SHORTENER_DOMAINS.includes(host);
}

/**
 * Runs the full battery of checks against a URL string and computes a
 * weighted risk score (0-100) plus a human-readable rating and reasons.
 */
function analyzeUrl(rawUrl) {
  const reasons = [];
  let riskScore = 0;

  const isValidFormat = validator.isURL(rawUrl, { require_protocol: false }) && !!safeParseUrl(rawUrl);

  if (!isValidFormat) {
    return {
      normalizedUrl: rawUrl.trim(),
      riskScore: 100,
      rating: 'Dangerous',
      reasons: ['URL is malformed or not a recognizable web address.'],
      checks: {
        isValidFormat: false,
        isHttps: false,
        isIpAddress: false,
        isShortened: false,
        subdomainCount: 0,
        excessiveSubdomains: false,
        suspiciousKeywords: [],
        isLongUrl: false,
        urlLength: rawUrl.length,
        isBlacklisted: false,
      },
    };
  }

  const parsed = safeParseUrl(rawUrl);
  const normalizedUrl = parsed.toString();
  const hostname = parsed.hostname;

  // 1. HTTPS check
  const isHttps = parsed.protocol === 'https:';
  if (!isHttps) {
    riskScore += 20;
    reasons.push('Connection is not encrypted (does not use HTTPS).');
  }

  // 2. IP-address-based URL
  const isIpAddress = isIpAddressHost(hostname);
  if (isIpAddress) {
    riskScore += 25;
    reasons.push('Uses a raw IP address instead of a domain name.');
  }

  // 3. URL shortening service
  const isShortened = isShortenerDomain(hostname);
  if (isShortened) {
    riskScore += 15;
    reasons.push('Uses a URL shortening service, which can hide the true destination.');
  }

  // 4. Excessive subdomains
  const subdomainCount = countSubdomains(hostname);
  const excessiveSubdomains = subdomainCount > MAX_SAFE_SUBDOMAINS;
  if (excessiveSubdomains) {
    riskScore += 15;
    reasons.push(`Has an unusually high number of subdomains (${subdomainCount}).`);
  }

  // 5. Suspicious keywords
  const suspiciousKeywords = findSuspiciousKeywords(normalizedUrl);
  if (suspiciousKeywords.length > 0) {
    riskScore += Math.min(20, suspiciousKeywords.length * 7);
    reasons.push(`Contains suspicious keyword(s): ${suspiciousKeywords.join(', ')}.`);
  }

  // 6. Long URL
  const urlLength = normalizedUrl.length;
  const isLongUrl = urlLength > MAX_SAFE_URL_LENGTH;
  if (isLongUrl) {
    riskScore += 10;
    reasons.push(`URL is unusually long (${urlLength} characters).`);
  }

  // 7. Blacklist
  const blacklisted = isBlacklisted(hostname);
  if (blacklisted) {
    riskScore += 40;
    reasons.push('Domain appears on the known blacklist.');
  }

  // 8. Extra heuristics: "@" in URL (credential/redirect trick), many hyphens
  if (normalizedUrl.includes('@')) {
    riskScore += 15;
    reasons.push('Contains an "@" symbol, often used to obscure the real destination.');
  }
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    riskScore += 10;
    reasons.push('Domain contains an unusually high number of hyphens.');
  }

  riskScore = Math.max(0, Math.min(100, riskScore));

  let rating;
  if (riskScore >= 60) rating = 'Dangerous';
  else if (riskScore >= 25) rating = 'Suspicious';
  else rating = 'Safe';

  if (reasons.length === 0) {
    reasons.push('No suspicious indicators were detected.');
  }

  return {
    normalizedUrl,
    riskScore,
    rating,
    reasons,
    checks: {
      isValidFormat: true,
      isHttps,
      isIpAddress,
      isShortened,
      subdomainCount,
      excessiveSubdomains,
      suspiciousKeywords,
      isLongUrl,
      urlLength,
      isBlacklisted: blacklisted,
    },
  };
}

module.exports = {
  analyzeUrl,
  SUSPICIOUS_KEYWORDS,
  SHORTENER_DOMAINS,
};

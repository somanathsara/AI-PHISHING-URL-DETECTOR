/**
 * Simple in-memory domain blacklist.
 * In production this could be backed by a MongoDB collection or an
 * external threat-intel feed; kept as a flat array here for simplicity
 * and easy extension.
 */
const BLACKLISTED_DOMAINS = [
  'malware-test.com',
  'phishing-example.net',
  'totally-not-a-scam.com',
];

function isBlacklisted(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  return BLACKLISTED_DOMAINS.includes(host);
}

function addToBlacklist(hostname) {
  const host = hostname.toLowerCase().replace(/^www\./, '');
  if (!BLACKLISTED_DOMAINS.includes(host)) {
    BLACKLISTED_DOMAINS.push(host);
  }
  return BLACKLISTED_DOMAINS;
}

function getBlacklist() {
  return [...BLACKLISTED_DOMAINS];
}

module.exports = { isBlacklisted, addToBlacklist, getBlacklist };

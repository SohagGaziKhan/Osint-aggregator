const dns = require("dns").promises;

const RECORD_TYPES = ["A", "AAAA", "MX", "NS", "TXT", "SOA", "CNAME"];

/**
 * Resolves common DNS record types for a domain.
 * @param {string} domain
 * @returns {Promise<object>} map of record type -> results (or error)
 */
async function resolveDnsRecords(domain) {
  const results = {};

  for (const type of RECORD_TYPES) {
    try {
      results[type] = await dns.resolve(domain, type);
    } catch (err) {
      results[type] = null; // no record of this type, or lookup failed
    }
  }

  return results;
}

module.exports = { resolveDnsRecords };

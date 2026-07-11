const whois = require("whois");

/**
 * Performs a raw WHOIS lookup for a domain.
 * @param {string} domain
 * @returns {Promise<{raw: string}>}
 */
function whoisLookup(domain) {
  return new Promise((resolve) => {
    whois.lookup(domain, { timeout: 8000 }, (err, data) => {
      if (err) {
        resolve({ error: err.message });
      } else {
        resolve({ raw: data });
      }
    });
  });
}

/**
 * Extracts a few common fields from raw WHOIS text using simple pattern matching.
 * WHOIS output format varies a lot by registrar, so this is best-effort.
 * @param {string} raw
 */
function parseWhoisFields(raw) {
  if (!raw) return {};
  const grab = (regex) => {
    const m = raw.match(regex);
    return m ? m[1].trim() : null;
  };
  return {
    registrar: grab(/Registrar:\s*(.+)/i),
    creationDate: grab(/Creation Date:\s*(.+)/i),
    expiryDate: grab(/Registry Expiry Date:\s*(.+)/i) || grab(/Expiration Date:\s*(.+)/i),
    nameServers: [...raw.matchAll(/Name Server:\s*(.+)/gi)].map((m) => m[1].trim()),
    status: [...raw.matchAll(/Domain Status:\s*(\S+)/gi)].map((m) => m[1].trim()),
  };
}

module.exports = { whoisLookup, parseWhoisFields };

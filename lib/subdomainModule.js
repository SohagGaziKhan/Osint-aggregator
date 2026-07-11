const axios = require("axios");

/**
 * Passively discovers subdomains via Certificate Transparency logs (crt.sh).
 * This never sends traffic to the target — it only queries public CT log data.
 * @param {string} domain
 * @returns {Promise<string[]>}
 */
async function findSubdomains(domain) {
  const url = `https://crt.sh/?q=%25.${domain}&output=json`;

  try {
    const res = await axios.get(url, { timeout: 15000 });
    const subdomains = new Set();

    for (const entry of res.data) {
      const nameValue = entry.name_value || "";
      for (const line of nameValue.split("\n")) {
        const clean = line.trim().toLowerCase();
        if (clean && !clean.includes("*")) {
          subdomains.add(clean);
        }
      }
    }

    return [...subdomains].sort();
  } catch (err) {
    return [];
  }
}

module.exports = { findSubdomains };

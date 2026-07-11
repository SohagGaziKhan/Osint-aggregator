const express = require("express");
const cors = require("cors");
const path = require("path");

const { whoisLookup, parseWhoisFields } = require("./lib/whoisModule");
const { resolveDnsRecords } = require("./lib/dnsModule");
const { findSubdomains } = require("./lib/subdomainModule");
const { analyzeWebsite, fetchRobotsTxt, fetchSitemap } = require("./lib/websiteModule");
const { generateDorks } = require("./lib/dorkModule");

const app = express();
const PORT = process.env.PORT || 5100;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

/**
 * Main aggregation endpoint.
 * Runs every passive recon module in parallel and returns a combined report.
 * No active scanning, no automated third-party scraping — only public
 * WHOIS/DNS/CT-log lookups and the target's own publicly served website content.
 */
app.post("/api/recon", async (req, res) => {
  let { domain } = req.body;
  if (!domain) {
    return res.status(400).json({ error: "Please provide a domain." });
  }

  // Normalize: strip protocol/path, keep bare domain
  domain = domain.trim().replace(/^https?:\/\//i, "").split("/")[0];
  const baseUrl = `https://${domain}`;

  try {
    const [whoisRaw, dnsRecords, subdomains, websiteInfo, robots, sitemap] = await Promise.all([
      whoisLookup(domain),
      resolveDnsRecords(domain),
      findSubdomains(domain),
      analyzeWebsite(baseUrl),
      fetchRobotsTxt(baseUrl),
      fetchSitemap(baseUrl),
    ]);

    const whoisParsed = whoisRaw.raw ? parseWhoisFields(whoisRaw.raw) : {};
    const dorks = generateDorks(domain);

    res.json({
      domain,
      generatedAt: new Date().toISOString(),
      whois: { ...whoisParsed, rawAvailable: !!whoisRaw.raw, error: whoisRaw.error || null },
      dns: dnsRecords,
      subdomains,
      website: websiteInfo,
      robotsTxt: robots,
      sitemap,
      googleDorks: dorks,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to complete recon.", detail: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`OSINT Aggregator server running on http://localhost:${PORT}`);
});

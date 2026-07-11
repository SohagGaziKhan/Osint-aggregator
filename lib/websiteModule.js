const axios = require("axios");
const cheerio = require("cheerio");

const SOCIAL_PATTERNS = {
  Facebook: /facebook\.com\/[^\s"'>]+/i,
  LinkedIn: /linkedin\.com\/(company|in)\/[^\s"'>]+/i,
  Twitter_X: /(twitter\.com|x\.com)\/[^\s"'>]+/i,
  Instagram: /instagram\.com\/[^\s"'>]+/i,
  YouTube: /youtube\.com\/(channel|c|user|@)[^\s"'>]+/i,
  GitHub: /github\.com\/[^\s"'>]+/i,
  Medium: /medium\.com\/[^\s"'>]+/i,
};

const TECH_SIGNATURES = [
  { name: "WordPress", test: (html) => /wp-content|wp-includes/i.test(html) },
  { name: "React", test: (html) => /react|__next|_app-[a-z0-9]+\.js/i.test(html) },
  { name: "Next.js", test: (html) => /__NEXT_DATA__/i.test(html) },
  { name: "Vue.js", test: (html) => /data-v-[a-z0-9]{6,}|vue\.js/i.test(html) },
  { name: "Angular", test: (html) => /ng-version|angular/i.test(html) },
  { name: "Laravel", test: (html, headers) => /laravel_session/i.test(JSON.stringify(headers)) },
  { name: "Shopify", test: (html) => /cdn\.shopify\.com/i.test(html) },
  { name: "Cloudflare", test: (html, headers) => /cloudflare/i.test(JSON.stringify(headers)) },
];

/**
 * Fetches the homepage of a domain and extracts social links, public emails,
 * and basic tech-stack hints from the publicly served HTML/headers.
 * @param {string} url - full URL e.g. https://example.com
 */
async function analyzeWebsite(url) {
  const result = {
    socialLinks: {},
    emails: [],
    techStack: [],
    title: null,
    metaDescription: null,
    error: null,
  };

  try {
    const res = await axios.get(url, {
      timeout: 10000,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; OSINTAggregatorBot/1.0)" },
      maxRedirects: 5,
    });
    const html = res.data;
    const $ = cheerio.load(html);

    result.title = $("title").text().trim() || null;
    result.metaDescription = $('meta[name="description"]').attr("content") || null;

    // Social links — scan all <a href> for known platform patterns
    $("a[href]").each((i, el) => {
      const href = $(el).attr("href");
      for (const [platform, pattern] of Object.entries(SOCIAL_PATTERNS)) {
        if (pattern.test(href) && !result.socialLinks[platform]) {
          result.socialLinks[platform] = href.match(pattern)[0];
        }
      }
    });

    // Public emails — mailto links + plain text regex
    const emailSet = new Set();
    $('a[href^="mailto:"]').each((i, el) => {
      const email = $(el).attr("href").replace("mailto:", "").split("?")[0];
      if (email) emailSet.add(email.toLowerCase());
    });
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
    const textMatches = html.match(emailRegex) || [];
    textMatches.forEach((e) => emailSet.add(e.toLowerCase()));
    result.emails = [...emailSet];

    // Tech stack detection
    for (const sig of TECH_SIGNATURES) {
      if (sig.test(html, res.headers)) {
        result.techStack.push(sig.name);
      }
    }
    if (res.headers["x-powered-by"]) {
      result.techStack.push(`X-Powered-By: ${res.headers["x-powered-by"]}`);
    }
    if (res.headers["server"]) {
      result.techStack.push(`Server: ${res.headers["server"]}`);
    }
  } catch (err) {
    result.error = err.message;
  }

  return result;
}

/**
 * Fetches robots.txt and extracts Disallow/Allow/Sitemap directives.
 * @param {string} baseUrl - e.g. https://example.com
 */
async function fetchRobotsTxt(baseUrl) {
  try {
    const res = await axios.get(`${baseUrl}/robots.txt`, { timeout: 8000 });
    const lines = res.data.split("\n").map((l) => l.trim()).filter(Boolean);
    return { found: true, lines: lines.slice(0, 100) };
  } catch (err) {
    return { found: false, lines: [] };
  }
}

/**
 * Fetches sitemap.xml (if present) and extracts <loc> URLs (capped).
 * @param {string} baseUrl
 */
async function fetchSitemap(baseUrl) {
  try {
    const res = await axios.get(`${baseUrl}/sitemap.xml`, { timeout: 8000 });
    const $ = cheerio.load(res.data, { xmlMode: true });
    const urls = [];
    $("loc").each((i, el) => {
      if (urls.length < 50) urls.push($(el).text());
    });
    return { found: true, urls };
  } catch (err) {
    return { found: false, urls: [] };
  }
}

module.exports = { analyzeWebsite, fetchRobotsTxt, fetchSitemap };

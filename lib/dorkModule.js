/**
 * Generates a set of common Google Dork queries for a domain.
 * IMPORTANT: This module does NOT perform any automated search or scraping.
 * It only builds query strings and clickable Google search URLs so the user
 * can manually run the searches themselves in their own browser.
 * @param {string} domain
 * @returns {{label: string, query: string, url: string}[]}
 */
function generateDorks(domain) {
  const dorks = [
    { label: "All indexed pages", query: `site:${domain}` },
    { label: "PDF documents", query: `site:${domain} filetype:pdf` },
    { label: "Word documents", query: `site:${domain} filetype:doc OR filetype:docx` },
    { label: "Excel spreadsheets", query: `site:${domain} filetype:xls OR filetype:xlsx` },
    { label: "Login/admin pages", query: `site:${domain} inurl:login OR inurl:admin` },
    { label: "Exposed config/env files", query: `site:${domain} inurl:.env OR inurl:config` },
    { label: "Careers / job postings", query: `site:${domain} inurl:careers OR inurl:jobs` },
    { label: "Press releases", query: `site:${domain} inurl:press OR inurl:news` },
    { label: "Subdomains (search engine view)", query: `site:*.${domain}` },
    { label: "LinkedIn company page", query: `site:linkedin.com/company "${domain}"` },
    { label: "LinkedIn employee profiles", query: `site:linkedin.com/in "${domain}"` },
    { label: "Pastebin mentions", query: `site:pastebin.com "${domain}"` },
    { label: "GitHub mentions", query: `site:github.com "${domain}"` },
    { label: "Exposed directory listings", query: `site:${domain} intitle:"index of"` },
  ];

  return dorks.map((d) => ({
    ...d,
    url: `https://www.google.com/search?q=${encodeURIComponent(d.query)}`,
  }));
}

module.exports = { generateDorks };

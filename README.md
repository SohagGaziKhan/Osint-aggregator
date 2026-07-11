# 🔍 OSINT Aggregator

A **passive-only** OSINT (Open-Source Intelligence) aggregation tool. Give it a domain, and it pulls together WHOIS, DNS, Certificate Transparency subdomains, publicly published social links/emails from the target's own website, robots.txt/sitemap.xml, and ready-to-use Google Dork queries — all into a single report.

Built by **Sohag Gazi Khan (SGK)**.

---

## ⚖️ Legal & Ethical Notice

> **This tool performs passive reconnaissance only.** It does not port-scan, brute-force, exploit, or send any intrusive traffic. Every data point it collects is either:
> - Public WHOIS registration data
> - Public DNS records
> - Public Certificate Transparency logs (crt.sh)
> - Content the target **already publishes on their own public website** (robots.txt, sitemap.xml, homepage HTML, social media links, public contact emails)
> - Google Dork **query links** — the tool never scrapes Google itself; it just builds the search URL for you to open manually
>
> This tool does **not** perform person-level lookups (no phone number search, no individual profiling, no scraping of personal social media data). It only aggregates **domain/organization-level** public information.
>
> Only run this against:
> - Domains **you own**
> - Targets with **explicit written authorization** (bug bounty scope, signed pentest engagement)
> - Publicly authorized practice targets
>
> Using this against systems you don't have permission to assess may be illegal in your jurisdiction. Use responsibly.

---

## ✨ What It Collects

| Category | Source | Data |
|---|---|---|
| **WHOIS** | Public WHOIS servers | Registrar, creation/expiry date, name servers, status |
| **DNS** | Public DNS resolution | A, AAAA, MX, NS, TXT, SOA, CNAME records |
| **Subdomains** | Certificate Transparency (crt.sh) | Publicly logged subdomains |
| **Website Intel** | Target's own homepage HTML | Page title, meta description, social media links, public contact emails, tech-stack hints (headers + HTML signatures) |
| **robots.txt / sitemap.xml** | Target's own website | Disallowed paths, published site URLs |
| **Google Dorks** | Generated locally | 14 ready-to-click Google search queries (site:, filetype:, inurl: etc.) for further manual investigation |

---

## 🛠️ Tech Stack

- **Node.js + Express** — backend & REST API
- **Cheerio** — HTML/XML parsing
- **Axios** — HTTP requests
- **Node's built-in `dns` module** — DNS resolution
- **whois** (npm) — raw WHOIS protocol client

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+

### Installation

```bash
git clone https://github.com/SohagGaziKhan/osint-aggregator.git
cd osint-aggregator
npm install
```

### Run

```bash
npm start
```

Open **http://localhost:5100** and enter a domain you're authorized to assess.

---

## 📡 API

**Endpoint:** `POST /api/recon`

**Request:**
```json
{ "domain": "example.com" }
```

**Response (abridged):**
```json
{
  "domain": "example.com",
  "whois": { "registrar": "...", "creationDate": "...", "expiryDate": "..." },
  "dns": { "A": ["..."], "MX": ["..."] },
  "subdomains": ["www.example.com", "mail.example.com"],
  "website": {
    "title": "...",
    "socialLinks": { "LinkedIn": "linkedin.com/company/..." },
    "emails": ["contact@example.com"],
    "techStack": ["WordPress", "Cloudflare"]
  },
  "robotsTxt": { "found": true, "lines": ["..."] },
  "sitemap": { "found": true, "urls": ["..."] },
  "googleDorks": [{ "label": "PDF documents", "query": "site:example.com filetype:pdf", "url": "https://..." }]
}
```

---

## 📌 Roadmap

- [ ] ASN / IP range lookup
- [ ] Export report as PDF
- [ ] Historical WHOIS/DNS diff tracking
- [ ] Wayback Machine snapshot listing

---

## 👤 Author

**Sohag Gazi Khan (SGK)**
Founder @SoftInza | MERN Stack Developer | Ethical Hacker | SEO Specialist | Video Editor

- GitHub: [@SohagGaziKhan](https://github.com/SohagGaziKhan)

---

## 📄 License

MIT License. For educational and authorized security research use only.

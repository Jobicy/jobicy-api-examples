# Jobicy API Examples — Remote Jobs API, RSS & MCP Integrations

Production-ready examples for integrating Jobicy remote jobs into websites, applications, bots, workflows and AI agents.

[Jobicy](https://jobicy.com/) is a remote-work platform with a public remote jobs API, canonical job listings, an RSS feed, and an MCP jobs server. This repository contains self-contained integrations that preserve the original Jobicy job URL and attribution.

## Data sources

- [Jobs API](https://jobicy.com/api/jobs)
- [OpenAPI JSON](https://jobicy.com/api/openapi.json) · [OpenAPI YAML](https://jobicy.com/api/openapi.yaml)
- [RSS feed](https://jobicy.com/jobs/feed)
- [MCP endpoint](https://jobicy.com/mcp)
- [Official API, RSS, and MCP documentation](https://jobicy.com/jobs-rss-feed)

The public jobs API accepts `count` from 1 through 100, plus optional `geo`, `industry`, `tag`, `level`, `type`, `employer`, `order`, and `cursor` query parameters. The server default is 100; these examples request smaller pages explicitly. Successful responses contain a `jobs` array. Discover valid current filter slugs with [`?get=locations`](https://jobicy.com/api/jobs?get=locations) and [`?get=industries`](https://jobicy.com/api/jobs?get=industries).

## API 2.4.1 filters and fields

REST requests support `level`, `type`, `employer`, and `order` alongside `geo`, `industry`, `tag`, and `cursor`.

- `level`: `director`, `entry-level`, `junior`, `midweight`, `senior`.
- `type`: `contract`, `full-time`, `internship`, `part-time`.
- `employer`: the stable `companySlug` returned by a job, with up to ten comma-separated alternatives.
- `order`: `newest`, `match` (requires `tag`), `title-az`, `title-za`.

Comma-separated alternatives within a filter use OR; different filters use AND. Matching levels/types is exact; unsupported values reject the whole request with HTTP 400. `tag` accepts 2–140 characters. Find dictionaries with `get=locations`, `get=industries`, `get=levels`, and `get=types`.

Jobs include `companySlug`, `expiryDate` (UTC ISO 8601 or null), `jobLevelSlugs`, and `jobTypeSlugs`. A scheduled expiry is not a guarantee that a job remains open until then. Check stored IDs with the free batch status endpoint.

`GET /api/jobs?jobId=ID` returns one full active job in the normal `jobs` envelope, independent of the feed's seven-day window and three-hour delay. Use it without feed filters, count, cursor or get. HTTP 410 means closed; HTTP 404 means unknown/unavailable. Do not treat unknown as closed. See the [complete contract](https://github.com/Jobicy/remote-jobs-api).

## Standalone integration projects

Start with these independent repositories for installable SDKs, deployable applications, and importable automations. Each project has its own setup guide, license, tests, and GitHub Actions checks.

| Project | Technology | Use case |
| --- | --- | --- |
| [Next.js Job Board](https://github.com/Jobicy/nextjs-job-board) | Next.js, TypeScript | Build and deploy a remote job board with filtering and cursor pagination |
| [Telegram Jobs Bot](https://github.com/Jobicy/telegram-jobs-bot) | Node.js, Docker Compose | Publish new jobs with hourly synchronization and persistent deduplication |
| [Google Sheets](https://github.com/Jobicy/jobicy-google-sheets) | Google Apps Script | Import jobs, update rows by ID, and reconcile stored listing statuses |
| [n8n Workflows](https://github.com/Jobicy/jobicy-n8n-workflows) | n8n | Import an hourly Telegram workflow with pagination and deduplication |
| [JavaScript & TypeScript SDK](https://github.com/Jobicy/jobicy-js) | Node.js, native fetch | Install from GitHub; search, traverse pages, and check stored job statuses |
| [Python SDK](https://github.com/Jobicy/jobicy-python) | Python 3.10+, requests | Install from GitHub; search, export, and check stored job statuses |
| [WordPress Jobs Widget](https://github.com/Jobicy/wordpress-jobs-widget) | PHP, WordPress | Install a cached remote-jobs shortcode widget from a generated plugin ZIP |
| [Discord Jobs Bot](https://github.com/Jobicy/discord-jobs-bot) | Node.js, Discord webhooks | Publish deduplicated job alerts with hourly polling and persistent state |
| [Airtable Sync](https://github.com/Jobicy/jobicy-airtable) | Node.js, Airtable API | Upsert jobs by ID and reconcile older listing statuses |
| [PostgreSQL Data Pipeline](https://github.com/Jobicy/jobicy-data-pipeline) | Python, PostgreSQL | Import and reconcile jobs with transactional updates and rollback |
| [Streamlit Dashboard](https://github.com/Jobicy/jobicy-streamlit-dashboard) | Python, Streamlit, pandas | Explore a current job sample and compare disclosed salary ranges by currency and period |
| [AI Agent Examples](https://github.com/Jobicy/jobicy-agent-examples) | Node.js, official MCP SDK | Run job-search, company-research and career-guide workflows through Jobicy MCP |

The SDKs can be installed directly from GitHub; an npm or PyPI release is not required.

## Examples in this repository

The examples below remain available for learning and existing integrations. For ongoing work with the integrations listed above, use their standalone projects.

| Integration | Technology | Setup | Use case |
| --- | --- | --- | --- |
| [REST recipes](./rest-api/) | cURL, PHP, HTTP | Easy | Use filters, taxonomies, and full single-job lookup |
| [Telegram Bot](./telegram-bot/) | Node.js | Easy | Publish matching jobs to a Telegram channel |
| [Discord Bot](./discord-bot/) | Node.js, incoming webhook | Easy | Send new jobs to a Discord community |
| [Slack Bot](./slack-bot/) | Node.js, incoming webhook | Easy | Deliver formatted job alerts to Slack |
| [Next.js Job Board](./nextjs-job-board/) | Next.js, TypeScript | Intermediate | Build a responsive public job board |
| [WordPress Widget](./wordpress-widget/) | PHP, WordPress | Easy | Display cached Jobicy jobs with a shortcode |
| [Python Client](./python-client/) | Python | Easy | Search, filter, export, and summarize jobs |
| [Node Client](./node-client/) | Node.js | Easy | Consume the Jobicy API from JavaScript |
| [n8n Workflow](./n8n/) | n8n workflow JSON | Intermediate | Automate deduplicated Telegram job alerts |
| [Make Scenario](./make/) | Make.com | Intermediate | Create a scheduled no-code job workflow |
| [Zapier Workflows](./zapier/) | Zapier, JavaScript | Easy | Route RSS or API jobs into connected apps |
| [MCP Agent](./mcp-agent/) | Node.js, official MCP SDK | Intermediate | Connect AI assistants to live Jobicy jobs |

## What can you build?

- A remote job board for a specific community or geography.
- A Telegram jobs bot publishing to a focused job channel.
- Discord jobs bot notifications for a professional community.
- A Slack jobs integration for hiring teams and internal channels.
- A niche job newsletter with curated remote roles.
- An internal recruiting tool for discovering relevant openings.
- A career application that complements canonical Jobicy listings.
- An AI job search assistant backed by the Jobicy MCP server.
- A job analytics tool using the remote work API.
- An n8n jobs automation, Make scenario, or Zapier workflow.

## Clone and start

```bash
git clone https://github.com/Jobicy/jobicy-api-examples.git
cd jobicy-api-examples
```

Every directory is independent. Open its README and run the documented setup from inside that directory. Node.js examples require Node.js 20.12 or newer; the Next.js job board requires Node.js 20.9 or newer; the Python jobs API client requires Python 3.10 or newer.

```bash
cd node-client
npm install
npm run example:search
```

```bash
cd python-client
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python examples/search_jobs.py
```

## Cursor pagination

The REST feed contains jobs published within a **seven-day** publication window, with a **three-hour delay** and newest-first ordering by default. `count` is a page size, not a limit on the entire feed. There is no separate 1,000-job cap.

1. Start with no `cursor`, for example `?count=100&geo=usa`.
2. Process the `jobs` array and read `nextCursor` and `hasMore`.
3. When `nextCursor` is a string, pass it unchanged as `cursor` in the next request. Use URL encoding and retain all effective filters and the same `order`.
4. Stop when `nextCursor` is `null` and `hasMore` is `false`. Do not stop just because a page is short or local filtering produced no matches.

Treat the cursor as opaque. It expires 24 hours after a traversal starts. HTTP 400 for an expired, invalid, or filter-mismatched cursor requires a fresh traversal without a cursor; retain delivered job IDs to avoid reposting. New jobs published after a traversal starts appear in a subsequent fresh traversal. Both publication boundaries are fixed at traversal start; this feed is not an archival export. Changes to ordering fields can still move a job between pages, so deduplicate IDs.

Node.js and Python provide page methods and full-feed iterators. Bots traverse all pages before establishing a baseline or delivering jobs. The Next.js board requests one page for each navigation. The WordPress widget intentionally displays only a limited set of recent jobs. REST pagination does not imply cursor support in RSS or MCP tools.

## Check stored job statuses

`GET https://jobicy.com/api/jobs/status?ids=123456,123457,123458` checks up to 100 supplied IDs per request. Replace example IDs with IDs you have stored. Duplicate IDs are returned once in first-occurrence order. The response contains `checkedAt`, `count`, and `jobs: [{ id, status }]`.

`active` means open, `closed` means expired or filled, and `unknown` means the record is missing or not exposed publicly. The check includes older jobs outside the seven-day feed window. Absence from the feed does not imply closure. Keep `unknown` and request failures separate from `closed`.

Checks are free and require no key; a valid optional Bearer key adds `total_request_cost: 0`. Respect the public Cache-Control headers. Split larger lists into batches, observe rate limits, and follow `Retry-After` on HTTP 429. Only `ids` is accepted; no cursor or feed filters apply. [Full status contract](https://github.com/Jobicy/remote-jobs-api#batch-status-check).

## Response fields

The remote job API returns Jobicy-owned field names: `id`, `url`, `jobSlug`, `jobTitle`, `companyName`, `companySlug`, `companyLogo`, `jobIndustry`, `jobType`, `jobGeo`, `jobLevel`, `jobExcerpt`, `jobDescription`, `pubDate`, `expiryDate`, `jobLevelSlugs`, `jobTypeSlugs`, `salaryMin`, `salaryMax`, `salaryCurrency`, and `salaryPeriod`. The response envelope includes `jobCount` (this page only), `lastUpdate`, `nextCursor`, and `hasMore`; it does not provide a total page count. Optional job values may be absent; `companyLogo` can be `false`. `jobIndustry` and `jobType` are arrays. Descriptions may contain HTML and must never be inserted as trusted markup.

## Attribution and original applications

Display **[Jobs powered by Jobicy](https://jobicy.com/)** in public interfaces and keep every listing linked to the original `url` returned by the Jobicy API. Do not replace application destinations, represent listings as your own, or republish full descriptions on duplicate public job pages.

## Rate limits and responsible use

Request no more than 100 jobs per page, filter server-side when possible, cache results, deduplicate job IDs, and back off when receiving HTTP 429. Start a new automated synchronization no more frequently than once per hour; consecutive cursor requests belong to the same synchronization. Bots default to `CHECK_INTERVAL_SECONDS=3600` and clamp shorter intervals to one hour. RSS polling must likewise be hourly or less frequent. WordPress caches successful responses for one hour; the Next.js board revalidates hourly; the n8n workflow runs hourly.

## Check the examples

```bash
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -p 'test_python_*.py'
```

The Python check requires `python-client/requirements.txt`. These checks use mocked API responses and temporary bot state; they do not publish messages. Run the per-directory checks and the Next.js typecheck/build as described in each README.

## Related Jobicy developer resources

- [Jobicy Remote Jobs API](https://github.com/Jobicy/remote-jobs-api) — official documentation and examples for the public Jobicy Remote Jobs API and RSS feeds.
- [Jobicy Remote Jobs MCP Server](https://github.com/Jobicy/remote-jobs-mcp-server) — MCP server for connecting AI assistants and agents to live remote jobs from Jobicy.
- [Jobicy API, RSS & MCP Documentation](https://jobicy.com/jobs-rss-feed) — complete documentation for API endpoints, filters, RSS feeds, and MCP access.

## Security

Keep tokens and webhook URLs in an untracked `.env` file, never in a commit. Validate destination webhook hosts, use HTTPS, escape job content before sending or rendering it, sanitize API output, apply request timeouts, and rotate any exposed credentials immediately. Report vulnerabilities through the process in [SECURITY.md](./SECURITY.md).

## Contributing

Read [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md), then submit a focused pull request. New remote jobs API, job board API, Node.js jobs API, Next.js job board, or AI-agent integrations should use public Jobicy interfaces and respect fair-use guidance.

## Documentation and license

Complete Jobicy API, feed, filter, and MCP documentation is available at [jobicy.com/jobs-rss-feed](https://jobicy.com/jobs-rss-feed). Source code is available under the [MIT License](./LICENSE).

# Jobicy Make.com Scenario

Build a portable, account-safe Make scenario without a fabricated blueprint or account-specific module IDs.

## Scenario design

1. Make schedule: every **60 minutes** or less frequently.
2. **HTTP → Make a request**: fetch the public Jobicy API.
3. **Tools → Iterator**: iterate over the response's `jobs` array.
4. Connection filter: retain only relevant jobs.
5. **Data store → Check the existence of a record**: deduplicate on Jobicy job ID.
6. Filter: continue only when the record does not exist.
7. **Telegram Bot → Send a Text Message or Reply**, or **Slack → Create a Message**.
8. **Data store → Add/Replace a Record**: save the ID only after successful delivery.

## Configure the HTTP request

| Field | Value |
| --- | --- |
| Method | `GET` |
| URL | `https://jobicy.com/api/jobs` |
| Query string: `count` | `50` |
| Query string: `geo` | Optional valid slug, such as `usa` |
| Query string: `industry` | Optional valid slug, such as `engineering` |
| Query string: `tag` | Optional keyword, such as `python` |
| Header: `Accept` | `application/json` |
| Header: `User-Agent` | `Jobicy-Integration-Example/make` |
| Parse response | `Yes` |
| Timeout | `15` seconds |

Leave unwanted query-string fields out rather than inserting fake values. Run this module once so Make can discover the real response schema.

## Cursor pagination

`count` is a page size from 1 to 100, not a total limit. The endpoint covers the last seven days. For full synchronization, repeat the HTTP request while `nextCursor` is non-null: map it unchanged into the next request's `cursor` query field, keep `geo`, `industry`, and `tag` unchanged, and process each page's `jobs[]`. Finish when `nextCursor` is null and `hasMore` is false, even if local filtering yielded no jobs on earlier pages.

This scenario outline needs a cursor loop or a continuation scenario configured in your Make account; a single HTTP module followed by an Iterator covers only the first page. Store any continuation cursor separately from delivered IDs, advance it only after that page is processed, clear it when the traversal finishes, and start new traversals hourly or less often. A cursor expires after 24 hours; on HTTP 400 clear it and restart with the same delivery-ID store. On HTTP 429 defer using `Retry-After`. Add a repeated-cursor guard and a request ceiling; treat reaching the ceiling as incomplete synchronization.

Establish the initial silent baseline across **all pages** before enabling delivery. Retain IDs for jobs still inside the seven-day feed; do not prune a fixed number of IDs while those jobs remain visible. Leaving the window alone does not prove a vacancy is closed.

[OpenAPI JSON](https://jobicy.com/api/openapi.json) · [OpenAPI YAML](https://jobicy.com/api/openapi.yaml)

## Iterate and filter

Add **Tools → Iterator** and map its **Array** field to the HTTP module's parsed `jobs[]` collection. Each emitted bundle contains the real fields `id`, `url`, `jobTitle`, `companyName`, `jobGeo`, `jobIndustry[]`, `jobType[]`, `jobExcerpt`, `salaryMin`, `salaryMax`, `salaryCurrency`, and `salaryPeriod` when supplied.

Add a connection filter when needed. For a case-insensitive keyword match, compare `lower(jobTitle)` and `lower(jobExcerpt)` against your lowercase keyword with Make's **Contains** operator. Use the original `url` as the destination link.

## Persistent deduplication

Create a Make data store with a text key and optional `published_at` date field. Pass the iterator's `id` converted to text into **Check the existence of a record**. Continue only when the result is false. Add the record after the Telegram or Slack message succeeds. Apply a retention policy to keep the store bounded.

To avoid flooding a new channel, perform the first run with the destination module temporarily disabled and populate the data store from the entire paginated feed. Enable message delivery only after this baseline is established.

## Telegram mapping

Create a Telegram Bot connection with a BotFather token, choose your target chat, and map a plain-text message:

```text
{{jobTitle}}
{{companyName}} · {{jobGeo}}
{{jobExcerpt}}

View job: {{url}}
Jobs powered by Jobicy: https://jobicy.com/
```

Add salary values only when supplied. Plain text avoids markup injection. Add the bot to a channel as an administrator before enabling the scenario.

## Slack mapping

Connect your Slack workspace, select a channel, and map the same fields into a message. Keep `url` as the original clickable Jobicy listing. Configure an error handler for failed HTTP requests, invalid response parsing, destination errors, and HTTP 429. Honor `Retry-After` when surfaced.

Make blueprints include internal module identifiers, account connections, and scenario-specific configuration. This repository intentionally supplies exact transferable settings instead of inventing an unverified blueprint that could not be imported safely.

## Stored listings

If you extend this integration to retain listings, use the [batch status endpoint](../README.md#check-stored-job-statuses) to check up to 100 IDs at a time. Older open jobs can remain `active` after leaving the seven-day feed. Do not mark jobs closed just because a fresh feed omits them, or because a check returns `unknown` or fails. The sample does not automatically reconcile stored listings.

## API 2.4.1

Use the fixed [levels, employment types, employer slug, ordering and expiry fields](../README.md#api-241-filters-and-fields). Keep every effective filter and `order` unchanged on cursor continuation. The public feed has a three-hour publication delay.

In the HTTP module, add query rows for `level=senior`, `type=full-time`, optional `employer` from a returned companySlug, and `order=newest`. For `order=match`, also set `tag` to a 2–140 character query. Preserve these rows in the continuation request. Map `companySlug` and `expiryDate` into optional destination fields; use status checks to reconcile closure.

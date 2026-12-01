# REST recipes — API 2.4.1

Small public requests with no messaging account or Commercial key. Use Bash and cURL, PHP 8 with HTTPS streams enabled, or an HTTP request-file client.

```bash
bash curl.sh feed
bash curl.sh levels
bash curl.sh types
bash curl.sh employer arize-ai
bash curl.sh job 123456
bash curl.sh status 123456,123457
php php.php
php php.php 123456
```

Replace illustrative IDs and company slugs with values returned by your feed. The PHP example fetches a filtered feed when no ID is supplied and a full vacancy when one is supplied. `requests.http` contains individually runnable requests; update `jobId` before using the single-job/status requests.

Single-job lookup returns HTTP 200 with one full job, HTTP 410 for closed jobs, or HTTP 404 for unknown/unavailable jobs. cURL deliberately reports HTTP failures with a nonzero exit code and leaves the JSON error visible. Feed absence does not establish closure. `expiryDate` is a scheduled UTC end date or null; use free status checks to reconcile stored listings.

For pagination, retain every filter and `order`, pass `nextCursor` unchanged with URL encoding, and stop at null. Empty jobs arrays are valid. See the [supported filters and fields](../README.md#api-241-filters-and-fields).

Public applications must retain canonical listing links and display [Jobs powered by Jobicy](https://jobicy.com/). Treat `jobDescription` as untrusted HTML. These CLI recipes print JSON; they do not republish description HTML.

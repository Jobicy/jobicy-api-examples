# Jobicy Next.js Job Board

A small, production-shaped remote job board using Next.js App Router, TypeScript, server rendering, hourly caching, and original Jobicy application links.

## Start locally

```bash
cd nextjs-job-board
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Node.js 20.9 or newer is required.

```bash
npm run typecheck
npm test
npm run build
npm start
```

## Filtering and pagination

Use the keyword, location, industry, experience level, employment type, company slug, and sort fields. The application forwards `tag`, `geo`, `industry`, `level`, `type`, `employer`, and `order` and retains all values on subsequent pages. Relevance requires a keyword. Company slugs come from the API's `companySlug`; discover current [location slugs](https://jobicy.com/api/jobs?get=locations) and [industry slugs](https://jobicy.com/api/jobs?get=industries). Cards display the scheduled expiry when supplied; jobs can close earlier.

The application requests `count=12` from Jobicy and renders that API page. **Older listings** passes the opaque `nextCursor` as `cursor`, retaining the filters; **Latest listings** starts a fresh traversal. It shows the number of listings on the current page without inventing a total page count. Filter and cursor state live in URL query parameters. Cursors expire after 24 hours; an HTTP 400 continuation shows a restart link retaining the filters. The feed includes only the last seven days. Upstream responses are cached and revalidated once per hour.

[OpenAPI JSON](https://jobicy.com/api/openapi.json) · [OpenAPI YAML](https://jobicy.com/api/openapi.yaml)

Each card displays the employer, optional logo, remote location, employment type, categories, publication date, optional salary, short excerpt, and canonical Jobicy URL. HTML-bearing descriptions are not rendered or republished. Separate loading, empty, and error states remain accessible on narrow screens.

Every public interface includes **[Jobs powered by Jobicy](https://jobicy.com/)** attribution. Keep this attribution and the original listing URLs when adapting the project.

## Stored listings

If you extend this integration to retain listings, use the [batch status endpoint](../README.md#check-stored-job-statuses) to check up to 100 IDs at a time. Older open jobs can remain `active` after leaving the seven-day feed. Do not mark jobs closed just because a fresh feed omits them, or because a check returns `unknown` or fails. The sample does not automatically reconcile stored listings.

## API 2.4.1

Use the fixed [levels, employment types, employer slug, ordering and expiry fields](../README.md#api-241-filters-and-fields). Keep every effective filter and `order` unchanged on cursor continuation. The public feed has a three-hour publication delay.

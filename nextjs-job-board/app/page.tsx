import JobCard from "@/components/JobCard";
import JobFilters from "@/components/JobFilters";
import Pagination, { pageHref } from "@/components/Pagination";
import { fetchJobicyPage, JobicyCursorError, JobicyFilterError } from "@/lib/jobicy";
import type { JobicyPage } from "@/types/job";

type SearchParameters = { [key: string]: string | string[] | undefined };

function first(value: string | string[] | undefined, maximum = 120): string {
  return Array.from((Array.isArray(value) ? value[0] : value)?.trim() || "").slice(0, maximum).join("");
}

export default async function Home({ searchParams }: { searchParams: Promise<SearchParameters> }) {
  const parameters = await searchParams;
  const keyword = first(parameters.q, 141);
  const geo = first(parameters.geo);
  const industry = first(parameters.industry);
  const level = first(parameters.level);
  const type = first(parameters.type);
  const employer = first(parameters.employer);
  const order = first(parameters.order) || "newest";
  const filters = { keyword, geo, industry, level, type, employer, order };
  const rawCursor = Array.isArray(parameters.cursor) ? parameters.cursor[0] : parameters.cursor;
  const cursor = rawCursor || undefined;
  let page: JobicyPage = { jobs: [], nextCursor: null, hasMore: false };
  let cursorError = "";
  let filterError = "";
  try {
    if (cursor && cursor.length > 2048) throw new JobicyCursorError("This listing page is invalid. Start again from the latest listings.");
    page = await fetchJobicyPage(filters, cursor);
  } catch (error) {
    if (error instanceof JobicyCursorError) cursorError = error.message;
    else if (error instanceof JobicyFilterError) filterError = error.message;
    else throw error;
  }
  const { jobs, nextCursor } = page;

  return (
    <main className="shell">
      <header className="masthead">
        <a href="/" className="masthead__name">The Remote Work Index</a>
        <a href="https://jobicy.com/" className="masthead__source" target="_blank" rel="noopener noreferrer">Jobs powered by Jobicy</a>
      </header>

      <section className="intro">
        <p className="intro__eyebrow">Independent listing index</p>
        <h1>Remote jobs, without the noise.</h1>
        <p className="intro__description">A straightforward view of current remote openings. Filter what matters, then continue to the original listing.</p>
      </section>

      <JobFilters {...filters} />

      <section className="results" aria-labelledby="results-heading">
        <div className="results__heading">
          <h2 id="results-heading">Matching opportunities</h2>
          <span>{jobs.length} {jobs.length === 1 ? "listing" : "listings"} on this page</span>
        </div>

        {filterError ? (
          <div className="empty-state" role="alert">
            <h3>Update your search.</h3>
            <p>{filterError}</p>
          </div>
        ) : cursorError ? (
          <div className="empty-state">
            <h3>Start a fresh search.</h3>
            <p>{cursorError}</p>
            <a href={pageHref(null, filters)}>Latest listings</a>
          </div>
        ) : jobs.length ? (
          <div className="job-list">{jobs.map((job) => <JobCard key={job.id} job={job} />)}</div>
        ) : (
          <div className="empty-state">
            <h3>No matching jobs right now.</h3>
            <p>Try a broader keyword or remove a location or industry filter.</p>
            <a href="/">Clear filters</a>
          </div>
        )}

        {!cursorError && !filterError && <Pagination nextCursor={nextCursor} isContinuation={Boolean(cursor)} {...filters} />}
      </section>

      <footer className="footer">
        <span>Listings link directly to their original source.</span>
        <a href="https://jobicy.com/" target="_blank" rel="noopener noreferrer">Jobs powered by Jobicy</a>
      </footer>
    </main>
  );
}

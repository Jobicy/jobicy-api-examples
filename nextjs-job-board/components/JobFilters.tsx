import type { JobSearchFilters } from "@/types/job";

interface JobFiltersProps extends JobSearchFilters {
  keyword: string;
  geo: string;
  industry: string;
}

export default function JobFilters({ keyword, geo, industry, level = "", type = "", employer = "", order = "newest" }: JobFiltersProps) {
  return (
    <form action="/" className="filters" aria-label="Filter remote jobs">
      <label className="filter-field">
        <span>Role or keyword</span>
        <input type="search" name="q" defaultValue={keyword} placeholder="Python, design, product" autoComplete="off" minLength={2} maxLength={140} />
      </label>
      <label className="filter-field">
        <span>Location slug</span>
        <input type="text" name="geo" defaultValue={geo} placeholder="usa, canada, europe" autoComplete="off" />
      </label>
      <label className="filter-field">
        <span>Industry slug</span>
        <input type="text" name="industry" defaultValue={industry} placeholder="engineering, marketing" autoComplete="off" />
      </label>
      <label className="filter-field">
        <span>Experience level</span>
        <select name="level" defaultValue={level}>
          <option value="">Any level</option>
          <option value="director">Director</option>
          <option value="entry-level">Entry level</option>
          <option value="junior">Junior</option>
          <option value="midweight">Midweight</option>
          <option value="senior">Senior</option>
        </select>
      </label>
      <label className="filter-field">
        <span>Employment type</span>
        <select name="type" defaultValue={type}>
          <option value="">Any type</option>
          <option value="contract">Contract</option>
          <option value="full-time">Full-time</option>
          <option value="internship">Internship</option>
          <option value="part-time">Part-time</option>
        </select>
      </label>
      <label className="filter-field">
        <span>Company slug</span>
        <input name="employer" defaultValue={employer} placeholder="arize-ai" autoComplete="off" />
      </label>
      <label className="filter-field">
        <span>Sort by</span>
        <select name="order" defaultValue={order}>
          <option value="newest">Most recent</option>
          <option value="match">Relevance (enter a keyword)</option>
          <option value="title-az">Title A–Z</option>
          <option value="title-za">Title Z–A</option>
        </select>
      </label>
      <button type="submit" className="filter-submit">Find jobs</button>
    </form>
  );
}

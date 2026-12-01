import argparse
import csv
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from jobicy import JobicyClient, JobicyError


def main() -> None:
    parser = argparse.ArgumentParser(description="Export current Jobicy jobs to a CSV file.")
    parser.add_argument("--output", default="jobs.csv", help="CSV output path")
    parser.add_argument("--count", type=int, default=50, help="Jobs per page, from 1 through 100; exports all available pages")
    parser.add_argument("--geo", default="")
    parser.add_argument("--industry", default="")
    parser.add_argument("--tag", default="")
    for name in ("level", "type", "employer", "order"):
        parser.add_argument("--" + name, default="newest" if name == "order" else "")
    arguments = parser.parse_args()

    try:
        with JobicyClient() as client:
            jobs = client.get_all_jobs(arguments.count, arguments.geo, arguments.industry, arguments.tag, level=arguments.level, type=arguments.type, employer=arguments.employer, order=arguments.order)
    except (JobicyError, ValueError) as error:
        print(f"Could not export jobs: {error}", file=sys.stderr)
        raise SystemExit(1) from error

    output = Path(arguments.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = ["id", "title", "company", "location", "industries", "job_types", "salary", "published_at", "company_slug", "expiry_date", "level_slugs", "type_slugs", "url"]

    with output.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()

        for job in jobs:
            writer.writerow({
                "id": job.id,
                "title": job.job_title,
                "company": job.company_name,
                "location": job.location,
                "industries": ", ".join(job.industries),
                "job_types": ", ".join(job.job_types),
                "salary": job.salary_display,
                "published_at": job.published_at or "",
                "company_slug": job.company_slug or "",
                "expiry_date": job.expiry_date or "",
                "level_slugs": ", ".join(job.level_slugs),
                "type_slugs": ", ".join(job.type_slugs),
                "url": job.url,
            })

    print(f"Exported {len(jobs)} Jobicy jobs to {output.resolve()}")


if __name__ == "__main__":
    main()

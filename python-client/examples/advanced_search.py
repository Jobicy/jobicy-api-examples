import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from jobicy import JobicyClient, JobicyError

try:
    with JobicyClient() as client:
        jobs = client.get_jobs(count=5, tag="python", level="senior", type="full-time", order="match")
        print(json.dumps([job.to_dict() for job in jobs], indent=2))
        recent = client.get_jobs(count=1)
        if recent and recent[0].company_slug:
            company = client.get_jobs(count=5, employer=recent[0].company_slug, order="title-az")
            print(json.dumps({"employer": recent[0].company_slug, "jobs": [job.to_dict() for job in company]}, indent=2))
        print("Jobs powered by https://jobicy.com/")
except (JobicyError, ValueError) as error:
    print(str(error), file=sys.stderr)
    raise SystemExit(1) from error

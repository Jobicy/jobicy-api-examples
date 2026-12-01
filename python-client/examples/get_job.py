import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from jobicy import JobicyClient, JobicyError

try:
    with JobicyClient() as client:
        recent = [] if len(sys.argv) > 1 else client.get_jobs(count=1)
        identifier = sys.argv[1] if len(sys.argv) > 1 else recent[0].id if recent else None
        if identifier is None:
            raise ValueError("The feed is empty. Pass a stored job ID as the first argument.")
        print(json.dumps(client.get_job(identifier).to_dict(), indent=2))
        print("Jobs powered by https://jobicy.com/")
except JobicyError as error:
    if error.status == 410:
        print("This vacancy is closed.")
    elif error.status == 404:
        print("This vacancy is unknown or unavailable; that does not confirm closure.")
    else:
        print(str(error), file=sys.stderr)
        raise SystemExit(1) from error
except ValueError as error:
    print(str(error), file=sys.stderr)
    raise SystemExit(1) from error

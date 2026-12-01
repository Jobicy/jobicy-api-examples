import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from jobicy import JobicyClient, JobicyError

try:
    with JobicyClient() as client:
        for name in ("locations", "industries", "levels", "types"):
            print(json.dumps({name: client.get_taxonomy(name)}, indent=2))
except (JobicyError, ValueError) as error:
    print(str(error), file=sys.stderr)
    raise SystemExit(1) from error

#!/usr/bin/env bash
set -euo pipefail

endpoint='https://jobicy.com/api/jobs'
case "${1:-feed}" in
  feed)
    curl --fail-with-body --max-time 30 --get "$endpoint" \
      --data-urlencode 'count=5' --data-urlencode 'tag=python' \
      --data-urlencode 'level=senior' --data-urlencode 'type=full-time' --data-urlencode 'order=match'
    ;;
  locations|industries|levels|types)
    curl --fail-with-body --max-time 30 --get "$endpoint" --data-urlencode "get=$1"
    ;;
  employer)
    curl --fail-with-body --max-time 30 --get "$endpoint" --data-urlencode 'count=5' \
      --data-urlencode "employer=${2:?Pass a returned companySlug}" --data-urlencode 'order=title-az'
    ;;
  job)
    curl --fail-with-body --max-time 30 --get "$endpoint" --data-urlencode "jobId=${2:?Pass a job ID}"
    ;;
  status)
    curl --fail-with-body --max-time 30 --get "$endpoint/status" --data-urlencode "ids=${2:?Pass one to 100 comma-separated IDs}"
    ;;
  *) printf '%s\n' 'Usage: bash curl.sh [feed|locations|industries|levels|types|employer SLUG|job ID|status IDS]' >&2; exit 2 ;;
esac
printf '\n'

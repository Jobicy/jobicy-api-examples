from pathlib import Path
import sys
import unittest
from unittest.mock import Mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "python-client"))
from jobicy import JobicyClient, JobicyError

JOB = {"id": 42, "url": "https://jobicy.com/jobs/42", "companySlug": "example-company", "expiryDate": None,
       "jobLevelSlugs": ["senior"], "jobTypeSlugs": ["full-time"], "jobDescription": "<p>Full description</p>"}

def response(body, status=200):
    result = Mock(status_code=status, ok=status == 200, headers={})
    result.json.return_value = body
    return result

class FeatureTests(unittest.TestCase):
    def client(self, *responses):
        session = Mock()
        session.get.side_effect = responses
        return JobicyClient(session=session), session

    def test_filters_remain_fixed_across_empty_pages(self):
        client, session = self.client(response({"jobs": [], "nextCursor": "opaque+/=", "hasMore": True}),
                                     response({"jobs": [JOB], "nextCursor": None, "hasMore": False}))
        filters = dict(level="senior,junior", type="contract,full-time", employer="example-company", order="title-az")
        jobs = client.get_all_jobs(count=100, **filters)
        for call in session.get.call_args_list:
            for key, value in filters.items():
                self.assertEqual(call.kwargs["params"][key], value)
        self.assertEqual(session.get.call_args_list[1].kwargs["params"]["cursor"], "opaque+/=")
        self.assertEqual(jobs[0].company_slug, "example-company")
        self.assertIsNone(jobs[0].expiry_date)
        self.assertEqual(jobs[0].level_slugs, ("senior",))
        self.assertEqual(jobs[0].type_slugs, ("full-time",))

    def test_single_lookup_is_independent_of_feed_filters(self):
        client, session = self.client(response({"success": True, "jobCount": 1, "jobs": [JOB], "nextCursor": None, "hasMore": False}))
        job = client.get_job(" 42 ")
        self.assertEqual(session.get.call_args.kwargs["params"], {"jobId": "42"})
        self.assertEqual(job.description_html, "<p>Full description</p>")
        for identifier in (0, "01", True, 9007199254740992):
            with self.assertRaises(ValueError): client.get_job(identifier)

    def test_single_identity_and_url_are_validated(self):
        for job in ({**JOB, "id": 43}, {**JOB, "url": "https://example.org/jobs/42"}):
            client, _ = self.client(response({"success": True, "jobCount": 1, "jobs": [job], "nextCursor": None, "hasMore": False}))
            with self.assertRaises(JobicyError): client.get_job(42)

    def test_domain_errors_remain_distinct(self):
        for status in (400, 404, 410):
            client, _ = self.client(response({"success": False, "error": "Domain error"}, status))
            with self.assertRaises(JobicyError) as caught: client.get_job(42)
            self.assertEqual(caught.exception.status, status)

    def test_taxonomy_preserves_fields_and_rejects_malformed_entries(self):
        entries = [{"typeID": 1, "typeSlug": "full-time", "typeName": "Full Time"}]
        client, session = self.client(response({"types": entries}), response({"types": [{}]}))
        self.assertEqual(client.get_taxonomy("types"), entries)
        self.assertEqual(session.get.call_args.kwargs["params"], {"get": "types"})
        with self.assertRaises(JobicyError): client.get_taxonomy("types")
        with self.assertRaises(ValueError): client.get_taxonomy("invalid")

if __name__ == "__main__": unittest.main()

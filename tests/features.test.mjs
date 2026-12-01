import assert from "node:assert/strict";
import { test } from "node:test";
import { JobicyClient, JobicyError } from "../node-client/src/index.js";

const job = { id: 42, url: "https://jobicy.com/jobs/42", companySlug: "example-company", expiryDate: null, jobLevelSlugs: ["senior"], jobTypeSlugs: ["full-time"], jobDescription: "<p>Full description</p>" };
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

test("New filters and ordering survive empty continuation pages", async (t) => {
  const urls = [];
  t.mock.method(globalThis, "fetch", async url => {
    urls.push(new URL(url));
    return json({ jobs: urls.length === 1 ? [] : [job], nextCursor: urls.length === 1 ? "opaque+/=" : null, hasMore: urls.length === 1 });
  });
  const filters = { count: 100, level: "junior,senior", type: "contract,full-time", employer: "example-company", tag: "python", order: "match" };
  assert.deepEqual(await new JobicyClient().getAllJobs(filters), [job]);
  for (const url of urls) for (const [key, value] of Object.entries(filters)) assert.equal(url.searchParams.get(key), String(value));
  assert.equal(urls[1].searchParams.get("cursor"), "opaque+/=");
});

test("Single lookup sends only jobId and retains complete fields", async (t) => {
  t.mock.method(globalThis, "fetch", async url => {
    assert.deepEqual([...url.searchParams], [["jobId", "42"]]);
    return json({ success: true, jobCount: 1, jobs: [job], nextCursor: null, hasMore: false });
  });
  assert.deepEqual(await new JobicyClient().getJob(" 42 "), job);
});

test("Single lookup validates identity, shape and canonical URL", async (t) => {
  const client = new JobicyClient();
  let body;
  t.mock.method(globalThis, "fetch", async () => json(body));
  for (const jobs of [[{ ...job, id: 43 }], [{ ...job, url: "https://example.org/jobs/42" }], [], { 0: job, length: 1 }]) {
    body = { success: true, jobCount: 1, jobs, nextCursor: null, hasMore: false };
    await assert.rejects(client.getJob(42), JobicyError);
  }
  for (const id of [0, "01", true, 9007199254740992]) await assert.rejects(client.getJob(id), RangeError);
});

test("Validation, unknown and closed responses retain distinct HTTP statuses", async (t) => {
  let status = 400;
  t.mock.method(globalThis, "fetch", async () => json({ success: false, error: "Domain error" }, status));
  const client = new JobicyClient();
  await assert.rejects(client.getJobs({ type: "full-time,volunteer" }), error => error.status === 400);
  for (status of [404, 410]) await assert.rejects(client.getJob(42), error => error.status === status);
});

test("Taxonomies preserve dictionary fields and reject malformed payloads", async (t) => {
  let body = { levels: [{ levelID: 1, levelSlug: "senior", levelName: "Senior" }] };
  t.mock.method(globalThis, "fetch", async url => { assert.equal(url.searchParams.get("get"), "levels"); return json(body); });
  const client = new JobicyClient();
  assert.deepEqual(await client.getTaxonomy("levels"), body.levels);
  body = { levels: [{ levelID: 1 }] };
  await assert.rejects(client.getTaxonomy("levels"), JobicyError);
  await assert.rejects(client.getTaxonomy("toString"), RangeError);
});

for (const bot of ["telegram-bot", "discord-bot", "slack-bot"]) {
  test(`${bot} retains new filters and relevance keywords through pagination`, async (t) => {
    const { fetchJobs } = await import(`../${bot}/src/jobicy.js`);
    const urls = [];
    t.mock.method(globalThis, "fetch", async url => {
      urls.push(new URL(url));
      return json({ jobs: [], nextCursor: urls.length === 1 ? "next+/=" : null, hasMore: urls.length === 1 });
    });
    const filters = { level: "senior", type: "full-time", employer: "example-company", order: "match" };
    await fetchJobs({ ...filters, keywords: "python,backend", count: 500, project: bot });
    assert.equal(urls.length, 2);
    for (const url of urls) {
      assert.equal(url.searchParams.get("count"), "100");
      assert.equal(url.searchParams.get("tag"), "python,backend");
      for (const [key, value] of Object.entries(filters)) assert.equal(url.searchParams.get(key), value);
    }
  });
}

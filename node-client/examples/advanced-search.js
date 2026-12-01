import { JobicyClient } from "../src/index.js";

try {
  const client = new JobicyClient();
  const jobs = await client.getJobs({ count: 5, tag: "python", level: "senior", type: "full-time", order: "match" });
  console.log(JSON.stringify(jobs.map(({ id, jobTitle, companySlug, expiryDate, jobLevelSlugs, jobTypeSlugs, url }) => ({ id, jobTitle, companySlug, expiryDate, jobLevelSlugs, jobTypeSlugs, url })), null, 2));
  const [recent] = await client.getJobs({ count: 1 });
  if (recent?.companySlug) {
    const companyJobs = await client.getJobs({ count: 5, employer: recent.companySlug, order: "title-az" });
    console.log(JSON.stringify({ employer: recent.companySlug, jobs: companyJobs }, null, 2));
  }
  console.log("Jobs powered by https://jobicy.com/");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

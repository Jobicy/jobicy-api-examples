import { JobicyClient } from "../src/index.js";

try {
  const client = new JobicyClient();
  const id = process.argv[2] || (await client.getJobs({ count: 1 }))[0]?.id;
  if (!id) throw new Error("The feed is empty. Pass a stored job ID as the first argument.");
  console.log(JSON.stringify(await client.getJob(id), null, 2));
  console.log("Jobs powered by https://jobicy.com/");
} catch (error) {
  if (error.status === 410) console.log("This vacancy is closed.");
  else if (error.status === 404) console.log("This vacancy is unknown or unavailable; that does not confirm closure.");
  else { console.error(error.message); process.exitCode = 1; }
}

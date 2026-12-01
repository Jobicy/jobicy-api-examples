import { fileURLToPath } from "node:url";
import path from "node:path";
import { fetchJobs } from "./jobicy.js";
import { SeenJobStore } from "./storage.js";
import { sendDiscordJob } from "./discord.js";

try {
  process.loadEnvFile();
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

const webhookUrl = (process.env.DISCORD_WEBHOOK_URL || "").trim();

if (!webhookUrl) {
  console.error("Set DISCORD_WEBHOOK_URL in .env before starting the integration.");
  process.exit(1);
}

const rawInterval = Number.parseInt(process.env.CHECK_INTERVAL_SECONDS || "3600", 10);
const intervalSeconds = Math.max(3600, Number.isFinite(rawInterval) ? rawInterval : 3600);
const directory = path.dirname(fileURLToPath(import.meta.url));
const store = new SeenJobStore(path.join(directory, "..", "data", "seen-jobs.json"));
let timer;
let stopping = false;

async function checkJobs() {
  const jobs = await fetchJobs({
    geo: process.env.JOBICY_GEO || "",
    industry: process.env.JOBICY_INDUSTRY || "",
    level: process.env.JOBICY_LEVEL || "",
    type: process.env.JOBICY_TYPE || "",
    employer: process.env.JOBICY_EMPLOYER || "",
    order: process.env.JOBICY_ORDER || "newest",
    keywords: process.env.JOBICY_KEYWORDS || "",
    project: "discord-bot"
  });

  await store.retain(jobs);

  if (!store.initialized) {
    await store.baseline(jobs);
    console.log(`Initialized baseline with ${jobs.length} existing jobs; only new jobs will be published.`);
    return;
  }

  const unseen = jobs.filter((job) => !store.has(job.id)).reverse();

  for (const job of unseen) {
    await sendDiscordJob(webhookUrl, job);
    await store.remember(job.id);
    console.log(`Published job ${job.id}: ${job.jobTitle || "Untitled"}`);
  }

  if (!unseen.length) console.log(`Checked ${jobs.length} jobs; nothing new.`);
}

async function run() {
  if (stopping) return;

  let delaySeconds = intervalSeconds;

  try {
    await checkJobs();
  } catch (error) {
    console.error(error.message);
    if (error.status === 429) delaySeconds = Math.max(intervalSeconds, error.retryAfterSeconds || 3600);
  }

  if (!stopping) timer = setTimeout(run, delaySeconds * 1000);
}

function stop() {
  stopping = true;
  clearTimeout(timer);
}

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
await store.load();
console.log(`Jobicy Discord integration started; checking every ${intervalSeconds} seconds.`);
await run();

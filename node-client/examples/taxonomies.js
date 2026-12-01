import { JobicyClient } from "../src/index.js";

try {
  const client = new JobicyClient();
  for (const name of ["locations", "industries", "levels", "types"]) {
    console.log(JSON.stringify({ [name]: await client.getTaxonomy(name) }, null, 2));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

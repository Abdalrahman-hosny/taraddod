#!/usr/bin/env node
// Deletes the local SQLite database. The next server start re-creates and re-seeds it.
import { rm } from "node:fs/promises";
import path from "node:path";

const dir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
const file = process.env.DB_FILE ?? path.join(dir, "taraddod.db");

for (const target of [file, `${file}-wal`, `${file}-shm`]) {
  await rm(target, { force: true });
  console.log(`removed ${target}`);
}
console.log("Done. Start the app and the demo data is seeded again.");

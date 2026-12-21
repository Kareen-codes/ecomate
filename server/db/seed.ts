import "server-only";
import { config as loadEnv } from "dotenv";
import { createDb } from "@/server/db";
import { seedDatabase } from "@/server/db/seed/seedDatabase";

loadEnv({ path: ".env.local" });
loadEnv({ path: ".env" });

async function main(): Promise<void> {
  const { db, close } = createDb();

  try {
    await seedDatabase(db);
    console.log("EcoMate seed completed.");
  } finally {
    await close();
  }
}

void main().catch(() => {
  console.error("EcoMate seed failed. Check DATABASE_URL and migration status.");
  process.exitCode = 1;
});
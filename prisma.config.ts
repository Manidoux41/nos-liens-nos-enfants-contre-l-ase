import { config } from "dotenv";
import { defineConfig } from "prisma/config";
import { resolveDatabaseUrl } from "./lib/database-url";

config({ path: ".env.local" });

const databaseUrl = resolveDatabaseUrl(process.env, "migration");

if (!databaseUrl) {
  throw new Error(
    "Aucune URL PostgreSQL trouvée. Vérifie DATABASE_URL, POSTGRES_URL ou PRISMA_DATABASE_URL."
  );
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: databaseUrl,
  },
});

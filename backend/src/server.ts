import { env } from "./config/env";
import { sequelize } from "./config/database";
import "./models";
import { app } from "./app";
import { seedDatabase } from "./services/seed";
import { runAppMigrations } from "./services/migrations";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const connectDatabase = async () => {
  const attempts = 20;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await sequelize.authenticate();
      await sequelize.sync();
      await runAppMigrations();
      await seedDatabase();
      return;
    } catch (error) {
      if (attempt === attempts) throw error;
      console.log(`Database is not ready yet. Retrying ${attempt}/${attempts}...`);
      await wait(3000);
    }
  }
};

const start = async () => {
  await connectDatabase();
  app.listen(env.port, () => {
    console.log(`English Learning API is running on port ${env.port}`);
  });
};

start().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});

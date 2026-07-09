import dotenv from "dotenv";

dotenv.config();

const numberFromEnv = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: numberFromEnv(process.env.PORT, 5000),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
  jwtSecret: process.env.JWT_SECRET ?? "dev_secret_change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  db: {
    host: process.env.DB_HOST ?? "localhost",
    port: numberFromEnv(process.env.DB_PORT, 3307),
    name: process.env.DB_NAME ?? "english_learning_app",
    user: process.env.DB_USER ?? "english_user",
    password: process.env.DB_PASSWORD ?? "english_password"
  },
  ollama: {
    host: process.env.OLLAMA_HOST ?? "http://localhost:11434",
    model: process.env.OLLAMA_MODEL ?? "llama3.2"
  },
  redis: {
    host: process.env.REDIS_HOST ?? "127.0.0.1",
    port: numberFromEnv(process.env.REDIS_PORT, 6379)
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY ?? ""
  }
};

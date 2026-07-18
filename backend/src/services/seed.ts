import { User } from "../models";
import { hashPassword } from "../utils/password";
import { getYesterdayDateString } from "./streak";

export const seedDatabase = async () => {
  // 1. Create or Find Default User
  const [demoUser] = await User.findOrCreate({
    where: { email: "demo@example.com" },
    defaults: {
      fullName: "Learner",
      email: "demo@example.com",
      passwordHash: await hashPassword("demo123"),
      role: "user",
      streakCount: 0,
      lastActiveDate: getYesterdayDateString()
    }
  });

  await demoUser.reload();

  console.log("Database seeded successfully (only single default user account, no sample decks or exams).");
};



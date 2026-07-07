import { Exercise, GrammarLesson, User, UserVocabularyProgress, Vocabulary, VocabularySet } from "../models";
import { hashPassword } from "../utils/password";
import { Op } from "sequelize";

export const seedDatabase = async () => {
  const [admin] = await User.findOrCreate({
    where: { email: "admin@example.com" },
    defaults: {
      fullName: "Admin",
      email: "admin@example.com",
      passwordHash: await hashPassword("admin123"),
      role: "admin"
    }
  });

  const [demoUser] = await User.findOrCreate({
    where: { email: "demo@example.com" },
    defaults: {
      fullName: "Demo Learner",
      email: "demo@example.com",
      passwordHash: await hashPassword("demo123"),
      role: "user"
    }
  });

  await admin.reload();

  const dailySetDefaults = {
    userId: demoUser.get("id"),
    title: "Từ vựng giao tiếp hằng ngày",
    description: "Những từ cốt lõi cho giao tiếp tiếng Anh mỗi ngày.",
    topic: "Tiếng Anh hằng ngày",
    level: "A1-A2",
    isPublic: true
  };
  const [dailySet] = await VocabularySet.findOrCreate({
    where: {
      userId: demoUser.get("id"),
      title: { [Op.in]: ["Daily English Essentials", dailySetDefaults.title] }
    },
    defaults: dailySetDefaults
  });
  await dailySet.update(dailySetDefaults);

  const vocabularyItems = [
    {
      word: "improve",
      meaning: "cải thiện",
      phonetic: "/im'pru:v/",
      partOfSpeech: "động từ",
      example: "I want to improve my English speaking skills.",
      exampleMeaning: "Tôi muốn cải thiện kỹ năng nói tiếng Anh.",
      topic: "Tiếng Anh hằng ngày",
      level: "A2"
    },
    {
      word: "practice",
      meaning: "luyện tập",
      phonetic: "/'prak.tis/",
      partOfSpeech: "động từ",
      example: "You should practice speaking English.",
      exampleMeaning: "Bạn nên luyện nói tiếng Anh.",
      topic: "Động từ cơ bản",
      level: "A1"
    },
    {
      word: "confident",
      meaning: "tự tin",
      phonetic: "/'kan.fi.dent/",
      partOfSpeech: "tính từ",
      example: "She feels confident during meetings.",
      exampleMeaning: "Cô ấy cảm thấy tự tin trong các cuộc họp.",
      topic: "Công việc",
      level: "B1"
    },
    {
      word: "schedule",
      meaning: "lịch trình",
      phonetic: "/'skedʒ.u:l/",
      partOfSpeech: "danh từ",
      example: "My schedule is full today.",
      exampleMeaning: "Lịch trình của tôi kín hôm nay.",
      topic: "Công việc",
      level: "A2"
    },
    {
      word: "journey",
      meaning: "hành trình",
      phonetic: "/'dʒɜːr.ni/",
      partOfSpeech: "danh từ",
      example: "Learning a language is a long journey.",
      exampleMeaning: "Học một ngôn ngữ là một hành trình dài.",
      topic: "Động lực học tập",
      level: "A2"
    }
  ];

  const seededVocabulary = [];
  for (const item of vocabularyItems) {
    const [vocabulary] = await Vocabulary.findOrCreate({
      where: { setId: dailySet.get("id"), word: item.word },
      defaults: { ...item, setId: dailySet.get("id") }
    });
    await vocabulary.update({ ...item, setId: dailySet.get("id") });
    seededVocabulary.push(vocabulary);
    await UserVocabularyProgress.findOrCreate({
      where: { userId: demoUser.get("id"), vocabularyId: vocabulary.get("id") },
      defaults: { userId: demoUser.get("id"), vocabularyId: vocabulary.get("id"), status: "new" }
    });
  }

  const presentSimpleDefaults = {
    title: "Thì hiện tại đơn",
    description: "Dùng thì hiện tại đơn cho thói quen, sự thật hiển nhiên và hành động lặp lại.",
    formula: "Chủ ngữ + động từ nguyên mẫu/s/es + tân ngữ",
    usageNote: "Thêm s/es khi chủ ngữ là he, she hoặc it.",
    examples: ["I learn English every day.", "She works in an office.", "Water boils at 100 degrees Celsius."],
    level: "A1"
  };
  const [presentSimple] = await GrammarLesson.findOrCreate({
    where: { title: { [Op.in]: ["Present Simple", presentSimpleDefaults.title] } },
    defaults: presentSimpleDefaults
  });
  await presentSimple.update(presentSimpleDefaults);

  const pastSimpleDefaults = {
    title: "Thì quá khứ đơn",
    description: "Dùng thì quá khứ đơn cho hành động đã hoàn thành trong quá khứ.",
    formula: "Chủ ngữ + V2/ed + tân ngữ",
    usageNote: "Dùng did not + động từ nguyên mẫu cho câu phủ định.",
    examples: ["I practiced yesterday.", "They visited Da Nang last month.", "She did not watch the lesson."],
    level: "A2"
  };
  const [pastSimple] = await GrammarLesson.findOrCreate({
    where: { title: { [Op.in]: ["Past Simple", pastSimpleDefaults.title] } },
    defaults: pastSimpleDefaults
  });
  await pastSimple.update(pastSimpleDefaults);

  const exerciseItems = [
    {
      grammarLessonId: presentSimple.get("id"),
      question: "She ___ English every day.",
      legacyQuestion: "She ___ English every day.",
      type: "multiple_choice",
      options: ["learn", "learns", "learning", "learned"],
      correctAnswer: "learns",
      explanation: "Chủ ngữ 'She' dùng động từ thêm s/es trong thì hiện tại đơn.",
      level: "A1"
    },
    {
      grammarLessonId: pastSimple.get("id"),
      question: "They ___ the lesson yesterday.",
      legacyQuestion: "They ___ the lesson yesterday.",
      type: "multiple_choice",
      options: ["finish", "finished", "finishes", "finishing"],
      correctAnswer: "finished",
      explanation: "Yesterday là dấu hiệu của thì quá khứ đơn, nên dùng dạng -ed.",
      level: "A2"
    },
    {
      vocabularyId: seededVocabulary[1]?.get("id"),
      question: "Chọn nghĩa tiếng Việt của từ 'practice'.",
      legacyQuestion: "Choose the Vietnamese meaning of 'practice'.",
      type: "multiple_choice",
      options: ["luyện tập", "lịch trình", "tự tin", "hành trình"],
      correctAnswer: "luyện tập",
      explanation: "'Practice' nghĩa là thực hiện một hoạt động lặp lại để tiến bộ.",
      level: "A1"
    }
  ];

  for (const item of exerciseItems) {
    const { legacyQuestion, ...exerciseData } = item;
    const [exercise] = await Exercise.findOrCreate({
      where: { question: { [Op.in]: [item.question, legacyQuestion] } },
      defaults: exerciseData
    });
    await exercise.update(exerciseData);
  }
};

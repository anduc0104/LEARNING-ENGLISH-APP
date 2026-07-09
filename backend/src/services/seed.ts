import { User, Deck, LearningCard, LearningProgress, Exam, ExamAttempt } from "../models";
import { hashPassword } from "../utils/password";
import { Op } from "sequelize";
import { getYesterdayDateString } from "./streak";

export const seedDatabase = async () => {
  // 1. Create or Find Admin
  const [admin] = await User.findOrCreate({
    where: { email: "admin@example.com" },
    defaults: {
      fullName: "Admin",
      email: "admin@example.com",
      passwordHash: await hashPassword("admin123"),
      role: "admin"
    }
  });

  // 2. Create or Find Demo User
  const [demoUser] = await User.findOrCreate({
    where: { email: "demo@example.com" },
    defaults: {
      fullName: "Demo Learner",
      email: "demo@example.com",
      passwordHash: await hashPassword("demo123"),
      role: "user",
      streakCount: 3,
      lastActiveDate: getYesterdayDateString()
    }
  });

  await admin.reload();
  await demoUser.reload();

  // 3. Create Decks
  const deck1Defaults = {
    userId: demoUser.get("id"),
    title: "Tiếng Anh Giao Tiếp & Từ Vựng Cốt Lõi",
    description: "Tập hợp các thẻ học từ vựng, phát âm, hội thoại giao tiếp hằng ngày.",
    topic: "Giao tiếp hàng ngày",
    level: "A1-A2",
    isPublic: true
  };

  const [deck1] = await Deck.findOrCreate({
    where: {
      userId: demoUser.get("id"),
      title: { [Op.in]: ["Daily English Essentials", deck1Defaults.title] }
    },
    defaults: deck1Defaults
  });
  await deck1.update(deck1Defaults);

  const deck2Defaults = {
    userId: demoUser.get("id"),
    title: "Ngữ Pháp & Bài Tập Thực Hành",
    description: "Bộ thẻ bao gồm các bài học ngữ pháp, trắc nghiệm, điền từ và dịch thuật.",
    topic: "Ngữ pháp căn bản",
    level: "A2-B1",
    isPublic: true
  };

  const [deck2] = await Deck.findOrCreate({
    where: {
      userId: demoUser.get("id"),
      title: deck2Defaults.title
    },
    defaults: deck2Defaults
  });
  await deck2.update(deck2Defaults);

  // 4. Cards to seed
  const deck1Cards = [
    {
      cardType: "vocabulary",
      frontContent: { word: "improve", phonetic: "/im'pru:v/" },
      backContent: { meaning: "cải thiện", partOfSpeech: "động từ", example: "I want to improve my English speaking skills.", exampleMeaning: "Tôi muốn cải thiện kỹ năng nói tiếng Anh." },
      difficulty: 0
    },
    {
      cardType: "vocabulary",
      frontContent: { word: "confident", phonetic: "/'kan.fi.dent/" },
      backContent: { meaning: "tự tin", partOfSpeech: "tính từ", example: "She feels confident during meetings.", exampleMeaning: "Cô ấy cảm thấy tự tin trong các cuộc họp." },
      difficulty: 0
    },
    {
      cardType: "vocabulary",
      frontContent: { word: "schedule", phonetic: "/'skedʒ.u:l/" },
      backContent: { meaning: "lịch trình", partOfSpeech: "danh từ", example: "My schedule is full today.", exampleMeaning: "Lịch trình của tôi kín hôm nay." },
      difficulty: 0
    },
    {
      cardType: "pronunciation",
      frontContent: { text: "schedule", phonetic: "/'skedʒ.u:l/", instruction: "Nghe phát âm chuẩn và thực hành đọc theo." },
      backContent: { meaning: "lịch trình", tip: "Hãy chú ý phát âm âm đầu /sk/ và âm cuối /dʒ.u:l/." },
      difficulty: 0
    },
    {
      cardType: "speaking",
      frontContent: { text: "Confidence is key to learning a language.", instruction: "Bấm nút Microphone và đọc to câu trên." },
      backContent: { translation: "Tự tin là chìa khóa để học một ngôn ngữ.", targetText: "Confidence is key to learning a language." },
      difficulty: 0
    },
    {
      cardType: "sentence",
      frontContent: { sentence: "They find London's weather cold." },
      backContent: { explanation: "Họ cảm thấy thời tiết của Luân Đôn lạnh. Cấu trúc: Find + O + Adj (Nhận thấy ai/cái gì thế nào)." },
      difficulty: 0
    },
    {
      cardType: "image",
      frontContent: { imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop", instruction: "Đoán từ tiếng Anh cho hình ảnh này (Gợi ý: b_ _ _ _)" },
      backContent: { correctAnswer: "beach", meaning: "bãi biển", explanation: "Hình ảnh thể hiện một bãi biển đầy nắng và cát (beach)." },
      difficulty: 0,
      imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop"
    }
  ];

  const deck2Cards = [
    {
      cardType: "grammar",
      frontContent: { topic: "Thì hiện tại đơn (Present Simple)", formula: "S + V(s/es)", explanation: "Dùng để diễn tả thói quen, chân lý hoặc sự thật hiển nhiên." },
      backContent: { examples: ["I learn English every day.", "She works in an office."], usageNote: "Thêm s/es đối với ngôi thứ 3 số ít (He/She/It)." },
      difficulty: 0
    },
    {
      cardType: "grammar",
      frontContent: { topic: "Thì quá khứ đơn (Past Simple)", formula: "S + V-ed/V2", explanation: "Dùng cho hành động đã kết thúc hoàn toàn trong quá khứ." },
      backContent: { examples: ["They visited Da Nang last month.", "I practiced speaking yesterday."], usageNote: "Dùng trợ động từ 'did' trong câu hỏi hoặc phủ định (did not + V-nguyên thể)." },
      difficulty: 0
    },
    {
      cardType: "fill_blank",
      frontContent: { sentence: "She ____ going home right now.", options: ["is", "are", "am", "be"] },
      backContent: { correctAnswer: "is", explanation: "Với chủ ngữ là 'She' ở thì hiện tại tiếp diễn, ta điền động từ to be 'is'." },
      difficulty: 0
    },
    {
      cardType: "multiple_choice",
      frontContent: { question: "What is the opposite of 'confident'?", options: ["shy", "bold", "brave", "secure"] },
      backContent: { correctAnswer: "shy", explanation: "Trái nghĩa với 'confident' (tự tin) là 'shy' (rụt rè, e thẹn)." },
      difficulty: 0
    },
    {
      cardType: "translation",
      frontContent: { sentence: "Tôi muốn cải thiện kỹ năng giao tiếp tiếng Anh của mình.", instruction: "Dịch câu trên sang tiếng Anh." },
      backContent: { correctAnswer: "I want to improve my English communication skills.", alternatives: ["I want to make my English communication skills better."], explanation: "Cấu trúc: want + to V, improve (cải thiện), communication skills (kỹ năng giao tiếp)." },
      difficulty: 0
    },
    {
      cardType: "listening",
      frontContent: { instruction: "Nghe và điền từ còn thiếu vào chỗ trống: 'Learning a language is a long _______.'", textToSpeak: "journey" },
      backContent: { correctAnswer: "journey", transcript: "Learning a language is a long journey.", meaning: "Học một ngôn ngữ là một hành trình dài." },
      difficulty: 0
    }
  ];

  // Clear existing cards first to avoid duplicate seeds during forced sync
  await LearningCard.destroy({ where: {} });

  // Seed Deck 1 Cards
  for (const item of deck1Cards) {
    const card = await LearningCard.create({
      ...item,
      deckId: deck1.get("id")
    });

    // Create learning progress for demo user
    await LearningProgress.findOrCreate({
      where: { userId: demoUser.get("id"), cardId: card.get("id") },
      defaults: {
        userId: demoUser.get("id"),
        cardId: card.get("id"),
        status: "new",
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0
      }
    });
  }

  // Seed Deck 2 Cards
  for (const item of deck2Cards) {
    const card = await LearningCard.create({
      ...item,
      deckId: deck2.get("id")
    });

    // Create learning progress for demo user
    await LearningProgress.findOrCreate({
      where: { userId: demoUser.get("id"), cardId: card.get("id") },
      defaults: {
        userId: demoUser.get("id"),
        cardId: card.get("id"),
        status: "new",
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0
      }
    });
  }

  // Clear and Seed Practice Exams
  await ExamAttempt.destroy({ where: {} });
  await Exam.destroy({ where: {} });

  const sampleExams = [
    {
      title: "Đề Khảo Sát Tiếng Anh Căn Bản (Basic Evaluation)",
      timeLimit: 300, // 5 minutes
      questions: [
        {
          id: 1,
          type: "multiple_choice",
          question: "What is the opposite of 'confident'?",
          options: ["shy", "bold", "brave", "secure"],
          correctAnswer: "shy",
          explanation: "Trái nghĩa với 'confident' (tự tin) là 'shy' (rụt rè, e thẹn)."
        },
        {
          id: 2,
          type: "fill_blank",
          question: "Learning a language is a long _____",
          correctAnswer: "journey",
          explanation: "Đáp án đúng là 'journey'. Câu thành ngữ quen thuộc: 'Học một ngôn ngữ là một hành trình dài (journey)'."
        },
        {
          id: 3,
          type: "essay",
          question: "Dịch câu sau sang tiếng Anh: 'Tôi muốn cải thiện tiếng Anh của mình.'",
          correctAnswer: "I want to improve my English",
          explanation: "Cấu trúc: want + to V, improve (cải thiện), English (tiếng Anh)."
        }
      ]
    },
    {
      title: "Bài Kiểm Tra Ngữ Pháp Tổng Hợp (Grammar Mastery)",
      timeLimit: 600, // 10 minutes
      questions: [
        {
          id: 1,
          type: "multiple_choice",
          question: "She _____ going home right now.",
          options: ["is", "are", "am", "be"],
          correctAnswer: "is",
          explanation: "Chủ ngữ số ít 'She' đi với động từ to be 'is' ở thì hiện tại tiếp diễn."
        },
        {
          id: 2,
          type: "fill_blank",
          question: "They _____ Da Nang last month.",
          correctAnswer: "visited",
          explanation: "Trạng ngữ chỉ thời gian quá khứ 'last month' nên động từ chia ở quá khứ đơn (visited)."
        },
        {
          id: 3,
          type: "essay",
          question: "Dịch câu sau sang tiếng Việt: 'She works in an office.'",
          correctAnswer: "Cô ấy làm việc trong một văn phòng",
          explanation: "Thì hiện tại đơn diễn tả công việc nghề nghiệp ổn định: Cô ấy làm việc ở văn phòng."
        }
      ]
    }
  ];

  for (const examData of sampleExams) {
    await Exam.create(examData);
  }

  console.log("Database seeded successfully with new spaced repetition cards and sample exams.");
};

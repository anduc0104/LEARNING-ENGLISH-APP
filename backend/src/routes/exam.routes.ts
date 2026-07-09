import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { Exam, ExamAttempt } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import crypto from "crypto";
import { env } from "../config/env";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getCache, setCache } from "../services/redis";
import { generateExamFromText, evaluateExamAttempt, generateOverallFeedback, explainSingleQuestion, streamExplanation, ensureModelExists } from "../services/ai";
import { HttpError } from "../utils/httpError";
import mammoth from "mammoth";
import { z } from "zod";
import { updateUserStreak } from "../services/streak";

export const examRouter = Router();

examRouter.use(requireAuth);

// Diagnostic route to test AI provider and credentials
examRouter.get(
  "/diagnostic/test-ai",
  asyncHandler(async (req, res) => {
    const geminiKey = env.gemini.apiKey;
    const hasGeminiKey = !!geminiKey;
    let geminiStatus = "not_configured";
    let geminiLatency = 0;
    let geminiError = "";

    if (hasGeminiKey) {
      const start = Date.now();
      try {
        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const testPrompt = "Test connection. Reply with only 'ok'.";
        const result = await model.generateContent(testPrompt);
        const response = await result.response;
        const responseText = response.text().trim();
        geminiStatus = responseText.toLowerCase().includes("ok") ? "connected" : `unexpected_response: ${responseText}`;
        geminiLatency = Date.now() - start;
      } catch (err: any) {
        geminiStatus = "failed";
        geminiError = err.message || String(err);
      }
    }

    // Also check local Ollama availability
    let ollamaStatus = "unknown";
    let ollamaLatency = 0;
    let ollamaError = "";
    const startOllama = Date.now();
    try {
      await ensureModelExists();
      ollamaStatus = "connected";
      ollamaLatency = Date.now() - startOllama;
    } catch (err: any) {
      ollamaStatus = "failed";
      ollamaError = err.message || String(err);
    }

    res.json({
      timestamp: new Date().toISOString(),
      activeProvider: hasGeminiKey && geminiStatus === "connected" ? "Gemini Cloud" : "Local Ollama",
      gemini: {
        configured: hasGeminiKey,
        apiKeyLength: geminiKey ? geminiKey.length : 0,
        status: geminiStatus,
        latencyMs: geminiLatency,
        errorMessage: geminiError || null
      },
      ollama: {
        host: env.ollama.host,
        model: env.ollama.model,
        status: ollamaStatus,
        latencyMs: ollamaLatency,
        errorMessage: ollamaError || null
      }
    });
  })
);

// 1. Get all available exams
examRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const exams = await Exam.findAll({
      order: [["createdAt", "DESC"]]
    });
    res.json({ data: exams });
  })
);

// 2. Get all exam attempts for the logged-in user
examRouter.get(
  "/attempts",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const attempts = await ExamAttempt.findAll({
      where: { userId: user.get("id") },
      include: [{ model: Exam, as: "exam" }],
      order: [["createdAt", "DESC"]]
    });
    res.json({ data: attempts });
  })
);

// 3. Get details of a specific exam attempt
examRouter.get(
  "/attempts/:id",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const attempt = await ExamAttempt.findOne({
      where: { id: Number(req.params.id), userId: user.get("id") },
      include: [{ model: Exam, as: "exam" }]
    });

    if (!attempt) {
      throw new HttpError(404, "Không tìm thấy kết quả bài thi này.");
    }

    res.json({ data: attempt });
  })
);

// 4. Get a specific exam with its questions
examRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const exam = await Exam.findByPk(Number(req.params.id));
    if (!exam) {
      throw new HttpError(404, "Không tìm thấy đề thi này.");
    }
    res.json({ data: exam });
  })
);

// 5. Import/Create a new exam (Text, JSON, or Word Docx)
examRouter.post(
  "/import",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const schema = z.object({
      title: z.string().optional(),
      timeLimit: z.number().optional().default(1200), // default 20 minutes
      text: z.string().optional(),
      fileData: z.string().optional(), // base64 encoded file content
      fileType: z.string().optional() // 'docx' or 'json'
    });

    const { title, timeLimit, text, fileData, fileType } = schema.parse(req.body);

    let rawContent = text || "";

    // Handle file parsing if fileData is present
    if (fileData) {
      const buffer = Buffer.from(fileData, "base64");
      if (fileType === "docx") {
        try {
          const result = await mammoth.extractRawText({ buffer });
          rawContent = result.value;
        } catch (err: any) {
          throw new HttpError(400, `Không thể đọc file Word: ${err.message}`);
        }
      } else if (fileType === "json") {
        const fileText = buffer.toString("utf-8");
        try {
          const parsed = JSON.parse(fileText);
          if (parsed.title && Array.isArray(parsed.questions)) {
            // Direct import of pre-formatted exam JSON
            const exam = await Exam.create({
              title: parsed.title || title || "Đề thi nhập từ JSON",
              timeLimit: parsed.timeLimit || timeLimit || 1200,
              questions: parsed.questions
            });
            return res.status(201).json({ data: exam });
          }
          // If it is JSON but not matching, just use it as raw content text
          rawContent = fileText;
        } catch (err: any) {
          throw new HttpError(400, `Không thể giải mã JSON: ${err.message}`);
        }
      } else {
        // Plain text
        rawContent = buffer.toString("utf-8");
      }
    }

    if (!rawContent.trim()) {
      throw new HttpError(400, "Vui lòng cung cấp nội dung bài tập, đoạn văn hoặc chọn file.");
    }

    try {
      // Call Ollama to generate structured questions from content
      const generated = await generateExamFromText(rawContent, title);

      const exam = await Exam.create({
        title: generated.title || title || "Đề luyện thi bằng AI",
        timeLimit: generated.timeLimit || timeLimit || 1200,
        questions: generated.questions
      });

      res.status(201).json({ data: exam });
    } catch (err: any) {
      console.error("[Ollama Exam Gen Error]:", err);
      throw new HttpError(500, `Lỗi tạo đề thi bằng AI: ${err.message}`);
    }
  })
);

// 6. Submit answers to an exam (Instant Programmatic Grading)
examRouter.post(
  "/:id/submit",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const examId = Number(req.params.id);
    const exam = await Exam.findByPk(examId);

    if (!exam) {
      throw new HttpError(404, "Không tìm thấy đề thi này.");
    }

    const schema = z.object({
      answers: z.record(z.string().nullable().optional()), // key: questionId, value: userAnswer
      timeSpent: z.number().optional().default(0) // time spent in seconds
    });

    const { answers, timeSpent } = schema.parse(req.body);
    const questions = exam.get("questions") as any[];

    // 1. Programmatically grade all questions instantly
    let correctCount = 0;
    const feedbackDetails = questions.map((q) => {
      const uAns = (answers[String(q.id)] || "").trim().toLowerCase();
      const correctAns = (q.correctAnswer || "").trim().toLowerCase();

      // Check correctness
      const correct = uAns === correctAns;
      if (correct) {
        correctCount += 1;
      }

      return {
        id: Number(q.id),
        correct,
        note: "" // Will be populated on-demand if they request AI explanation
      };
    });

    const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

    // 2. Save attempt to database with pending feedback
    const initialFeedback = {
      strengths: "",
      weaknesses: "",
      improvementTips: "",
      overallGenerated: false,
      questionExplanations: {}, // key: questionId, value: AI explanation note
      feedbackDetails
    };

    const attempt = await ExamAttempt.create({
      userId: user.get("id"),
      examId,
      score,
      answers,
      feedback: initialFeedback,
      timeSpent
    });

    // Update user streak on exam activity
    await updateUserStreak(user);
    await user.reload();

    res.json({
      data: {
        id: attempt.get("id"),
        score,
        timeSpent,
        feedback: initialFeedback,
        createdAt: attempt.get("createdAt")
      },
      user: user.toJSON()
    });
  })
);

// 7. Generate overall feedback asynchronously in the background (sends only incorrect summary to Ollama)
examRouter.post(
  "/attempts/:id/overall-feedback",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const attempt = await ExamAttempt.findOne({
      where: { id: Number(req.params.id), userId: user.get("id") },
      include: [{ model: Exam, as: "exam" }]
    });

    if (!attempt) {
      throw new HttpError(404, "Không tìm thấy kết quả làm bài này.");
    }

    const currentFeedback = (attempt.get("feedback") || {}) as any;
    if (currentFeedback.overallGenerated) {
      return res.json({ data: attempt });
    }

    const exam = (attempt as any).exam;
    const questions = exam.get("questions") as any[];
    const answers = attempt.get("answers") as Record<string, string>;

    // Filter only wrong answers to make Ollama prompt very small and fast
    const wrongSummary = questions
      .filter((q) => {
        const uAns = (answers[String(q.id)] || "").trim().toLowerCase();
        const correctAns = (q.correctAnswer || "").trim().toLowerCase();
        return uAns !== correctAns;
      })
      .map((q) => ({
        question: q.question,
        userAnswer: answers[String(q.id)] || "(Chưa trả lời)",
        correctAnswer: q.correctAnswer
      }));

    try {
      const evaluation = await generateOverallFeedback(
        exam.get("title") as string,
        attempt.get("score") as number,
        wrongSummary
      );

      const updatedFeedback = {
        ...currentFeedback,
        strengths: evaluation.strengths,
        weaknesses: evaluation.weaknesses,
        improvementTips: evaluation.improvementTips,
        overallGenerated: true
      };

      await attempt.update({ feedback: updatedFeedback });
      res.json({ data: attempt });
    } catch (err: any) {
      console.error("[Ollama Overall Feedback Error]:", err);
      // Fallback response on error so it doesn't hang
      const fallbackFeedback = {
        ...currentFeedback,
        strengths: "Bạn đã hoàn thành bài thi. Hãy ôn tập lại các câu trả lời chưa đúng.",
        weaknesses: wrongSummary.length > 0 ? "Một số lỗi sai trong cách dùng từ hoặc chia động từ." : "Không có lỗi sai nghiêm trọng.",
        improvementTips: "Tiếp tục làm thêm đề để tăng phản xạ tiếng Anh.",
        overallGenerated: true
      };
      await attempt.update({ feedback: fallbackFeedback });
      res.json({ data: attempt });
    }
  })
);

// 8. Generate explanation for a single question on demand (Integrated with Redis Caching)
examRouter.post(
  "/attempts/:id/explain-question/:qId",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const attemptId = Number(req.params.id);
    const qId = Number(req.params.qId);

    const attempt = await ExamAttempt.findOne({
      where: { id: attemptId, userId: user.get("id") },
      include: [{ model: Exam, as: "exam" }]
    });

    if (!attempt) {
      throw new HttpError(404, "Không tìm thấy lượt thi.");
    }

    const exam = (attempt as any).exam;
    const questions = exam.get("questions") as any[];
    const answers = attempt.get("answers") as Record<string, string>;

    const question = questions.find((q) => Number(q.id) === qId);
    if (!question) {
      throw new HttpError(404, "Không tìm thấy câu hỏi trong đề thi này.");
    }

    const currentFeedback = (attempt.get("feedback") || {}) as any;
    const questionExplanations = currentFeedback.questionExplanations || {};

    if (questionExplanations[qId]) {
      return res.json({ note: questionExplanations[qId] });
    }

    const uAns = answers[String(qId)] || "(Chưa trả lời)";
    const correctAns = question.correctAnswer;
    const qText = question.question;
    const explanationText = question.explanation || "";

    // Check Redis cache first
    const hashedAns = crypto.createHash("md5").update(uAns.trim().toLowerCase()).digest("hex");
    const cacheKey = `explain:q_${qId}:ans_${hashedAns}`;

    try {
      const cachedNote = await getCache(cacheKey);
      if (cachedNote) {
        // Cache hit! Update DB in background and return
        const updatedExplanations = {
          ...questionExplanations,
          [qId]: cachedNote
        };
        const feedbackDetails = (currentFeedback.feedbackDetails || []).map((detail: any) => {
          if (Number(detail.id) === qId) {
            return { ...detail, note: cachedNote };
          }
          return detail;
        });
        await attempt.update({
          feedback: {
            ...currentFeedback,
            questionExplanations: updatedExplanations,
            feedbackDetails
          }
        });
        return res.json({ note: cachedNote });
      }

      // Cache miss. Call LLM
      const result = await explainSingleQuestion(qText, uAns, correctAns, explanationText);
      const note = result.note;

      // Save to Redis (cache for 7 days)
      await setCache(cacheKey, note, 86400 * 7);

      // Update cached explanations in MySQL DB
      const updatedExplanations = {
        ...questionExplanations,
        [qId]: note
      };
      const feedbackDetails = (currentFeedback.feedbackDetails || []).map((detail: any) => {
        if (Number(detail.id) === qId) {
          return { ...detail, note };
        }
        return detail;
      });

      const updatedFeedback = {
        ...currentFeedback,
        questionExplanations: updatedExplanations,
        feedbackDetails
      };

      await attempt.update({ feedback: updatedFeedback });
      res.json({ note });
    } catch (err: any) {
      console.error("[Ollama Single Question Explain Error]:", err);
      // Fallback
      const fallbackNote = `Đáp án mẫu đúng là "${correctAns}". ${explanationText}`;
      
      const updatedExplanations = {
        ...questionExplanations,
        [qId]: fallbackNote
      };

      const feedbackDetails = (currentFeedback.feedbackDetails || []).map((detail: any) => {
        if (Number(detail.id) === qId) {
          return { ...detail, note: fallbackNote };
        }
        return detail;
      });

      const updatedFeedback = {
        ...currentFeedback,
        questionExplanations: updatedExplanations,
        feedbackDetails
      };

      await attempt.update({ feedback: updatedFeedback });
      res.json({ note: fallbackNote });
    }
  })
);

// 9. Stream explanation for a single question using SSE (Server-Sent Events)
examRouter.get(
  "/attempts/:id/explain-question/:qId/stream",
  asyncHandler(async (req, res) => {
    const attemptId = Number(req.params.id);
    const qId = Number(req.params.qId);

    // Set headers for SSE stream
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    const attempt = await ExamAttempt.findByPk(attemptId, {
      include: [{ model: Exam, as: "exam" }]
    });

    if (!attempt) {
      res.write(`data: ${JSON.stringify({ error: "Không tìm thấy lượt thi." })}\n\n`);
      res.end();
      return;
    }

    const exam = (attempt as any).exam;
    const questions = exam.get("questions") as any[];
    const answers = attempt.get("answers") as Record<string, string>;

    const question = questions.find((q) => Number(q.id) === qId);
    if (!question) {
      res.write(`data: ${JSON.stringify({ error: "Không tìm thấy câu hỏi." })}\n\n`);
      res.end();
      return;
    }

    const uAns = answers[String(qId)] || "(Chưa trả lời)";
    const correctAns = question.correctAnswer;
    const qText = question.question;
    const explanationText = question.explanation || "";

    const currentFeedback = (attempt.get("feedback") || {}) as any;
    const questionExplanations = currentFeedback.questionExplanations || {};

    // Check memory/DB cache first
    if (questionExplanations[qId]) {
      res.write(`data: ${JSON.stringify({ token: questionExplanations[qId] })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    }

    // Check Redis cache first
    const hashedAns = crypto.createHash("md5").update(uAns.trim().toLowerCase()).digest("hex");
    const cacheKey = `explain:q_${qId}:ans_${hashedAns}`;

    try {
      const cachedNote = await getCache(cacheKey);
      if (cachedNote) {
        // Cache hit! Return immediately and save to DB
        const updatedExplanations = {
          ...questionExplanations,
          [qId]: cachedNote
        };
        const feedbackDetails = (currentFeedback.feedbackDetails || []).map((detail: any) => {
          if (Number(detail.id) === qId) {
            return { ...detail, note: cachedNote };
          }
          return detail;
        });
        await attempt.update({
          feedback: {
            ...currentFeedback,
            questionExplanations: updatedExplanations,
            feedbackDetails
          }
        });

        res.write(`data: ${JSON.stringify({ token: cachedNote })}\n\n`);
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
        return;
      }

      // Stream from LLM (Ollama or Gemini)
      let fullExplanation = "";
      await streamExplanation(qText, uAns, correctAns, explanationText, (token) => {
        fullExplanation += token;
        // Send chunk to client
        res.write(`data: ${JSON.stringify({ token })}\n\n`);
      });

      // Once done, cache in Redis
      await setCache(cacheKey, fullExplanation, 86400 * 7);

      // Save to MySQL DB
      const updatedExplanations = {
        ...questionExplanations,
        [qId]: fullExplanation
      };
      const feedbackDetails = (currentFeedback.feedbackDetails || []).map((detail: any) => {
        if (Number(detail.id) === qId) {
          return { ...detail, note: fullExplanation };
        }
        return detail;
      });

      await attempt.update({
        feedback: {
          ...currentFeedback,
          questionExplanations: updatedExplanations,
          feedbackDetails
        }
      });

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err: any) {
      console.error("[Ollama Stream Explanations Route Error]:", err);
      const fallbackNote = `Đáp án mẫu đúng là "${correctAns}". ${explanationText}`;
      
      res.write(`data: ${JSON.stringify({ token: fallbackNote })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    }
  })
);

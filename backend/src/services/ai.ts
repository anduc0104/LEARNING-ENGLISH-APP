import http from "http";
import { env } from "../config/env";
import { GoogleGenerativeAI } from "@google/generative-ai";

const OLLAMA_HOST = env.ollama.host;
const OLLAMA_MODEL = env.ollama.model;

let modelVerifyingPromise: Promise<void> | null = null;
let modelVerified = false;

/**
 * Generic helper to make HTTP requests to Ollama without undici/fetch timeouts.
 */
function requestOllama(
  method: "GET" | "POST",
  path: string,
  body?: any
): Promise<any> {
  return new Promise((resolve, reject) => {
    const url = `${OLLAMA_HOST}${path}`;
    const parsedUrl = new URL(url);
    const postData = body ? JSON.stringify(body) : "";

    const options: http.RequestOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || 80,
      path: parsedUrl.pathname + parsedUrl.search,
      method: method,
      headers: {
        ...(body ? {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(postData)
        } : {})
      }
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            resolve(data); // Return raw string if JSON parsing fails
          }
        } else {
          reject(new Error(`Ollama API error: ${res.statusCode} ${res.statusMessage || ""}`));
        }
      });
    });

    req.on("error", (e) => {
      reject(e);
    });

    if (body) {
      req.write(postData);
    }
    req.end();
  });
}

/**
 * Ensures the target model exists in Ollama.
 * If not, it requests Ollama to pull it.
 */
export async function ensureModelExists(): Promise<void> {
  if (modelVerified) return;
  if (modelVerifyingPromise) return modelVerifyingPromise;

  modelVerifyingPromise = (async () => {
    try {
      console.log(`[Ollama] Verifying model "${OLLAMA_MODEL}" at ${OLLAMA_HOST}...`);
      const data = await requestOllama("GET", "/api/tags") as { models: Array<{ name: string }> };
      const exists = data.models.some(
        (m) =>
          m.name.toLowerCase() === OLLAMA_MODEL.toLowerCase() ||
          m.name.toLowerCase().startsWith(OLLAMA_MODEL.toLowerCase() + ":") ||
          OLLAMA_MODEL.toLowerCase().startsWith(m.name.toLowerCase() + ":")
      );

      if (exists) {
        console.log(`[Ollama] Model "${OLLAMA_MODEL}" already exists.`);
        modelVerified = true;
        return;
      }

      console.log(`[Ollama] Model "${OLLAMA_MODEL}" not found. Triggering pull...`);
      await requestOllama("POST", "/api/pull", { name: OLLAMA_MODEL, stream: false });

      console.log(`[Ollama] Model "${OLLAMA_MODEL}" pulled successfully!`);
      modelVerified = true;
    } catch (error: any) {
      console.error(`[Ollama] Error checking/pulling model:`, error.message);
      // Don't cache failure forever, allow retrying on next call
      modelVerifyingPromise = null;
      throw new Error(`Không thể khởi tạo mô hình AI (${OLLAMA_MODEL}): ${error.message}`);
    }
  })();

  return modelVerifyingPromise;
}

/**
 * Generic function to make a call to LLM (Gemini with Ollama fallback) expecting JSON response
 */
async function callOllamaJson<T>(prompt: string, systemPrompt?: string): Promise<T> {
  // If Gemini API Key is configured, use Gemini Cloud (lightning fast)
  if (env.gemini.apiKey) {
    try {
      console.log(`[AI Service] Attempting JSON call using Gemini API (Model: gemini-2.5-flash)...`);
      const genAI = new GoogleGenerativeAI(env.gemini.apiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        generationConfig: { responseMimeType: "application/json", temperature: 0.3 }
      });

      const fullPrompt = systemPrompt ? `System Instruction: ${systemPrompt}\n\nUser Prompt: ${prompt}` : prompt;
      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const text = response.text();

      console.log(`[AI Service] Gemini API call succeeded. Response length: ${text.length} chars.`);

      // Clean up potential markdown formatting wrapping JSON
      const cleanText = text.replace(/```json\s?/g, "").replace(/```/g, "").trim();
      return JSON.parse(cleanText) as T;
    } catch (error: any) {
      console.error("[AI Service] Gemini API call failed! Detailed Error:", error);
      console.warn("[AI Service] Falling back to local Ollama...");
      // Fallback to Ollama below
    }
  } else {
    console.log("[AI Service] No GEMINI_API_KEY detected in env. Using local Ollama.");
  }

  // Fallback to local Ollama
  console.log(`[AI Service] Starting local Ollama JSON call (Model: ${OLLAMA_MODEL}, Host: ${OLLAMA_HOST})...`);
  await ensureModelExists();

  const body = {
    model: OLLAMA_MODEL,
    system: systemPrompt,
    prompt: prompt,
    format: "json",
    stream: false,
    options: {
      temperature: 0.3
    }
  };

  const result = await requestOllama("POST", "/api/generate", body) as { response: string };
  try {
    return JSON.parse(result.response) as T;
  } catch (error) {
    console.error("[Ollama] Parse JSON failed. Raw response:", result.response);
    throw new Error("Không thể phân tích dữ liệu JSON trả về từ AI.");
  }
}

// -------------------------------------------------------------
// Interfaces and implementations
// -------------------------------------------------------------

export interface AIGrammarOutput {
  title: string;
  description: string;
  formula: string;
  usageNote: string;
  level: string;
  examples: string[];
  exercises: Array<{
    question: string;
    type: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    level: string;
  }>;
}

export interface AIExplainOutput {
  meaning: string;
  phonetic: string;
  partOfSpeech: string;
  explanation: string;
  examples: Array<{ en: string; vi: string }>;
}

export interface AICardOutput {
  word: string;
  meaning: string;
  phonetic: string;
  partOfSpeech: string;
  example: string;
  exampleMeaning: string;
  level: string;
  topic: string;
}

export interface AIGrammarCheckOutput {
  correctedText: string;
  score: number;
  feedback: Array<{
    original: string;
    corrected: string;
    explanation: string;
  }>;
}

export interface AIChatOutput {
  reply: string;
  feedback: string | null;
}

/**
 * Re-implementation of grammar formatter for Ollama
 */
export async function formatGrammarWithAI(rawText: string, title?: string): Promise<AIGrammarOutput> {
  const systemPrompt = "Bạn là giáo viên tiếng Anh chuyên nghiệp. Bạn phải trả về kết quả định dạng JSON khớp chính xác với cấu trúc được yêu cầu.";
  const prompt = `
Hãy phân tích, biên soạn tài liệu ngữ pháp thô sau đây thành một bài học hoàn chỉnh.
${title ? `Tiêu đề mong muốn: ${title}` : ""}
Nội dung ghi chú thô / tài liệu:
${rawText}

Hãy thực hiện các yêu cầu sau:
1. Xác định tiêu đề (title) phù hợp.
2. Viết phần mô tả (description) thật chi tiết, rõ ràng, sử dụng tiếng Việt.
3. Xác định công thức (formula) chính xác (ví dụ: "S + has/have + V3/ed...").
4. Viết lưu ý sử dụng (usageNote) hữu ích.
5. Xác định trình độ (level) phù hợp nhất (A1, A2, B1, B2, C1, C2).
6. Tạo ra 2-3 câu ví dụ (examples) tiếng Anh thực tế minh họa.
7. Tạo ra ít nhất 2 bài tập trắc nghiệm liên quan trực tiếp. Mỗi bài tập có 4 đáp án lựa chọn (options), câu hỏi điền vào chỗ trống, đáp án đúng (correctAnswer) khớp chính xác với 1 trong 4 lựa chọn, và có lời giải thích (explanation) chi tiết tại sao đúng bằng tiếng Việt.

Yêu cầu định dạng đầu ra phải là một đối tượng JSON khớp chính xác với cấu trúc TypeScript sau:
{
  "title": string,
  "description": string,
  "formula": string,
  "usageNote": string,
  "level": "A1" | "A2" | "B1" | "B2" | "C1" | "C2",
  "examples": string[],
  "exercises": Array<{
    "question": string,
    "type": "multiple_choice",
    "options": string[], 
    "correctAnswer": string,
    "explanation": string,
    "level": string
  }>
}
`;

  return callOllamaJson<AIGrammarOutput>(prompt, systemPrompt);
}

/**
 * Explains an English word, phrase, or sentence
 */
export async function explainWordOrSentence(text: string): Promise<AIExplainOutput> {
  const systemPrompt = "You are an expert English teacher. Explain everything in Vietnamese. Return strictly JSON.";
  const prompt = `
Explain the following English word, phrase, or sentence: "${text}".
Explain it in Vietnamese. Provide the meaning, phonetic transcription (if it is a word or short phrase), part of speech (if it is a single word), a detailed grammar or usage explanation in Vietnamese, and exactly 3 realistic example sentences with their Vietnamese translations.

Respond strictly in the following JSON format:
{
  "meaning": "Nghĩa tiếng Việt tổng quan hoặc dịch nghĩa của câu",
  "phonetic": "Cách phát âm IPA (hoặc bỏ trống nếu là câu dài)",
  "partOfSpeech": "Loại từ (danh từ, động từ, v.v. hoặc để trống nếu là câu dài)",
  "explanation": "Giải thích chi tiết ngữ pháp, ngữ cảnh sử dụng hoặc cấu trúc bằng tiếng Việt",
  "examples": [
    { "en": "Example sentence 1", "vi": "Dịch ví dụ 1" },
    { "en": "Example sentence 2", "vi": "Dịch ví dụ 2" },
    { "en": "Example sentence 3", "vi": "Dịch ví dụ 3" }
  ]
}
`;

  return callOllamaJson<AIExplainOutput>(prompt, systemPrompt);
}

/**
 * Generates an English learning card from a word
 */
export async function generateCardFromWord(word: string, topic?: string): Promise<AICardOutput> {
  const systemPrompt = "You are an expert English dictionary builder. You output strictly JSON.";
  const prompt = `
Create an English learning vocabulary card details for the word/phrase: "${word}".
Provide the meaning, phonetic spelling (IPA), part of speech, a simple example sentence, the translation of the example sentence, a suggested CEFR level (A1, A2, B1, B2, C1, or C2), and a suggested topic.

Respond strictly in the following JSON format:
{
  "word": "${word}",
  "meaning": "Nghĩa tiếng Việt ngắn gọn, dễ nhớ",
  "phonetic": "Phát âm IPA ví dụ /ɪmˈpruːv/",
  "partOfSpeech": "Loại từ (verb/noun/adjective/adverb/preposition/conjunction)",
  "example": "Simple English example sentence utilizing the word",
  "exampleMeaning": "Dịch câu ví dụ sang tiếng Việt",
  "level": "Trình độ phù hợp (A1/A2/B1/B2/C1/C2)",
  "topic": "${topic || "General"}"
}
`;

  return callOllamaJson<AICardOutput>(prompt, systemPrompt);
}

/**
 * Grammar examiner: checks writing for spelling, grammar, and style errors
 */
export async function checkGrammar(text: string): Promise<AIGrammarCheckOutput> {
  const systemPrompt = "You are a professional English editor and grader. You output strictly JSON.";
  const prompt = `
Analyze the following English text for any spelling, grammatical, or stylistic errors:
"${text}"

Provide a corrected version, a writing score from 0 to 100, and a list of feedback points. Each feedback point must identify the original error, show the correction, and explain in Vietnamese why it was incorrect and how to fix it.

Respond strictly in the following JSON format:
{
  "correctedText": "The fully corrected English text",
  "score": 85, 
  "feedback": [
    {
      "original": "original incorrect snippet",
      "corrected": "corrected snippet",
      "explanation": "Giải thích chi tiết lỗi sai và lý do sửa bằng tiếng Việt"
    }
  ]
}
`;

  return callOllamaJson<AIGrammarCheckOutput>(prompt, systemPrompt);
}

/**
 * Chat companion: chats with the user and reviews user grammar at the same time
 */
export async function generateChatResponse(
  messages: Array<{ role: "user" | "assistant"; content: string }>
): Promise<AIChatOutput> {
  const systemPrompt =
    "You are a friendly, supportive English conversation partner. Speak naturally, ask follow-up questions, and help the user learn. You output strictly JSON.";

  // Format history
  const historyText = messages
    .map((m) => `${m.role === "user" ? "User" : "AI"}: ${m.content}`)
    .join("\n");

  const prompt = `
Act as a friendly English conversation partner. Respond to the user's last message, ask a relevant follow-up question to keep the chat going.
At the same time, analyze the user's last message for any English mistakes (grammar, spelling, vocabulary selection). If there are any mistakes, write a short, friendly explanation and correction in Vietnamese. If there are no mistakes, set the feedback field to null.

Here is the conversation history:
${historyText}

Respond strictly in the following JSON format:
{
  "reply": "Your friendly conversation response in English",
  "feedback": "Short friendly correction/explanation in Vietnamese of their mistakes, or null if they made no mistakes"
}
`;

  return callOllamaJson<AIChatOutput>(prompt, systemPrompt);
}

export interface AISynthesizeGrammarInput {
  topic: string;
  formula?: string;
  explanation?: string;
  examples?: string;
  usageNote?: string;
}

export interface AISynthesizeGrammarOutput {
  topic: string;
  formula: string;
  explanation: string;
  usageNote: string;
  examples: string[];
}

/**
 * Synthesizes and optimizes a grammar rule based on user raw inputs using local Ollama.
 */
export async function synthesizeGrammarCard(
  input: AISynthesizeGrammarInput
): Promise<AISynthesizeGrammarOutput> {
  const systemPrompt =
    "You are a professional English teacher. You must return a valid JSON object matching the exact structure requested. Do not include any markdown comments outside the JSON.";
  const prompt = `
Bạn là giáo viên tiếng Anh chuyên nghiệp. Hãy tổng hợp, chỉnh sửa câu từ, sửa lỗi chính tả ngữ pháp trong ví dụ thô của người dùng, và bổ sung chi tiết để tạo thành một bài học ngữ pháp tiếng Anh hoàn chỉnh, chuẩn ngữ pháp, dễ hiểu bằng tiếng Việt dựa trên các thông tin thô được cung cấp dưới đây.

**Dữ liệu thô đầu vào**:
- Chủ đề ngữ pháp: ${input.topic}
- Công thức (nếu có): ${input.formula || "Chưa cung cấp"}
- Giải thích / Cách dùng thô (nếu có): ${input.explanation || "Chưa cung cấp"}
- Các ví dụ thô (nếu có): ${input.examples || "Chưa cung cấp"}
- Ghi chú sử dụng thô (nếu có): ${input.usageNote || "Chưa cung cấp"}

**Yêu cầu thực hiện chi tiết**:
1. **Giải thích cách dùng chuẩn & dễ hiểu**: Tổng hợp và viết một phần giải thích cách dùng (explanation) chi tiết, rõ ràng, mạch lạc bằng tiếng Việt chuẩn xác (không viết sai lỗi chính tả tiếng Việt).
2. **Công thức (formula)**: Chuẩn hóa công thức ngữ pháp theo chuẩn tiếng Anh học thuật (ví dụ: S + am/is/are + V-ing, S + used to + V-inf).
3. **Ví dụ minh họa nhiều trường hợp & Sửa lỗi ví dụ**:
   - Kiểm tra các ví dụ thô của người dùng. Nếu có lỗi sai ngữ pháp hoặc chính tả (ví dụ: "I is learning English" phải sửa thành "I am learning English"), hãy sửa lại cho đúng.
   - Tạo thêm các câu ví dụ khác để minh họa đầy đủ cho nhiều trường hợp sử dụng (ví dụ: khẳng định, phủ định, nghi vấn).
   - Tổng cộng mảng "examples" phải có ít nhất 3-4 câu ví dụ.
   - Mỗi câu ví dụ PHẢI viết theo định dạng: "English sentence (Dịch nghĩa tiếng Việt)". Ví dụ: "I am learning English (Tôi đang học tiếng Anh)".
4. **Ghi chú sử dụng (usageNote)**: Thêm các lưu ý quan trọng, lỗi thường gặp hoặc các trường hợp đặc biệt.
5. **CẤU TRÚC JSON BẮT BUỘC**:
   Bạn phải trả về một đối tượng JSON có đúng 5 trường sau đây (không được thiếu trường nào, đặc biệt là trường "examples"):

**Ví dụ về định dạng kết quả mẫu (JSON)**:
{
  "topic": "Thì hiện tại tiếp diễn (Present Continuous)",
  "formula": "S + am/is/are + V-ing",
  "explanation": "Thì hiện tại tiếp diễn dùng để diễn tả một hành động đang xảy ra tại thời điểm nói hoặc xung quanh thời điểm nói.",
  "usageNote": "Lưu ý không dùng thì hiện tại tiếp diễn với các động từ trạng thái (state verbs) như know, believe, love, hate.",
  "examples": [
    "I am learning English now (Tôi đang học tiếng Anh bây giờ)",
    "She is cooking dinner in the kitchen (Cô ấy đang nấu bữa tối trong bếp)",
    "Are they playing football? (Họ đang chơi bóng đá phải không?)"
  ]
}

Hãy trả về kết quả JSON cho dữ liệu thô của người dùng ở trên. Hãy viết tiếng Việt thật chính xác, chuẩn chính tả.
`;

  const result = await callOllamaJson<any>(prompt, systemPrompt);

  // Extract examples and clean explanation if model returned examples embedded in explanation
  let examples: string[] = [];
  let explanation = result.explanation || "";

  if (Array.isArray(result.examples) && result.examples.length > 0) {
    examples = result.examples;
  } else if (typeof explanation === "string" && explanation.length > 0) {
    const lines = explanation.split("\n");
    const extracted: string[] = [];
    const cleanExplanationLines: string[] = [];
    let inExamplesSection = false;

    for (const line of lines) {
      const trimmed = line.trim();
      const isBullet = trimmed.startsWith("-") || trimmed.startsWith("*") || /^\d+\./.test(trimmed);
      const hasParentheses = /\(.*\)/.test(trimmed);

      if (trimmed.toLowerCase().includes("ví dụ:") || trimmed.toLowerCase().includes("vi du:")) {
        inExamplesSection = true;
        continue;
      }

      if (inExamplesSection && isBullet && hasParentheses) {
        const cleanEx = trimmed.replace(/^[-*\s\d.]+\s*/, "");
        extracted.push(cleanEx);
      } else {
        cleanExplanationLines.push(line);
      }
    }

    if (extracted.length > 0) {
      examples = extracted;
      explanation = cleanExplanationLines.join("\n").replace(/Ví dụ:\s*$/i, "").trim();
    }
  }

  // Ensure default fallback values to prevent frontend crashes
  return {
    topic: result.topic || input.topic || "Bài học ngữ pháp",
    formula: result.formula || input.formula || "",
    explanation: explanation || input.explanation || "Không có giải thích chi tiết.",
    usageNote: result.usageNote || input.usageNote || "Không có ghi chú.",
    examples: examples.length > 0 ? examples : (input.examples ? input.examples.split("\n").filter(Boolean) : [
      "I am learning English (Tôi đang học tiếng Anh)",
      "She is cooking dinner (Cô ấy đang nấu bữa tối)"
    ])
  };
}

/**
 * AI Service to generate standard exams from input text
 */
export async function generateExamFromText(rawText: string, title?: string): Promise<{ title: string; timeLimit: number; questions: any[] }> {
  const systemPrompt = "Bạn là một chuyên gia khảo thí tiếng Anh chuyên nghiệp. Nhiệm vụ của bạn là tạo các bài thi trắc nghiệm (multiple_choice), điền từ (fill_blank) và tự luận ngắn (essay) từ tài liệu học tập được cung cấp. Bạn phải trả về đối tượng JSON hợp lệ khớp chính xác cấu trúc được yêu cầu.";
  const prompt = `
Hãy đọc và phân tích kỹ tài liệu tiếng Anh dưới đây để tạo thành một bộ đề thi kiểm tra kiến thức hoàn chỉnh:
${title ? `Tiêu đề mong muốn: ${title}` : ""}
Tài liệu nguồn:
${rawText}

Hãy tạo ra một bộ đề thi bao gồm các câu hỏi từ tài liệu này. 
Đề thi cần có:
1. Tiêu đề đề thi (title). Nếu không chỉ định, hãy tự đặt một tiêu đề mô tả ngắn gọn bằng tiếng Việt (ví dụ: "Bài ôn tập từ vựng & ngữ pháp").
2. Thời gian làm bài (timeLimit) tính bằng giây (ví dụ: 600 cho 10 phút, 1200 cho 20 phút, v.v.). Chọn thời gian hợp lý (khoảng 60 đến 120 giây mỗi câu).
3. Danh sách câu hỏi (questions). Mỗi câu hỏi có cấu trúc:
   - "id": số thứ tự tăng dần từ 1
   - "type": một trong ba loại:
     - "multiple_choice": Câu hỏi trắc nghiệm có 4 phương án lựa chọn trong mảng "options". "correctAnswer" phải trùng khớp hoàn toàn với một trong 4 phương án đó.
     - "fill_blank": Câu hỏi điền từ vào chỗ trống. Nội dung câu hỏi có dấu gạch dưới "_____" để biểu thị chỗ trống. "correctAnswer" là từ/cụm từ đúng cần điền.
     - "essay": Câu hỏi tự luận ngắn / dịch câu / chia động từ. "correctAnswer" là đáp án mẫu chuẩn xác nhất.
   - "question": nội dung câu hỏi
   - "explanation": phần giải thích chi tiết lý do đáp án đó đúng và quy tắc ngữ pháp/từ vựng liên quan bằng tiếng Việt.

Định dạng JSON đầu ra bắt buộc phải khớp chính xác với cấu trúc sau:
{
  "title": "Tên đề thi",
  "timeLimit": 1200,
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Nội dung câu hỏi...",
      "options": ["Đáp án A", "Đáp án B", "Đáp án C", "Đáp án D"],
      "correctAnswer": "Đáp án đúng",
      "explanation": "Giải thích chi tiết..."
    },
    {
      "id": 2,
      "type": "fill_blank",
      "question": "Nội dung câu có chỗ trống _____",
      "correctAnswer": "từ đúng",
      "explanation": "Giải thích chi tiết..."
    },
    {
      "id": 3,
      "type": "essay",
      "question": "Dịch sang tiếng Anh hoặc trả lời ngắn...",
      "correctAnswer": "Đáp án mẫu",
      "explanation": "Giải thích chi tiết..."
    }
  ]
}

Hãy trả về duy nhất khối JSON thô hợp lệ, không chứa lời bình luận hay thẻ markdown bao quanh (trừ định dạng JSON).
`;

  return callOllamaJson<any>(prompt, systemPrompt);
}

/**
 * AI Service to evaluate student exam responses
 */
export async function evaluateExamAttempt(
  examTitle: string,
  questions: any[],
  userAnswers: Record<string, string>
): Promise<{
  strengths: string;
  weaknesses: string;
  improvementTips: string;
  feedbackDetails: Array<{ id: number; correct: boolean; note: string }>;
}> {
  const systemPrompt = "Bạn là giáo viên tiếng Anh chuyên nghiệp chấm điểm và phân tích bài làm của học sinh. Bạn phải trả về đối tượng JSON hợp lệ khớp chính xác cấu trúc được yêu cầu.";

  const summary = questions.map((q) => {
    const uAns = userAnswers[String(q.id)] || "(Không trả lời/Để trống)";
    return {
      id: q.id,
      type: q.type,
      question: q.question,
      correctAnswer: q.correctAnswer,
      userAnswer: uAns
    };
  });

  const prompt = `
Hãy chấm điểm và đưa ra nhận xét đánh giá tổng quan cho bài thi "${examTitle}" của học sinh dựa trên danh sách câu hỏi và câu trả lời thực tế dưới đây:
${JSON.stringify(summary, null, 2)}

Hãy thực hiện các yêu cầu sau:
1. Nhận xét về Điểm mạnh (strengths) của học sinh dựa trên những câu làm đúng hoặc nỗ lực trả lời.
2. Nhận xét về Điểm yếu / Lỗi sai thường gặp (weaknesses) của học sinh trong bài làm.
3. Đưa ra lời khuyên cải thiện (improvementTips) cụ thể, mang tính xây dựng cao bằng tiếng Việt.
4. Với từng câu hỏi trong danh sách "feedbackDetails", hãy đánh giá "correct": true/false (đối với câu tự luận "essay", nếu học sinh trả lời đúng ý nghĩa tương đồng với correctAnswer thì hãy chấm đúng). 
5. Viết một ghi chú ngắn (note) bằng tiếng Việt giải thích lỗi sai hoặc hướng dẫn sửa lỗi và lời khuyên CHO RIÊNG CÂU HỎI ĐÓ:
   - Nhận xét trong "note" phải tập trung HOÀN TOÀN vào nội dung của câu hỏi hiện tại. 
   - Tuyệt đối KHÔNG được gộp nhận xét của câu khác, không được viết nhận xét chung chung hay nhắc tới số thứ tự của các câu hỏi khác trong trường "note" của một câu.
   - Mảng "feedbackDetails" bắt buộc phải chứa đầy đủ thông tin cho TẤT CẢ các câu hỏi trong đề thi (đầy đủ các ID từ 1 đến hết), không được bỏ sót bất kỳ câu hỏi nào.

Định dạng JSON đầu ra bắt buộc phải khớp chính xác với cấu trúc sau:
{
  "strengths": "Điểm mạnh của học sinh...",
  "weaknesses": "Lỗi sai hoặc phần kiến thức còn hổng...",
  "improvementTips": "Lời khuyên cải thiện ôn tập...",
  "feedbackDetails": [
    {
      "id": 1,
      "correct": true,
      "note": "Nhận xét chi tiết và cụ thể cho riêng câu 1"
    }
  ]
}

Hãy trả về duy nhất khối JSON thô hợp lệ, không chứa lời bình luận hay thẻ markdown bao quanh (trừ định dạng JSON).
`;

  return callOllamaJson<any>(prompt, systemPrompt);
}

/**
 * AI Service to generate overall exam feedback (strengths, weaknesses, tips) asynchronously
 */
export async function generateOverallFeedback(
  examTitle: string,
  score: number,
  wrongSummary: Array<{ question: string; correctAnswer: string; userAnswer: string }>
): Promise<{ strengths: string; weaknesses: string; improvementTips: string }> {
  const systemPrompt = "Bạn là giáo viên tiếng Anh chuyên nghiệp đưa ra nhận xét đánh giá tổng quan bài làm của học sinh. Bạn phải trả về đối tượng JSON hợp lệ khớp chính xác cấu trúc được yêu cầu.";
  const prompt = `
Hãy đưa ra nhận xét đánh giá tổng quan cho bài thi "${examTitle}" của học sinh.
Thông tin kết quả:
- Điểm số: ${score}/100
- Danh sách câu trả lời sai:
${JSON.stringify(wrongSummary, null, 2)}

Hãy viết nhận xét bằng tiếng Việt tập trung vào:
1. Nhận xét về Điểm mạnh (strengths) của học sinh dựa trên điểm số và nỗ lực làm bài.
2. Nhận xét về Điểm yếu / Lỗi sai thường gặp (weaknesses) rút ra từ các câu học sinh làm sai ở trên.
3. Đưa ra lời khuyên cải thiện (improvementTips) cụ thể, mang tính xây dựng cao bằng tiếng Việt.

Định dạng JSON đầu ra bắt buộc phải khớp chính xác với cấu trúc sau:
{
  "strengths": "Điểm mạnh của học sinh...",
  "weaknesses": "Lỗi sai hoặc phần kiến thức còn hổng...",
  "improvementTips": "Lời khuyên cải thiện ôn tập..."
}

Hãy trả về duy nhất khối JSON thô hợp lệ, không chứa lời bình luận hay thẻ markdown bao quanh (trừ định dạng JSON).
`;

  return callOllamaJson<any>(prompt, systemPrompt);
}

/**
 * AI Service to explain why a single user response is incorrect on demand
 */
export async function explainSingleQuestion(
  questionText: string,
  userAnswer: string,
  correctAnswer: string,
  explanation: string
): Promise<{ note: string }> {
  const systemPrompt = "Bạn là giáo viên tiếng Anh chuyên nghiệp giải thích chi tiết lỗi sai cho học sinh. Bạn phải trả về đối tượng JSON hợp lệ khớp chính xác cấu trúc được yêu cầu.";
  const prompt = `
Giải thích cho học sinh hiểu tại sao câu trả lời của họ cho câu hỏi này là sai và tại sao đáp án mẫu là đúng.
Thông tin câu hỏi:
- Câu hỏi: "${questionText}"
- Câu trả lời của học sinh: "${userAnswer}"
- Đáp án mẫu đúng: "${correctAnswer}"
- Giải thích ngữ pháp/quy tắc tiêu chuẩn: "${explanation}"

Hãy viết một ghi chú giải thích ngắn gọn, súc tích (1-3 câu) bằng tiếng Việt để:
1. Chỉ ra lỗi sai cụ thể của học sinh (ví dụ: nhầm lẫn thì, loại từ, hoặc từ vựng).
2. Giải thích tại sao đáp án mẫu đúng là lựa chọn chính xác trong ngữ cảnh này.
3. Sử dụng giọng điệu thân thiện, mang tính giáo dục và dễ hiểu.

Định dạng JSON đầu ra bắt buộc phải khớp chính xác với cấu trúc sau:
{
  "note": "Nhận xét chi tiết giải thích lỗi sai của học sinh bằng tiếng Việt..."
}

Hãy trả về duy nhất khối JSON thô hợp lệ, không chứa lời bình luận hay thẻ markdown bao quanh (trừ định dạng JSON).
`;

  return callOllamaJson<any>(prompt, systemPrompt);
}

/**
 * Streams explanation for a single question token-by-token
 */
export async function streamExplanation(
  questionText: string,
  userAnswer: string,
  correctAnswer: string,
  explanation: string,
  onToken: (token: string) => void
): Promise<void> {
  const systemPrompt = "Bạn là giáo viên tiếng Anh chuyên nghiệp giải thích chi tiết lỗi sai cho học sinh. Hãy phản hồi bằng tiếng Việt trôi chảy. Trả về trực tiếp văn bản thô giải thích, KHÔNG gói trong định dạng JSON hay Markdown.";
  const prompt = `
Hãy viết lời giải thích ngắn gọn, súc tích (1-3 câu) bằng tiếng Việt cho câu hỏi sau:
- Câu hỏi: "${questionText}"
- Câu trả lời của học sinh: "${userAnswer}"
- Đáp án mẫu đúng: "${correctAnswer}"
- Giải thích ngữ pháp/quy tắc tiêu chuẩn: "${explanation}"

Hãy chỉ ra lỗi sai cụ thể của học sinh, giải thích tại sao đáp án mẫu đúng, và giữ giọng điệu thân thiện, dễ hiểu. Viết thẳng nội dung giải thích.
`;

  // 1. If Gemini API Key is present, stream from Gemini
  if (env.gemini.apiKey) {
    try {
      console.log(`[AI Stream] Attempting streaming call using Gemini API (Model: gemini-2.5-flash)...`);
      const genAI = new GoogleGenerativeAI(env.gemini.apiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        generationConfig: { temperature: 0.3 }
      });

      const fullPrompt = `System Instruction: ${systemPrompt}\n\nUser Prompt: ${prompt}`;
      const resultStream = await model.generateContentStream(fullPrompt);
      for await (const chunk of resultStream.stream) {
        const text = chunk.text();
        onToken(text);
      }
      console.log(`[AI Stream] Gemini streaming completed successfully.`);
      return;
    } catch (err: any) {
      console.error("[AI Stream] Gemini streaming failed! Detailed Error:", err);
      console.warn("[AI Stream] Falling back to local Ollama streaming...");
    }
  } else {
    console.log("[AI Stream] No GEMINI_API_KEY detected in env. Using local Ollama streaming.");
  }

  // 2. Fallback to Ollama Streaming
  console.log(`[AI Stream] Starting local Ollama stream (Model: ${OLLAMA_MODEL}, Host: ${OLLAMA_HOST})...`);
  await ensureModelExists();
  const body = {
    model: OLLAMA_MODEL,
    system: systemPrompt,
    prompt: prompt,
    stream: true,
    options: {
      temperature: 0.3
    }
  };

  return new Promise((resolve, reject) => {
    const url = `${OLLAMA_HOST}/api/generate`;
    const parsedUrl = new URL(url);
    const postData = JSON.stringify(body);

    const options: http.RequestOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || 80,
      path: parsedUrl.pathname + parsedUrl.search,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let buffer = "";
      res.on("data", (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line);
            if (parsed.response) {
              onToken(parsed.response);
            }
          } catch (e) {}
        }
      });

      res.on("end", () => {
        if (buffer.trim()) {
          try {
            const parsed = JSON.parse(buffer);
            if (parsed.response) {
              onToken(parsed.response);
            }
          } catch (e) {}
        }
        resolve();
      });
    });

    req.on("error", (e) => {
      reject(e);
    });

    req.write(postData);
    req.end();
  });
}



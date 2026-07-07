import { Router } from "express";
import { Op } from "sequelize";
import { z } from "zod";
import { requireAdmin, requireAuth } from "../middlewares/auth";
import { Exercise, GrammarLesson } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpError } from "../utils/httpError";

export const grammarRouter = Router();

const grammarSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional().nullable(),
  formula: z.string().optional().nullable(),
  usageNote: z.string().optional().nullable(),
  examples: z.array(z.string()).optional(),
  level: z.string().optional().nullable()
});

const importExerciseSchema = z.object({
  question: z.string().min(1),
  type: z.string().default("multiple_choice"),
  options: z.array(z.string()).default([]),
  correctAnswer: z.string().min(1),
  explanation: z.string().optional().nullable(),
  level: z.string().optional().nullable()
});

const importGrammarItemSchema = grammarSchema.extend({
  exercises: z.array(importExerciseSchema).optional()
});

const importGrammarSchema = z.object({
  preview: z.boolean().optional(),
  payload: z.string().optional(),
  items: z.array(z.unknown()).optional()
});

grammarRouter.use(requireAuth);

grammarRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const data = await GrammarLesson.findAll({ order: [["createdAt", "DESC"]] });
    res.json({ data });
  })
);

grammarRouter.post(
  "/",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const data = await GrammarLesson.create(grammarSchema.parse(req.body));
    res.status(201).json({ data });
  })
);

grammarRouter.post(
  "/import-json",
  asyncHandler(async (req, res) => {
    const payload = importGrammarSchema.parse(req.body);

    let rawItems = payload.items;
    if (payload.payload) {
      try {
        rawItems = JSON.parse(payload.payload);
      } catch {
        throw new HttpError(422, "JSON không hợp lệ.");
      }
    }

    if (!Array.isArray(rawItems)) {
      throw new HttpError(422, "Dữ liệu nhập phải là một mảng JSON.");
    }

    const errors: Array<{ row: number; field?: string; message: string }> = [];
    const seenTitles = new Set<string>();
    const items = rawItems.map((raw, index) => {
      const parsed = importGrammarItemSchema.safeParse(raw);
      if (!parsed.success) {
        parsed.error.errors.forEach((error) => {
          errors.push({
            row: index + 1,
            field: error.path.join("."),
            message: error.message
          });
        });
        return null;
      }

      const titleKey = parsed.data.title.trim().toLowerCase();
      if (seenTitles.has(titleKey)) {
        errors.push({ row: index + 1, field: "title", message: "tiêu đề bị trùng trong dữ liệu nhập." });
      }
      seenTitles.add(titleKey);
      return parsed.data;
    });

    const validItems = items.filter(Boolean) as Array<z.infer<typeof importGrammarItemSchema>>;
    const existingLessons = validItems.length
      ? await GrammarLesson.findAll({
          where: {
            title: {
              [Op.in]: validItems.map((item) => item.title)
            }
          },
          attributes: ["title"]
        })
      : [];
    const existingTitles = new Set(existingLessons.map((lesson) => String(lesson.get("title")).toLowerCase()));

    if (payload.preview || errors.length) {
      res.status(errors.length ? 422 : 200).json({
        valid: errors.length === 0,
        errors,
        total: rawItems.length,
        items: validItems.map((item) => ({
          ...item,
          action: existingTitles.has(item.title.toLowerCase()) ? "update" : "create"
        }))
      });
      return;
    }

    let created = 0;
    let updated = 0;
    let exercisesImported = 0;

    for (const item of validItems) {
      const { exercises = [], ...lessonPayload } = item;
      const existing = await GrammarLesson.findOne({ where: { title: lessonPayload.title } });
      const lesson = existing ? await existing.update(lessonPayload) : await GrammarLesson.create(lessonPayload);
      if (existing) updated += 1;
      else created += 1;

      for (const exercisePayload of exercises) {
        const existingExercise = await Exercise.findOne({
          where: {
            grammarLessonId: lesson.get("id"),
            question: exercisePayload.question
          }
        });

        if (existingExercise) {
          await existingExercise.update({
            ...exercisePayload,
            grammarLessonId: lesson.get("id")
          });
        } else {
          await Exercise.create({
            ...exercisePayload,
            grammarLessonId: lesson.get("id")
          });
        }
        exercisesImported += 1;
      }
    }

    const data = await GrammarLesson.findAll({ order: [["createdAt", "DESC"]] });
    res.status(201).json({
      data,
      created,
      updated,
      exercisesImported,
      total: rawItems.length
    });
  })
);

grammarRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = await GrammarLesson.findByPk(Number(req.params.id), {
      include: [{ model: Exercise, as: "exercises" }]
    });
    if (!data) throw new HttpError(404, "Không tìm thấy bài ngữ pháp.");
    res.json({ data });
  })
);

grammarRouter.put(
  "/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const lesson = await GrammarLesson.findByPk(Number(req.params.id));
    if (!lesson) throw new HttpError(404, "Không tìm thấy bài ngữ pháp.");
    await lesson.update(grammarSchema.partial().parse(req.body));
    res.json({ data: lesson });
  })
);

grammarRouter.delete(
  "/:id",
  requireAdmin,
  asyncHandler(async (req, res) => {
    const lesson = await GrammarLesson.findByPk(Number(req.params.id));
    if (!lesson) throw new HttpError(404, "Không tìm thấy bài ngữ pháp.");
    await lesson.destroy();
    res.status(204).send();
  })
);

import { Router } from "express";
import { Op } from "sequelize";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { UserVocabularyProgress, Vocabulary } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import {
  assertCanManageSet,
  assertCanManageVocabulary,
  findAccessibleSet,
  findAccessibleVocabulary,
  getAccessibleSetIds
} from "../services/access";
import { HttpError } from "../utils/httpError";

export const vocabularyRouter = Router();

const vocabularySchema = z.object({
  setId: z.number(),
  word: z.string().min(1).max(255),
  meaning: z.string().min(1),
  phonetic: z.string().optional().nullable(),
  partOfSpeech: z.string().optional().nullable(),
  example: z.string().optional().nullable(),
  exampleMeaning: z.string().optional().nullable(),
  audioUrl: z.string().optional().nullable(),
  level: z.string().optional().nullable(),
  topic: z.string().optional().nullable()
});

const importItemSchema = vocabularySchema.omit({ setId: true }).partial({
  phonetic: true,
  partOfSpeech: true,
  example: true,
  exampleMeaning: true,
  audioUrl: true,
  level: true,
  topic: true
});

const importSchema = z.object({
  setId: z.number(),
  preview: z.boolean().optional(),
  payload: z.string().optional(),
  items: z.array(z.unknown()).optional()
});

vocabularyRouter.use(requireAuth);

vocabularyRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const setIds = await getAccessibleSetIds(user);
    const q = String(req.query.q ?? "").trim();
    const where: any = { setId: { [Op.in]: setIds } };
    if (req.query.setId) where.setId = Number(req.query.setId);
    if (q) {
      where[Op.or] = [
        { word: { [Op.like]: `%${q}%` } },
        { meaning: { [Op.like]: `%${q}%` } },
        { topic: { [Op.like]: `%${q}%` } }
      ];
    }

    const vocabularies = await Vocabulary.findAll({ where, order: [["createdAt", "DESC"]] });
    res.json({ data: vocabularies });
  })
);

vocabularyRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const payload = vocabularySchema.parse(req.body);
    const user = (req as any).user;
    const set = await findAccessibleSet(user, payload.setId);
    assertCanManageSet(user, set);

    const duplicate = await Vocabulary.findOne({ where: { setId: payload.setId, word: payload.word } });
    if (duplicate) {
      throw new HttpError(409, "Từ này đã tồn tại trong bộ đã chọn.");
    }

    const vocabulary = await Vocabulary.create(payload);
    await UserVocabularyProgress.findOrCreate({
      where: { userId: user.get("id"), vocabularyId: vocabulary.get("id") },
      defaults: { userId: user.get("id"), vocabularyId: vocabulary.get("id"), status: "new" }
    });
    res.status(201).json({ data: vocabulary });
  })
);

vocabularyRouter.post(
  "/import-json",
  asyncHandler(async (req, res) => {
    const payload = importSchema.parse(req.body);
    const user = (req as any).user;
    const set = await findAccessibleSet(user, payload.setId);
    assertCanManageSet(user, set);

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
    const seen = new Set<string>();
    const items = rawItems.map((raw, index) => {
      const parsed = importItemSchema.safeParse(raw);
      if (!parsed.success) {
        parsed.error.errors.forEach((error) =>
          errors.push({ row: index + 1, field: error.path.join("."), message: error.message })
        );
        return null;
      }

      const key = parsed.data.word?.trim().toLowerCase();
      if (!key) errors.push({ row: index + 1, field: "word", message: "bắt buộc có từ tiếng Anh." });
      if (!parsed.data.meaning?.trim()) errors.push({ row: index + 1, field: "meaning", message: "bắt buộc có nghĩa tiếng Việt." });
      if (key && seen.has(key)) errors.push({ row: index + 1, field: "word", message: "từ bị trùng trong dữ liệu nhập." });
      if (key) seen.add(key);
      return parsed.data;
    });

    const existingWords = await Vocabulary.findAll({
      where: { setId: payload.setId, word: { [Op.in]: [...seen] } },
      attributes: ["word"]
    });
    const existing = new Set(existingWords.map((item) => String(item.get("word")).toLowerCase()));
    items.forEach((item, index) => {
      if (item?.word && existing.has(item.word.toLowerCase())) {
        errors.push({ row: index + 1, field: "word", message: "từ đã tồn tại trong bộ này." });
      }
    });

    const validItems = items.filter(Boolean);
    if (payload.preview || errors.length) {
      res.status(errors.length ? 422 : 200).json({
        valid: errors.length === 0,
        errors,
        items: validItems,
        total: rawItems.length
      });
      return;
    }

    const created = await Vocabulary.bulkCreate(validItems.map((item: any) => ({ ...item, setId: payload.setId })));
    await Promise.all(
      created.map((vocabulary) =>
        UserVocabularyProgress.findOrCreate({
          where: { userId: user.get("id"), vocabularyId: vocabulary.get("id") },
          defaults: { userId: user.get("id"), vocabularyId: vocabulary.get("id"), status: "new" }
        })
      )
    );

    res.status(201).json({ data: created, imported: created.length });
  })
);

vocabularyRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const vocabulary = await findAccessibleVocabulary((req as any).user, Number(req.params.id));
    res.json({ data: vocabulary });
  })
);

vocabularyRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const payload = vocabularySchema.partial().parse(req.body);
    const user = (req as any).user;
    const vocabulary = await findAccessibleVocabulary(user, Number(req.params.id));
    assertCanManageVocabulary(user, vocabulary);
    await vocabulary.update(payload);
    res.json({ data: vocabulary });
  })
);

vocabularyRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const vocabulary = await findAccessibleVocabulary(user, Number(req.params.id));
    assertCanManageVocabulary(user, vocabulary);
    await vocabulary.destroy();
    res.status(204).send();
  })
);

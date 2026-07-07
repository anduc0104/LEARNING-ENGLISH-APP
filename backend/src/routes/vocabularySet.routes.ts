import { Router } from "express";
import { Op } from "sequelize";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { Vocabulary, VocabularySet } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import { assertCanManageSet, findAccessibleSet } from "../services/access";
import { HttpError } from "../utils/httpError";

export const vocabularySetRouter = Router();

const setSchema = z.object({
  title: z.string().min(2).max(255),
  description: z.string().optional().nullable(),
  topic: z.string().optional().nullable(),
  level: z.string().optional().nullable(),
  isPublic: z.boolean().optional()
});

vocabularySetRouter.use(requireAuth);

vocabularySetRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const where =
      user.get("role") === "admin"
        ? {}
        : {
            [Op.or]: [{ userId: user.get("id") }, { isPublic: true }]
          };

    const sets = await VocabularySet.findAll({
      where,
      include: [{ model: Vocabulary, as: "vocabularies" }],
      order: [["createdAt", "DESC"]]
    });

    res.json({ data: sets });
  })
);

vocabularySetRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const payload = setSchema.parse(req.body);
    const user = (req as any).user;
    const set = await VocabularySet.create({
      ...payload,
      userId: user.get("id")
    });

    res.status(201).json({ data: set });
  })
);

vocabularySetRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const set = await findAccessibleSet(user, Number(req.params.id));
    const withWords = await VocabularySet.findByPk(Number(set.get("id")), {
      include: [{ model: Vocabulary, as: "vocabularies" }]
    });
    res.json({ data: withWords });
  })
);

vocabularySetRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const payload = setSchema.partial().parse(req.body);
    const user = (req as any).user;
    const set = await findAccessibleSet(user, Number(req.params.id));
    assertCanManageSet(user, set);
    await set.update(payload);
    res.json({ data: set });
  })
);

vocabularySetRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const set = await findAccessibleSet(user, Number(req.params.id));
    assertCanManageSet(user, set);
    const count = await Vocabulary.count({ where: { setId: set.get("id") } });
    if (count > 0) {
      throw new HttpError(409, "Hãy xóa các từ trong bộ trước khi xóa bộ từ.");
    }
    await set.destroy();
    res.status(204).send();
  })
);

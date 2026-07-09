import { Router } from "express";
import { Op } from "sequelize";
import { z } from "zod";
import { requireAuth } from "../middlewares/auth";
import { Deck, LearningCard } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import { assertCanManageDeck, findAccessibleDeck } from "../services/access";
import { HttpError } from "../utils/httpError";

export const deckRouter = Router();

const deckSchema = z.object({
  title: z.string().min(2).max(255),
  description: z.string().optional().nullable(),
  topic: z.string().optional().nullable(),
  level: z.string().optional().nullable(),
  isPublic: z.boolean().optional()
});

deckRouter.use(requireAuth);

deckRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const where =
      user.get("role") === "admin"
        ? {}
        : {
            [Op.or]: [{ userId: user.get("id") }, { isPublic: true }]
          };

    const decks = await Deck.findAll({
      where,
      include: [{ model: LearningCard, as: "cards" }],
      order: [["createdAt", "DESC"]]
    });

    res.json({ data: decks });
  })
);

deckRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const payload = deckSchema.parse(req.body);
    const user = (req as any).user;
    const deck = await Deck.create({
      ...payload,
      userId: user.get("id")
    });

    res.status(201).json({ data: deck });
  })
);

deckRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const deck = await findAccessibleDeck(user, Number(req.params.id));
    const withCards = await Deck.findByPk(Number(deck.get("id")), {
      include: [{ model: LearningCard, as: "cards" }]
    });
    res.json({ data: withCards });
  })
);

deckRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const payload = deckSchema.partial().parse(req.body);
    const user = (req as any).user;
    const deck = await findAccessibleDeck(user, Number(req.params.id));
    assertCanManageDeck(user, deck);
    await deck.update(payload);
    res.json({ data: deck });
  })
);

deckRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const deck = await findAccessibleDeck(user, Number(req.params.id));
    assertCanManageDeck(user, deck);
    await deck.destroy();
    res.status(204).send();
  })
);

deckRouter.post(
  "/:id/import",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const deckId = Number(req.params.id);
    const deck = await findAccessibleDeck(user, deckId);
    assertCanManageDeck(user, deck);

    const payloadSchema = z.object({
      payload: z.string(),
      preview: z.boolean().optional().default(false)
    });

    const { payload, preview } = payloadSchema.parse(req.body);

    let parsed: any[];
    try {
      parsed = JSON.parse(payload);
      if (!Array.isArray(parsed)) {
        throw new Error("Dữ liệu JSON phải là một mảng các thẻ học.");
      }
    } catch (e: any) {
      throw new HttpError(400, `JSON không hợp lệ: ${e.message}`);
    }

    const errors: any[] = [];
    const validCards: any[] = [];

    parsed.forEach((item, index) => {
      const rowNum = index + 1;
      if (!item.cardType) {
        errors.push({ row: rowNum, field: "cardType", message: "Loại thẻ học là bắt buộc." });
        return;
      }
      if (!item.frontContent) {
        errors.push({ row: rowNum, field: "frontContent", message: "frontContent là bắt buộc." });
        return;
      }
      if (!item.backContent) {
        errors.push({ row: rowNum, field: "backContent", message: "backContent là bắt buộc." });
        return;
      }
      validCards.push({
        deckId,
        cardType: item.cardType,
        frontContent: item.frontContent,
        backContent: item.backContent,
        difficulty: item.difficulty || 0,
        audioUrl: item.audioUrl || "",
        imageUrl: item.imageUrl || "",
        metadata: item.metadata || {}
      });
    });

    if (errors.length > 0) {
      return res.status(400).json({ errors, imported: 0, total: parsed.length });
    }

    if (preview) {
      return res.json({ errors: [], imported: 0, total: parsed.length, preview: true });
    }

    for (const cardData of validCards) {
      await LearningCard.create(cardData);
    }

    res.json({ errors: [], imported: validCards.length, total: parsed.length, preview: false });
  })
);

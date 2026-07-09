import { Router } from "express";
import { z } from "zod";
import { Op } from "sequelize";
import { requireAuth } from "../middlewares/auth";
import { LearningCard, Deck } from "../models";
import { asyncHandler } from "../utils/asyncHandler";
import { assertCanManageCard, assertCanManageDeck, findAccessibleCard, findAccessibleDeck, getAccessibleDeckIds } from "../services/access";

export const cardRouter = Router();

cardRouter.use(requireAuth);

const cardSchema = z.object({
  deckId: z.number(),
  cardType: z.string(),
  frontContent: z.any(),
  backContent: z.any(),
  difficulty: z.number().optional().default(0),
  audioUrl: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  metadata: z.any().optional().default({})
});

cardRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const deckId = Number(req.query.deckId);
    const cardType = req.query.cardType as string | undefined;
    
    let where: any = {};
    if (deckId) {
      const deck = await findAccessibleDeck(user, deckId);
      where.deckId = deck.get("id");
    } else {
      const deckIds = await getAccessibleDeckIds(user);
      where.deckId = { [Op.in]: deckIds };
    }

    if (cardType) {
      where.cardType = cardType;
    }

    const cards = await LearningCard.findAll({
      where,
      include: [{ model: Deck, as: "deck" }],
      order: [["createdAt", "ASC"]]
    });

    res.json({ data: cards });
  })
);

cardRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const payload = cardSchema.parse(req.body);
    const user = (req as any).user;
    const deck = await findAccessibleDeck(user, payload.deckId);
    assertCanManageDeck(user, deck);

    const card = await LearningCard.create(payload);
    res.status(201).json({ data: card });
  })
);

cardRouter.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const payload = cardSchema.partial().parse(req.body);
    const user = (req as any).user;
    const card = await findAccessibleCard(user, Number(req.params.id));
    assertCanManageCard(user, card);

    if (payload.deckId && payload.deckId !== card.get("deckId")) {
      const newDeck = await findAccessibleDeck(user, payload.deckId);
      assertCanManageDeck(user, newDeck);
    }

    await card.update(payload);
    res.json({ data: card });
  })
);

cardRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = (req as any).user;
    const card = await findAccessibleCard(user, Number(req.params.id));
    assertCanManageCard(user, card);
    await card.destroy();
    res.status(204).send();
  })
);

import { Op } from "sequelize";
import { LearningCard, Deck } from "../models";
import { HttpError } from "../utils/httpError";

export const getAccessibleDeckIds = async (user: any) => {
  const where =
    user.get("role") === "admin"
      ? {}
      : {
          [Op.or]: [{ userId: user.get("id") }, { isPublic: true }]
        };

  const decks = await Deck.findAll({ where, attributes: ["id"] });
  return decks.map((deck) => Number(deck.get("id")));
};

export const findAccessibleDeck = async (user: any, deckId: number) => {
  const where =
    user.get("role") === "admin"
      ? { id: deckId }
      : {
          id: deckId,
          [Op.or]: [{ userId: user.get("id") }, { isPublic: true }]
        };

  const deck = await Deck.findOne({ where });
  if (!deck) {
    throw new HttpError(404, "Không tìm thấy bộ thẻ hoặc bạn không có quyền truy cập.");
  }
  return deck;
};

export const assertCanManageDeck = (user: any, deck: any) => {
  if (user.get("role") === "admin" || Number(deck.get("userId")) === Number(user.get("id"))) {
    return;
  }
  throw new HttpError(403, "Bạn chỉ có thể chỉnh sửa bộ thẻ của mình.");
};

export const findAccessibleCard = async (user: any, cardId: number) => {
  const deckIds = await getAccessibleDeckIds(user);
  const card = await LearningCard.findOne({
    where: { id: cardId, deckId: { [Op.in]: deckIds } },
    include: [{ model: Deck, as: "deck" }]
  });

  if (!card) {
    throw new HttpError(404, "Không tìm thấy thẻ học hoặc bạn không có quyền truy cập.");
  }
  return card;
};

export const assertCanManageCard = (user: any, card: any) => {
  const deck = card.get("deck");
  if (user.get("role") === "admin" || Number(deck?.userId ?? card.get("deck")?.get?.("userId")) === Number(user.get("id"))) {
    return;
  }
  throw new HttpError(403, "Bạn chỉ có thể chỉnh sửa thẻ học trong bộ thẻ của mình.");
};

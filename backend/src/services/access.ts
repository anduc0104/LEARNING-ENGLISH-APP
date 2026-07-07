import { Op } from "sequelize";
import { Vocabulary, VocabularySet } from "../models";
import { HttpError } from "../utils/httpError";

export const getAccessibleSetIds = async (user: any) => {
  const where =
    user.get("role") === "admin"
      ? {}
      : {
          [Op.or]: [{ userId: user.get("id") }, { isPublic: true }]
        };

  const sets = await VocabularySet.findAll({ where, attributes: ["id"] });
  return sets.map((set) => Number(set.get("id")));
};

export const findAccessibleSet = async (user: any, setId: number) => {
  const where =
    user.get("role") === "admin"
      ? { id: setId }
      : {
          id: setId,
          [Op.or]: [{ userId: user.get("id") }, { isPublic: true }]
        };

  const set = await VocabularySet.findOne({ where });
  if (!set) {
    throw new HttpError(404, "Không tìm thấy bộ từ hoặc bạn không có quyền truy cập.");
  }
  return set;
};

export const assertCanManageSet = (user: any, set: any) => {
  if (user.get("role") === "admin" || Number(set.get("userId")) === Number(user.get("id"))) {
    return;
  }
  throw new HttpError(403, "Bạn chỉ có thể chỉnh sửa bộ từ của mình.");
};

export const findAccessibleVocabulary = async (user: any, vocabularyId: number) => {
  const setIds = await getAccessibleSetIds(user);
  const vocabulary = await Vocabulary.findOne({
    where: { id: vocabularyId, setId: { [Op.in]: setIds } },
    include: [{ model: VocabularySet, as: "set" }]
  });

  if (!vocabulary) {
    throw new HttpError(404, "Không tìm thấy từ vựng hoặc bạn không có quyền truy cập.");
  }
  return vocabulary;
};

export const assertCanManageVocabulary = (user: any, vocabulary: any) => {
  const set = vocabulary.get("set");
  if (user.get("role") === "admin" || Number(set?.userId ?? vocabulary.get("set")?.get?.("userId")) === Number(user.get("id"))) {
    return;
  }
  throw new HttpError(403, "Bạn chỉ có thể chỉnh sửa từ vựng trong bộ từ của mình.");
};

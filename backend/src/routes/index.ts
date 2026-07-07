import { Router } from "express";
import { authRouter } from "./auth.routes";
import { exerciseRouter } from "./exercise.routes";
import { grammarRouter } from "./grammar.routes";
import { learningRouter } from "./learning.routes";
import { pronunciationRouter } from "./pronunciation.routes";
import { vocabularyRouter } from "./vocabulary.routes";
import { vocabularySetRouter } from "./vocabularySet.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/vocabulary-sets", vocabularySetRouter);
apiRouter.use("/vocabularies", vocabularyRouter);
apiRouter.use("/learning", learningRouter);
apiRouter.use("/grammar-lessons", grammarRouter);
apiRouter.use("/exercises", exerciseRouter);
apiRouter.use("/pronunciation", pronunciationRouter);

import { Router } from "express";
import { authRouter } from "./auth.routes";
import { deckRouter } from "./deck.routes";
import { cardRouter } from "./card.routes";
import { learningRouter } from "./learning.routes";
import { aiRouter } from "./ai.routes";
import { examRouter } from "./exam.routes";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/decks", deckRouter);
apiRouter.use("/vocabulary-sets", deckRouter); // backward compatibility alias
apiRouter.use("/cards", cardRouter);
apiRouter.use("/vocabularies", cardRouter); // backward compatibility alias
apiRouter.use("/learning", learningRouter);
apiRouter.use("/ai", aiRouter);
apiRouter.use("/exams", examRouter);

import { createLearnContentController } from "./learnContent.controller";
import { recommendedContentDefinition } from "../models/recommendedContent.model";
import { recommendedContentService } from "../services/recommendedContent.service";

export const recommendedContentController = createLearnContentController(
    recommendedContentDefinition,
    recommendedContentService,
    "Recommended content"
);

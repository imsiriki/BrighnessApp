import { recommendedContentDefinition } from "../models/recommendedContent.model";
import { createLearnContentService } from "./learnContent.service";

export const recommendedContentService = createLearnContentService(
    recommendedContentDefinition
);

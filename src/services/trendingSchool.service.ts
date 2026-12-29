import { trendingSchoolDefinition } from "../models/trendingSchool.model";
import { createLearnContentService } from "./learnContent.service";

export const trendingSchoolService = createLearnContentService(
    trendingSchoolDefinition
);

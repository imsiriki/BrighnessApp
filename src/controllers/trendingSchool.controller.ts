import { createLearnContentController } from "./learnContent.controller";
import { trendingSchoolDefinition } from "../models/trendingSchool.model";
import { trendingSchoolService } from "../services/trendingSchool.service";

export const trendingSchoolController = createLearnContentController(
    trendingSchoolDefinition,
    trendingSchoolService,
    "Trending school content"
);

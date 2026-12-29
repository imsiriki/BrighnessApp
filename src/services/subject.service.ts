import { subjectDefinition } from "../models/subject.model";
import { createLearnContentService } from "./learnContent.service";

export const subjectService = createLearnContentService(subjectDefinition);

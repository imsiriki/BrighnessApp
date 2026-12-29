import { createLearnContentController } from "./learnContent.controller";
import { subjectDefinition } from "../models/subject.model";
import { subjectService } from "../services/subject.service";

export const subjectController = createLearnContentController(
    subjectDefinition,
    subjectService,
    "Subject"
);

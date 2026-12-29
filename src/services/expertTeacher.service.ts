import { expertTeacherDefinition } from "../models/expertTeacher.model";
import { createLearnContentService } from "./learnContent.service";

export const expertTeacherService = createLearnContentService(
    expertTeacherDefinition
);

import { teacherLessonDefinition } from "../models/teacherLesson.model";
import { createLearnContentService } from "./learnContent.service";

export const teacherLessonService = createLearnContentService(
    teacherLessonDefinition
);
